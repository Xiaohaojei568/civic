import { registerElements } from "../../utils/registry";
import { lockPage } from "./scroll";
import { renderIcon } from "../../icons/lit";
import { CsdnElement, define, html, nothing } from "../../utils/CsdnElement";
import styles from "./Feedback.css?inline";
class Alert extends CsdnElement {
  protected styles = this.css(styles);
  private dismissed = false;
  protected view() {
    const type = this.str("type", "info");
    return this.dismissed
      ? html``
      : html`<section
          role="alert"
          class="alert ${this.str("effect")}"
          style="--accent:var(--csdn-color-${type === "error" ? "danger" : type})"
        >
          ${
            this.has("show-icon")
              ? html`<b><slot name="icon">${renderIcon(type === "danger" ? "error" : type === "primary" ? "info" : type)}</slot></b>`
              : nothing
          }
          <div>
            <strong><slot name="title">${this.str("title")}</slot></strong>
            <div><slot>${this.str("description")}</slot></div>
          </div>
          ${
            this.str("closable") !== "false"
              ? html`<button
                aria-label=${this.t("alert.close", "关闭")}
                @click=${(event: MouseEvent) => {
                  if (this.emit("close", event)) {
                    this.dismissed = true;
                    this.refresh();
                  }
                }}
              >
                ${this.str("close-text") || renderIcon("close")}
              </button>`
              : nothing
          }
        </section>`;
  }
}
define("alert", Alert, "center effect description show-icon close-text");

// 只复制加载图标需要的几何图形。事件、样式、外部引用和脚本均不进入页面。
function spinnerSvg(source: string, viewBox: string) {
  const ns = "http://www.w3.org/2000/svg";
  const root = new DOMParser().parseFromString(
    `<svg xmlns="${ns}">${source}</svg>`, "image/svg+xml",
  ).documentElement;
  if (root.localName !== "svg") return;
  const icon = document.createElementNS(ns, "svg");
  icon.setAttribute("viewBox", viewBox);
  icon.setAttribute("width", "30");
  icon.setAttribute("height", "30");
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("fill", "currentColor");
  for (const shape of root.querySelectorAll("circle,ellipse,path,rect,polygon,polyline,line")) {
    const copy = document.createElementNS(ns, shape.localName);
    for (const { name, value } of shape.attributes) {
      if (/^(fill|stroke)$/.test(name)) {
        if (/^(?:[a-z]+|#[a-f0-9]{3,8})$/i.test(value)) copy.setAttribute(name, value);
      } else if (/^(d|points|c?[xy]|[xy][12]|r[xy]?|width|height|transform|opacity|stroke-(width|dasharray|dashoffset|linecap|linejoin))$/.test(name)) {
        copy.setAttribute(name, value);
      }
    }
    icon.append(copy);
  }
  return icon.childElementCount ? icon : undefined;
}

class Loading extends CsdnElement {
  protected styles = this.css(styles);
  private unlock?: () => void;
  private textNode?: Node;
  setText(value: string | Node) {
    if (typeof value === "string") {
      this.textNode = undefined;
      this.setAttribute("text", value);
    } else this.textNode = value;
    this.refresh();
  }
  protected changed(key: string) {
    if (key === "text") this.textNode = undefined;
  }
  get activeMask() {
    return this.str("loading", "true") !== "false";
  }
  close() {
    if (!this.activeMask || !this.emit("before-close")) return;
    this.setAttribute("loading", "false");
    this.emit("update:modelValue", false);
    this.emit("close");
    this.emit("closed");
  }
  disconnectedCallback() {
    this.unlock?.();
    this.unlock = undefined;
    super.disconnectedCallback();
  }
  private sync = () => {
    const cover = this.shadowRoot?.querySelector<HTMLElement>(".mask");
    if (!this.isConnected) return;
    if (this.has("fullscreen") && cover && cover.showPopover && !cover.matches(":popover-open"))
      cover.showPopover();
    if (cover && this.has("lock")) this.unlock ??= lockPage();
    else {
      this.unlock?.();
      this.unlock = undefined;
    }
  };
  protected view() {
    queueMicrotask(this.sync);
    const on = this.activeMask;
    const spinner = this.str("spinner");
    const source = this.str("svg", spinner.trim().startsWith("<") ? spinner : "");
    const icon = on && source
      ? spinnerSvg(source, this.str("svg-view-box", "0 0 50 50"))
      : spinner && renderIcon(spinner, "30px");
    return html`<div ?inert=${on}><slot></slot></div>
      ${
        on
          ? html`<div part="mask" class="mask ${this.str("custom-class")}" role="status"
        popover=${this.has("fullscreen") ? "manual" : nothing} style="background:${this.str("background")}">
          <slot name="spinner">${icon ? html`<b>${icon}</b>` : html`<span></span>`}</slot>
          ${this.textNode ?? this.str("text", this.t("loading.text", "加载中"))}
        </div>`
          : nothing
      }`;
  }
}
define("loading", Loading, "text fullscreen background lock custom-class spinner svg svg-view-box");

export type LoadingOptions = {
  target?: string | HTMLElement;
  fullscreen?: boolean;
  body?: boolean;
  lock?: boolean;
  text?: string | Node;
  background?: string;
  spinner?: string;
  svg?: string;
  svgViewBox?: string;
  customClass?: string;
  beforeClose?: () => boolean | void;
  closed?: () => void;
};
let fullscreenLoading: Loading | undefined;
const targets = new WeakMap<HTMLElement, { count: number; position: string }>();
export function loading(options: LoadingOptions = {}) {
  return createLoading(options, true);
}
// 指令跟随各自的挂载点销毁，避免一个全屏指令关闭另一个指令或服务。
export function createLoading(options: LoadingOptions, singleton: boolean) {
  const target =
    (typeof options.target === "string"
      ? document.querySelector<HTMLElement>(options.target)
      : options.target) ?? document.body;
  const full = target === document.body && options.fullscreen !== false;
  if (full && singleton && fullscreenLoading?.isConnected) return fullscreenLoading;
  registerElements(["csdn-loading"]);
  const el = document.createElement("csdn-loading");
  if (full && singleton) fullscreenLoading = el;
  el.toggleAttribute("fullscreen", full);
  el.toggleAttribute("lock", !!options.lock);
  if (options.text !== undefined) el.setText(options.text);
  if (options.spinner) el.setAttribute("spinner", options.spinner);
  if (options.svg) el.setAttribute("svg", options.svg);
  if (options.svgViewBox) el.setAttribute("svg-view-box", options.svgViewBox);
  if (options.background) el.setAttribute("background", options.background);
  if (options.customClass) {
    el.className = options.customClass;
    el.setAttribute("custom-class", options.customClass);
  }
  el.setAttribute("data-service", "");
  const container = options.body ? document.body : target;
  const cleanup = new AbortController();
  let release = () => {};
  if (!full && options.body) {
    const place = () => {
      const r = target.getBoundingClientRect();
      Object.assign(el.style, {
        position: "fixed",
        left: r.left + "px",
        top: r.top + "px",
        width: r.width + "px",
        height: r.height + "px",
      });
    };
    const resize = new ResizeObserver(place);
    resize.observe(target);
    window.addEventListener("scroll", place, { capture: true, signal: cleanup.signal });
    window.addEventListener("resize", place, { signal: cleanup.signal });
    place();
    release = () => resize.disconnect();
  } else if (!full) {
    const saved = targets.get(container) ?? { position: container.style.position, count: 0 };
    if (getComputedStyle(container).position === "static") container.style.position = "relative";
    saved.count++;
    targets.set(container, saved);
    release = () => {
      if (--saved.count === 0) {
        container.style.position = saved.position;
        targets.delete(container);
      }
    };
  }
  el.addEventListener("before-close", (e) => {
    if (options.beforeClose?.() === false) e.preventDefault();
  });
  el.addEventListener(
    "closed",
    () => {
      cleanup.abort();
      release();
      if (fullscreenLoading === el) fullscreenLoading = undefined;
      el.remove();
      options.closed?.();
    },
    { once: true },
  );
  container.append(el);
  return el;
}

declare global {
  interface HTMLElementTagNameMap {
    "csdn-alert": Alert;
    "csdn-loading": Loading;
  }
}
