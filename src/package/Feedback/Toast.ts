import { registerElements } from "../../utils/registry";
import { progressColor, type ProgressColor } from "../../utils/progress";
import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import { renderIcon } from "../../icons/lit";
import { CvElement, define, html, nothing } from "../../utils/CvElement";
import styles from "./Toast.css?inline";

const corners = ["top-right", "top-left", "bottom-right", "bottom-left"] as const;
const positions = ["top", "bottom", ...corners] as const;
type Corner = (typeof corners)[number];
type Placement = (typeof positions)[number];
type Tone = "primary" | "info" | "success" | "warning" | "error";
type Content = string | Node | (() => string | Node);
export type NoticeProgress = {
  color?: ProgressColor;
  strokeWidth?: number;
  showText?: boolean;
  format?: (percent: number) => string;
  striped?: boolean;
  status?: "success" | "exception" | "warning";
};
export type Notice = {
  title?: string;
  message?: Content;
  type?: Tone;
  icon?: string | Node;
  closeIcon?: string | Node;
  customClass?: string;
  duration?: number;
  showClose?: boolean;
  dangerouslyUseHTMLString?: boolean;
  appendTo?: string | HTMLElement;
  offset?: number;
  zIndex?: number;
  placement?: Placement;
  position?: Corner;
  plain?: boolean;
  grouping?: boolean;
  repeatNum?: number;
  progress?: boolean | NoticeProgress;
  pauseOnHover?: boolean;
  onClose?: (instance: Toast) => void;
  onClick?: (event: MouseEvent) => void;
};

// 标签和服务共用一个队列。保留宿主节点的位置，避免破坏插槽、框架卸载和数据绑定。
const active = new Set<Toast>();
function layout() {
  const ends = new Map<Placement, number>();
  for (const item of active) {
    const el = item.surface;
    if (!el) continue;
    const side = item.placement;
    const previous = ends.get(side);
    const start =
      previous === undefined ? item.spacing : previous + (item.notification ? 16 : item.spacing);
    el.style.setProperty("--distance", start + "px");
    ends.set(side, start + el.offsetHeight);
  }
}
class Toast extends CvElement {
  protected styles = this.css(styles);
  readonly notification = this.localName === "cv-notification";
  private shown = true;
  private timer?: number;
  private frame?: number;
  private observer?: ResizeObserver;
  private remaining = 0;
  private deadline = 0;
  private hovering = false;
  private serviceContent?: Content;
  private progressOptions?: boolean | NoticeProgress;
  get surface() {
    return this.shadowRoot?.querySelector<HTMLElement>(".toast");
  }
  get placement(): Placement {
    const raw = this.str(this.notification ? "position" : "placement");
    return (this.notification ? corners : positions).some((p) => p === raw)
      ? (raw as Placement)
      : this.notification
        ? "top-right"
        : "top";
  }
  get spacing() {
    return (
      Math.max(0, this.num("offset", this.notification ? 0 : 16)) + (this.notification ? 16 : 0)
    );
  }
  get duration() {
    return Math.max(0, this.num("duration", this.notification ? 4500 : 3000));
  }
  get message(): Content {
    return this.serviceContent ?? this.str("message");
  }
  set message(value: Content) {
    this.serviceContent = typeof value === "function" ? value() : value;
    this.refresh();
  }
  get progress(): boolean | NoticeProgress {
    if (this.progressOptions !== undefined) return this.progressOptions;
    if (!this.has("progress")) return false;
    const data = this.read("progress");
    return typeof data === "object" && data !== null ? data : true;
  }
  set progress(value: boolean | NoticeProgress) {
    this.progressOptions = value;
    this.refresh();
    this.paint();
  }
  get popupVisible() {
    return this.shown;
  }
  set popupVisible(show: boolean) {
    if (this.shown === show) return;
    this.shown = show;
    if (!show) this.detach();
    this.refresh();
    if (show && this.isConnected) this.present();
  }
  protected changed(key: string) {
    if (key === "message") this.serviceContent = undefined;
    if (key === "progress") this.progressOptions = undefined;
    if (!active.has(this)) return;
    if (key === "duration" || key === "repeat-num") this.restart();
    if (key === "pause-on-hover") this.syncHover();
    if (key === "progress") queueMicrotask(() => this.paint());
    if (["placement", "position", "offset"].includes(key)) layout();
  }
  connectedCallback() {
    super.connectedCallback();
    if (this.shown) this.present();
  }
  disconnectedCallback() {
    this.detach();
    super.disconnectedCallback();
  }
  private present() {
    const el = this.surface;
    if (!el?.isConnected || active.has(this)) return;
    active.add(this);
    // 首次显示直接放到正确位置，后续补位才需要过渡。
    el.style.transition = "none";
    el.showPopover?.();
    this.observer = new ResizeObserver(layout);
    this.observer.observe(el);
    this.ownerDocument.addEventListener("keydown", this.escape);
    layout();
    el.style.removeProperty("transition");
    this.restart();
  }
  private escape = (e: KeyboardEvent) => {
    if (e.key === "Escape" && !e.defaultPrevented) this.close();
  };
  private detach() {
    this.stop();
    this.hovering = false;
    this.ownerDocument.removeEventListener("keydown", this.escape);
    this.observer?.disconnect();
    this.observer = undefined;
    if (active.delete(this)) layout();
  }
  close() {
    if (!this.shown) return;
    this.popupVisible = false;
    this.emit("update:modelValue", false);
    this.emit("visible-change", false);
    this.emit("close");
  }
  private stop() {
    clearTimeout(this.timer);
    this.timer = undefined;
    if (this.frame !== undefined) cancelAnimationFrame(this.frame);
    this.frame = undefined;
  }
  private restart() {
    this.stop();
    this.remaining = this.duration;
    this.syncHover();
  }
  private syncHover() {
    if (this.hovering && this.str("pause-on-hover") !== "false") {
      if (this.timer !== undefined) this.remaining = Math.max(1, this.deadline - performance.now());
      this.stop();
    } else if (this.timer === undefined && this.remaining > 0) {
      this.deadline = performance.now() + this.remaining;
      this.timer = window.setTimeout(() => this.close(), this.remaining);
    }
    this.paint();
  }
  private paint = () => {
    if (this.frame !== undefined) cancelAnimationFrame(this.frame);
    this.frame = undefined;
    if (!this.progress || !active.has(this) || !this.duration) return;
    const bar = this.surface?.querySelector<HTMLElement>(".meter");
    if (!bar) return;
    const options = typeof this.progress === "object" ? this.progress : {};
    const time = this.timer === undefined ? this.remaining : this.deadline - performance.now();
    const pct = Math.max(0, Math.min(100, (time * 100) / this.duration));
    const n = Math.ceil(pct);
    bar.setAttribute("aria-valuenow", String(n));
    const fill = bar.querySelector("i")!;
    fill.style.transform = `scaleX(${pct / 100})`;
    fill.style.backgroundColor = progressColor(options, n);
    const label = bar.querySelector("span");
    if (label) label.textContent = options.format?.(n) ?? n + "%";
    if (this.timer !== undefined && pct > 0) this.frame = requestAnimationFrame(this.paint);
  };
  protected view() {
    if (!this.shown) return html``;
    const type = this.str("type", this.notification ? "" : "info");
    const icon = this.str("icon", type === "primary" ? "info" : type === "danger" ? "error" : type);
    const repeat = this.num("repeat-num", 1);
    const progress = typeof this.progress === "object" ? this.progress : {};
    const text = this.message;
    const side = this.placement;
    return html`<section role="alert" part="panel" popover="manual"
        class="toast ${this.str("custom-class")}" data-side=${side}
        style="z-index:${this.num("z-index", 0) || 3000}"
        @mouseenter=${() => {
          this.hovering = true;
          this.syncHover();
        }}
        @mouseleave=${() => {
          this.hovering = false;
          this.syncHover();
        }}>
      ${repeat > 1 ? html`<sup part="badge">${repeat}</sup>` : nothing}
      <slot name="icon">${icon ? html`<b part="icon">${renderIcon(icon)}</b>` : nothing}</slot>
      <div class="body">
        ${this.title ? html`<strong part="title">${this.title}</strong>` : nothing}
        <slot>${this.has("dangerously-use-html-string") && typeof text === "string" ? unsafeHTML(text) : text}</slot>
        ${
          this.progress && this.duration
            ? html`<div class="meter" role="progressbar" aria-label="剩余时间" aria-valuemin="0" aria-valuemax="100">
          <div style="height:${Math.max(1, Number(progress.strokeWidth) || 4)}px"><i ?data-striped=${progress.striped}></i></div>
          ${progress.showText ? html`<span></span>` : nothing}
        </div>`
            : nothing
        }
      </div>
      ${
        this.str("show-close", String(this.notification)) !== "false"
          ? html`<button type="button" part="close" aria-label="关闭"
        @click=${(e: MouseEvent) => {
          e.stopPropagation();
          this.close();
        }}>
        <slot name="close-icon">${renderIcon(this.str("close-icon", "close"))}</slot>
      </button>`
          : nothing
      }
    </section>`;
  }
}
const attributes =
  "message duration position offset icon close-icon custom-class z-index plain repeat-num progress pause-on-hover dangerously-use-html-string";
define("message", Toast, attributes);
define("notification", class extends Toast {}, attributes);
declare global {
  interface HTMLElementTagNameMap {
    "cv-message": Toast;
    "cv-notification": Toast;
  }
}

type Payload = Content | Notice;
function service(tag: "cv-message" | "cv-notification") {
  function open(input: Payload, tone?: Tone) {
    const opts: Notice =
      typeof input !== "object" || input instanceof Node ? { message: input } : input;
    const target =
      (typeof opts.appendTo === "string" ? document.querySelector(opts.appendTo) : opts.appendTo) ??
      document.body;
    const type = tone ?? opts.type;
    if (tag === "cv-message" && opts.grouping && typeof opts.message === "string") {
      const prev = [...active].find(
        (item) =>
          item.localName === tag &&
          item.parentElement === target &&
          item.message === opts.message &&
          item.placement === (opts.placement ?? "top") &&
          item.hasAttribute("dangerously-use-html-string") === !!opts.dangerouslyUseHTMLString,
      );
      if (prev) {
        prev.setAttribute("repeat-num", String(Number(prev.getAttribute("repeat-num") || 1) + 1));
        prev.setAttribute("type", type ?? "info");
        return prev;
      }
    }
    registerElements([tag]);
    const el = document.createElement(tag);
    const { message, icon, closeIcon, progress, onClick, onClose } = opts;
    if (message != null) el.message = message;
    if (progress) el.progress = progress;
    for (const [key, value] of [
      ["icon", icon],
      ["close-icon", closeIcon],
    ] as const) {
      if (typeof value === "string") el.setAttribute(key, value);
      else if (value) {
        const wrapper = document.createElement("span");
        wrapper.slot = key;
        wrapper.append(value);
        el.append(wrapper);
      }
    }
    const attrs = {
      type,
      title: opts.title,
      duration: opts.duration,
      "show-close": opts.showClose,
      position: opts.position,
      placement: opts.placement,
      offset: opts.offset,
      "z-index": opts.zIndex,
      "repeat-num": opts.repeatNum,
      "pause-on-hover": opts.pauseOnHover,
      "custom-class": opts.customClass,
    };
    for (const [name, value] of Object.entries(attrs))
      if (value != null) el.setAttribute(name, String(value));
    if (opts.customClass) el.className = opts.customClass;
    if (opts.plain) el.setAttribute("plain", "");
    if (opts.dangerouslyUseHTMLString) el.setAttribute("dangerously-use-html-string", "");
    if (onClick) el.addEventListener("click", onClick);
    el.addEventListener("close", (event) => {
      if (event.target !== el) return;
      el.remove();
      onClose?.(el);
    });
    target.append(el);
    return el;
  }
  const typed = (type: Tone) => (input: Payload) => open(input, type);
  return Object.assign((input: Payload) => open(input), {
    success: typed("success"),
    info: typed("info"),
    warning: typed("warning"),
    error: typed("error"),
    primary: typed("primary"),
    closeAll(type?: Tone) {
      for (const item of [...active]) {
        if (
          item.localName === tag &&
          (!type || (item.getAttribute("type") ?? (item.notification ? "" : "info")) === type)
        )
          item.close();
      }
    },
  });
}
export const message = service("cv-message");
export const notify = service("cv-notification");
