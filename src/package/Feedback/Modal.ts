import { registerElements } from "../../utils/registry";
import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import { html as staticHtml, literal } from "lit-html/static.js";
import { renderIcon } from "../../icons/lit";
import { CsdnElement, define, html, nothing, clamp } from "../../utils/CsdnElement";
import { lockPage } from "./scroll";
import { closeLayer, isTopLayer, openLayer } from "./layers";
import { localeOrigins } from "../../utils/locale";
import styles from "./Feedback.css?inline";

const cssSize = (raw: string) => (/^\d+(\.\d+)?$/.test(raw) ? raw + "px" : raw);
type Action = "confirm" | "cancel" | "close";
type Validator = (value: string) => boolean | string | void;
type ResizeOptions = { minSize?: string | number; maxSize?: string | number };
type ModalTransition = {
  name?: string;
  duration?: number | { enter?: number; leave?: number };
  enterActiveClass?: string;
  leaveActiveClass?: string;
};
let modalId = 0;
export class Modal extends CsdnElement {
  private readonly contentId = "csdn-modal-" + ++modalId;
  protected styles = this.css(styles);
  private delay?: number;
  private pending?: boolean;
  private unlock?: () => void;
  private answer = "";
  private error = "";
  private reason = "close";
  private dx = 0;
  private dy = 0;
  private resized?: number;
  private endDrag?: () => void;
  private request = 0;
  private checkingClose = false;
  private previousFocus?: HTMLElement;
  private anchor?: Comment;
  private originObserver?: MutationObserver;
  private moving = false;
  private stopTransition?: () => void;
  private get drawer() {
    return this.localName === "csdn-drawer";
  }
  private get box() {
    return this.localName === "csdn-message-box";
  }
  get dialog() {
    return this.shadowRoot?.querySelector("dialog");
  }
  get appendTo(): string | HTMLElement {
    return this.read("append-to");
  }
  set appendTo(target: string | HTMLElement) {
    this.write("append-to", target ?? "");
  }
  get transition(): string | ModalTransition {
    return this.read("transition");
  }
  set transition(value: string | ModalTransition) {
    this.write("transition", value ?? "");
  }
  get resizable(): boolean | ResizeOptions {
    const config = this.read("resizable", false);
    return config && typeof config === "object" ? config : config !== false && config !== "false";
  }
  set resizable(value: boolean | ResizeOptions) {
    this.write("resizable", value ?? false);
  }
  get open() {
    return this.has("open") || this.has("visible") || this.value === true || this.value === "true";
  }
  set open(on: boolean) {
    if (on) this.show();
    else this.close();
  }
  get inputPattern(): RegExp | string | undefined {
    return this.read("input-pattern");
  }
  set inputPattern(value: RegExp | string) {
    this.write("input-pattern", value);
  }
  inputValidator?: Validator;
  beforeClose?: (done: (cancel?: boolean) => void) => void;
  get confirmButtonDisabled() {
    return this.has("confirm-button-disabled");
  }
  set confirmButtonDisabled(disabled: boolean) {
    if (disabled) this.setAttribute("confirm-button-disabled", "");
    else this.removeAttribute("confirm-button-disabled");
  }
  get confirmButtonLoading() {
    return this.has("confirm-button-loading");
  }
  set confirmButtonLoading(loading: boolean) {
    if (loading) this.setAttribute("confirm-button-loading", "");
    else this.removeAttribute("confirm-button-loading");
  }
  get cancelButtonLoading() {
    return this.has("cancel-button-loading");
  }
  set cancelButtonLoading(loading: boolean) {
    if (loading) this.setAttribute("cancel-button-loading", "");
    else this.removeAttribute("cancel-button-loading");
  }
  get confirmButtonText() {
    return this.str("confirm-button-text", this.t("messagebox.confirm", "确定"));
  }
  set confirmButtonText(text: string) {
    this.setAttribute("confirm-button-text", text);
  }
  get cancelButtonText() {
    return this.str("cancel-button-text", this.t("messagebox.cancel", "取消"));
  }
  set cancelButtonText(text: string) {
    this.setAttribute("cancel-button-text", text);
  }
  get inputValue() {
    return this.answer;
  }
  set inputValue(text: string) {
    this.answer = text;
    this.refresh();
  }
  protected changed(name: string, value: string | null) {
    if (name === "input-value") this.answer = value ?? "";
    if (["width", "size", "direction", "min-size", "max-size", "resizable"].includes(name)) {
      this.endDrag?.();
      if (this.drawer && this.resized !== undefined)
        this.dialog?.style.setProperty("--width", cssSize(this.str("width", this.str("size", "30%"))));
      this.resized = undefined;
    }
    if (name === "fullscreen" || name === "draggable") this.resetPosition();
    if (["value", "model-value", "visible", "open"].includes(name) && !this.open) this.invalidateClose();
    if (name === "lock-scroll" && this.dialog?.open) this.syncLock();
  }
  show() {
    if (this.open) return;
    this.value = true;
    this.emit("update:modelValue", true);
  }
  handleClose() {
    this.close();
  }
  private invalidateClose() {
    this.request++;
    this.checkingClose = false;
  }
  close(action = "close") {
    if (!this.open || this.checkingClose) return;
    this.checkingClose = true;
    const request = ++this.request;
    const done = (cancel = false) => {
      if (!this.open || request !== this.request) return;
      this.invalidateClose();
      if (cancel) return;
      this.reason = action;
      this.removeAttribute("open");
      this.removeAttribute("visible");
      this.value = false;
      this.emit("update:modelValue", false);
      if (!this.dialog?.open) this.emit("close", action);
    };
    let waiting = false;
    try {
      if (!this.emit("before-close", action) || request !== this.request) return;
      if (!this.beforeClose) return done();
      const result: unknown = this.beforeClose(done);
      if (result && typeof (result as PromiseLike<unknown>).then === "function") {
        waiting = true;
        // 异步函数可以自行调用 done。返回的 Promise 只用于避免重复提交并处理失败。
        void Promise.resolve(result).then(() => {
          if (request === this.request) this.checkingClose = false;
        }, error => {
          if (request !== this.request) return;
          done(true);
          this.emit("close-error", error);
        });
      }
    } finally {
      if (!waiting && request === this.request) this.checkingClose = false;
    }
  }
  private syncLock() {
    if (this.str("lock-scroll") !== "false") this.unlock ??= lockPage();
    else {
      this.unlock?.();
      this.unlock = undefined;
    }
  }
  // 挂载期间保留原位置，让嵌套弹层关闭后回到原有的插槽。
  private relocate(restore = false) {
    const target = this.appendTo;
    let parent: Element | null = null;
    if (!restore) {
      if (typeof target === "string") {
        if (target) {
          try { parent = document.querySelector(target); } catch { return; }
        } else if (this.has("append-to-body")) parent = document.body;
      } else parent = target;
      if (!parent?.isConnected || parent === this.parentNode || this.contains(parent)) return;
    }
    this.moving = true;
    try {
      if (parent) {
        this.anchor = document.createComment("csdn-modal");
        this.before(this.anchor);
        const origin = this.parentElement ?? (this.getRootNode() as ShadowRoot).host;
        if (origin) localeOrigins.set(this, origin);
        parent.append(this);
        // 原组件所在视图卸载后，挂在 body 上的弹窗也要释放焦点、键盘监听和滚动锁。
        this.originObserver = new MutationObserver(() => {
          if (this.anchor && !this.anchor.isConnected) this.remove();
        });
        for (let node: Node | null = this.anchor.parentNode; node; node = node.parentNode ?? (node as ShadowRoot).host)
          this.originObserver.observe(node, { childList: true });
      } else {
        localeOrigins.delete(this);
        this.originObserver?.disconnect();
        this.originObserver = undefined;
        if (this.anchor?.isConnected) this.anchor.replaceWith(this);
        else this.anchor?.remove();
        this.anchor = undefined;
      }
    } finally {
      this.moving = false;
    }
  }
  private rememberFocus() {
    let current = document.activeElement;
    while (current?.shadowRoot?.activeElement) current = current.shadowRoot.activeElement;
    this.previousFocus = current instanceof HTMLElement ? current : undefined;
  }
  private focusContent() {
    const direct = (selector: string) => Array.from(this.querySelectorAll<HTMLElement>(selector))
      .find(node => !node.closest("[inert],[hidden]") &&
        node.closest("csdn-dialog,csdn-drawer,csdn-message-box") === this);
    const preferred = direct("[autofocus]:not(:disabled)") ??
      (this.has("show-input") ? this.dialog?.querySelector<HTMLElement>("input,textarea") : undefined) ??
      direct("input:enabled, textarea:enabled, select:enabled, button:enabled, [tabindex='0']");
    if (this.str("autofocus") !== "false") preferred?.focus({ preventScroll: true });
  }
  private restoreFocus() {
    const restore = isTopLayer(this);
    closeLayer(this);
    if (restore && this.previousFocus?.isConnected && document.activeElement !== this.previousFocus)
      this.previousFocus.focus({ preventScroll: true });
    this.previousFocus = undefined;
  }
  private check() {
    if (!this.has("show-input")) return true;
    const pattern = this.inputPattern;
    let valid: ReturnType<Validator> = true;
    if (pattern) {
      const re = typeof pattern === "string" ? new RegExp(pattern) : pattern;
      re.lastIndex = 0;
      valid = re.test(this.answer);
    }
    if (valid && this.inputValidator) valid = this.inputValidator(this.answer);
    this.error =
      typeof valid === "string"
        ? valid
        : valid === false
          ? this.str("input-error-message", this.t("messagebox.error", "输入的数据不合法"))
          : "";
    this.refresh();
    if (this.error) this.dialog?.querySelector<HTMLElement>("input,textarea")?.focus();
    return !this.error;
  }
  private finish(ok: boolean) {
    if (this.checkingClose || (ok ? this.confirmButtonDisabled || this.confirmButtonLoading : this.cancelButtonLoading)) return;
    if (ok && !this.check()) return;
    if (this.emit(ok ? "confirm" : "cancel", this.answer)) this.close(ok ? "confirm" : "cancel");
  }
  private dismiss() {
    if (this.box && this.has("distinguish-cancel-and-close")) this.close();
    else this.finish(false);
  }
  private escape = () => {
    if (this.str("close-on-press-escape") !== "false") this.dismiss();
  };
  private animatePanel(el: HTMLDialogElement, open: boolean, complete: () => void) {
    const config = this.transition;
    const options = typeof config === "string" ? { name: config } : config;
    const phase = open ? "enter" : "leave";
    const active = options[open ? "enterActiveClass" : "leaveActiveClass"] ||
      (options.name ? options.name + "-" + phase + "-active" : "");
    const duration = typeof options.duration === "number" ? options.duration : options.duration?.[phase];
    const classes = active.split(/\s+/).filter(Boolean);
    if (duration != null && duration >= 0) el.style.animationDuration = duration + "ms";
    if (classes.length) el.classList.add(...classes);
    const animations = open || active ? el.getAnimations?.() ?? [] : [];
    let timer: number | undefined;
    const stop = () => {
      if (this.stopTransition !== stop) return;
      window.clearTimeout(timer);
      this.stopTransition = undefined;
      if (classes.length) el.classList.remove(...classes);
      if (duration != null) el.style.removeProperty("animation-duration");
    };
    const finish = () => {
      if (this.stopTransition !== stop) return;
      stop();
      if (this.isConnected && this.open === open) complete();
    };
    this.stopTransition = stop;
    if (duration != null && duration > 0) timer = window.setTimeout(finish, duration);
    else if (animations.length) Promise.allSettled(animations.map(a => a.finished)).then(finish);
    else finish();
  }
  private sync = () => {
    const el = this.dialog;
    if (!this.isConnected || !el) return;
    const open = this.open;
    if (this.pending !== undefined && this.pending !== open) {
      window.clearTimeout(this.delay);
      this.stopTransition?.();
      this.pending = undefined;
    }
    if (open === el.open || this.pending === open) return;
    this.pending = open;
    const execute = () => {
      this.pending = undefined;
      if (!this.isConnected || this.open !== open || el.open === open) return;
      if (open) {
        this.reason = "close";
        this.rememberFocus();
        this.relocate();
        this.emit("open", true);
        if (!this.isConnected || !this.open) {
          this.relocate(true);
          return;
        }
        this.syncLock();
        const modal = this.str("modal") !== "false" || !this.has("modal-penetrable");
        if (modal) el.showModal();
        else el.show();
        openLayer(this, this.escape, { modal: modal ? el : undefined });
        if (this.drawer && this.resizable) {
          const rect = el.getBoundingClientRect();
          el.querySelector(".resize")?.setAttribute("aria-valuenow", String(Math.round(
            this.resized ?? (this.horizontal ? rect.width : rect.height))));
        }
        this.focusContent();
        this.emit("open-auto-focus");
        this.animatePanel(el, true, () => this.emit("opened"));
      } else {
        this.stopTransition?.();
        this.pending = false;
        this.animatePanel(el, false, () => {
          this.pending = undefined;
          el.close();
          this.unlock?.();
          this.unlock = undefined;
          this.resetPosition();
          this.error = "";
          this.relocate(true);
          this.restoreFocus();
          this.emit("close", this.reason);
          this.emit("close-auto-focus");
          if (this.has("destroy-on-close")) this.answer = this.str("input-value");
          this.refresh();
          this.emit("closed", this.reason);
        });
      }
    };
    const ms = this.num(open ? "open-delay" : "close-delay", 0);
    if (ms > 0) this.delay = window.setTimeout(execute, ms);
    else execute();
  };
  connectedCallback() {
    if (this.moving) return;
    super.connectedCallback();
    if (this.box)
      window.addEventListener(
        "hashchange",
        () => {
          if (this.str("close-on-hash-change") !== "false") this.close();
        },
        { signal: this.signal },
      );
  }
  disconnectedCallback() {
    if (this.moving) return;
    localeOrigins.delete(this);
    this.invalidateClose();
    this.stopTransition?.();
    this.endDrag?.();
    this.originObserver?.disconnect();
    this.originObserver = undefined;
    this.anchor?.remove();
    this.anchor = undefined;
    window.clearTimeout(this.delay);
    this.pending = undefined;
    if (this.dialog?.open) this.dialog.close();
    this.restoreFocus();
    this.unlock?.();
    this.unlock = undefined;
    super.disconnectedCallback();
  }
  resetPosition() {
    this.endDrag?.();
    this.dx = this.dy = 0;
    this.dialog?.style.removeProperty("translate");
  }
  private get horizontal() {
    return !["ttb", "btt"].includes(this.str("direction"));
  }
  private get reverse() {
    return ["rtl", "btt"].includes(this.str("direction", "rtl"));
  }
  private get bounds() {
    const config = this.resizable;
    const limit = this.horizontal ? innerWidth : innerHeight;
    const px = (key: "minSize" | "maxSize", fallback: number) => {
      const value = String((typeof config === "object" && config[key] != null) ? config[key] :
        this.str(key === "minSize" ? "min-size" : "max-size"));
      const n = parseFloat(value);
      if (!Number.isFinite(n)) return fallback;
      return clamp(value.endsWith("%") ? limit * n / 100 : n, 0, limit);
    };
    const max = px("maxSize", limit);
    return { min: Math.min(px("minSize", 4), max), max };
  }
  private resizeEvent(name: string, event: Event, size: number) {
    const change = new CustomEvent(name, { detail: size, bubbles: true, composed: true });
    this.dispatchEvent(Object.assign(change, { sourceEvent: event }));
  }
  private setSize(value: number, event: Event) {
    const { min, max } = this.bounds;
    this.resized = clamp(value, min, max);
    this.dialog?.style.setProperty("--width", this.resized + "px");
    this.dialog?.querySelector(".resize")?.setAttribute("aria-valuenow", String(Math.round(this.resized)));
    this.resizeEvent("resize", event, this.resized);
    return this.resized;
  }
  private resizeKey(event: KeyboardEvent) {
    const rect = this.dialog?.getBoundingClientRect();
    if (!rect || !this.resizable) return;
    const { min, max } = this.bounds;
    const size = this.resized ?? (this.horizontal ? rect.width : rect.height);
    const step = (this.reverse ? -1 : 1) * (event.shiftKey ? 40 : 10);
    const next: Record<string, number> = { Home: min, End: max,
      [this.horizontal ? "ArrowLeft" : "ArrowUp"]: size - step,
      [this.horizontal ? "ArrowRight" : "ArrowDown"]: size + step };
    if (!Object.hasOwn(next, event.key)) return;
    event.preventDefault();
    this.resizeEvent("resize-start", event, size);
    this.resizeEvent("resize-end", event, this.setSize(next[event.key], event));
  }
  private drag(e: PointerEvent, resize = false) {
    const el = this.dialog;
    if (
      !el ||
      e.button !== 0 ||
      (!resize &&
        (!this.has("draggable") ||
          this.has("fullscreen") ||
          this.drawer ||
          e.composedPath().some(item => item instanceof Element &&
            item.matches("button, a, input, textarea, select, [contenteditable], [role=button]"))))
    )
      return;
    const target = e.currentTarget as HTMLElement;
    e.preventDefault();
    this.endDrag?.();
    target.setPointerCapture?.(e.pointerId);
    const box = el.getBoundingClientRect(),
      x = this.dx,
      y = this.dy;
    const horizontal = this.horizontal;
    const initial = horizontal ? box.width : box.height;
    let size = initial;
    if (resize) this.resizeEvent("resize-start", e, size);
    const move = (next: PointerEvent) => {
      if (next.pointerId !== e.pointerId) return;
      const diffX = next.clientX - e.clientX,
        diffY = next.clientY - e.clientY;
      if (resize) {
        const delta = (horizontal ? diffX : diffY) * (this.reverse ? -1 : 1);
        size = this.setSize(initial + delta, next);
      } else {
        const free = this.has("overflow");
        this.dx = x + (free ? diffX : clamp(diffX, -box.left, innerWidth - box.right));
        this.dy = y + (free ? diffY : clamp(diffY, -box.top, innerHeight - box.bottom));
        el.style.translate = this.dx + "px " + this.dy + "px";
      }
    };
    const controller = new AbortController();
    const end = (event = e) => {
      if (event.pointerId !== e.pointerId) return;
      controller.abort();
      this.endDrag = undefined;
      if (target.hasPointerCapture?.(e.pointerId)) target.releasePointerCapture(e.pointerId);
      if (resize) this.resizeEvent("resize-end", event, size);
    };
    this.endDrag = end;
    const options = { signal: controller.signal };
    target.addEventListener("pointermove", move, options);
    target.addEventListener("pointerup", end, options);
    target.addEventListener("pointercancel", end, options);
    target.addEventListener("lostpointercapture", end, options);
  }
  private actionButton(action: "confirm" | "cancel") {
    if (this.str("show-" + action + "-button") === "false") return nothing;
    const primary = action === "confirm";
    const busy = primary ? this.confirmButtonLoading : this.cancelButtonLoading;
    return html`<button type="button" class="btn ${this.str(action + "-button-type", primary ? "primary" : "")} ${this.str(action + "-button-class")}"
      ?disabled=${busy || (primary && this.confirmButtonDisabled)} aria-busy=${busy} @click=${() => this.finish(primary)}>
      ${busy ? html`<i class="busy">${renderIcon(this.str(action + "-button-loading-icon", "loading"))}</i>` : nothing}
      ${primary ? this.confirmButtonText : this.cancelButtonText}</button>`;
  }
  protected view() {
    queueMicrotask(this.sync);
    const width = this.resized !== undefined ? this.resized + "px" : cssSize(
      this.str("width", this.drawer ? this.str("size", "30%") : this.box ? "420px" : "50%"),
    );
    const top =
      this.drawer || this.box || this.has("align-center") || this.has("fullscreen")
        ? ""
        : cssSize(this.str("top", "15vh"));
    const type = this.str("type");
    const icon = this.str("icon", type === "primary" ? "info" : type);
    const body = this.str("message");
    const content = this.open || !this.has("destroy-on-close") || this.dialog?.open;
    const resize = this.drawer && this.resizable && content;
    const limits = resize ? this.bounds : undefined;
    const transition = this.transition;
    const name = typeof transition === "string" ? transition : transition.name;
    const titleId = this.contentId + "-title";
    const title = this.box ? this.t("messagebox.title", "提示") : "";
    const close = this.t(this.box ? "messagebox.close" : this.drawer ? "drawer.close" : "dialog.close", "关闭");
    const label = this.str("aria-label") || this.str("title");
    const hasHeader = this.str("with-header") !== "false";
    const customTitle = this.hasScope("header") || this.querySelector(':scope > [slot="title"],:scope > [slot="header"]');
    const labelled = !label && hasHeader && !!customTitle;
    const multiline = this.str("input-type") === "textarea";
    const field = multiline ? literal`textarea` : literal`input`;
    return html`<dialog part="dialog"
      aria-label=${labelled ? nothing : label || title || (this.drawer ? this.t("drawer.title", "抽屉") : this.t("dialog.title", "对话框"))}
      aria-labelledby=${labelled ? titleId : nothing}
      aria-describedby=${content && !this.has("show-input") ? this.contentId : nothing}
      data-transition=${name || nothing}
      class="${this.drawer ? "drawer " + this.str("direction", "rtl") : ""} ${this.str("custom-class")} ${this.str("modal-class")}"
      style="--width:${width};margin-top:${top};z-index:${this.num("z-index", 2000)};${this.str("custom-style")}"
      @cancel=${(e: Event) => {
        if (e.target !== e.currentTarget || e.defaultPrevented) return;
        e.preventDefault();
        if (isTopLayer(this)) this.escape();
      }}
      @click=${(e: MouseEvent) => {
        if (e.target !== e.currentTarget || this.str("close-on-click-modal") === "false") return;
        const box = (e.target as Element).getBoundingClientRect();
        if (
          e.clientX < box.left ||
          e.clientX > box.right ||
          e.clientY < box.top ||
          e.clientY > box.bottom
        )
          this.dismiss();
      }}>
      ${
        content
          ? html`<div class="sheet">
        ${
          hasHeader
            ? html`<header part="header" class=${this.str("header-class")} @pointerdown=${(e: PointerEvent) => this.drag(e)}>
          ${this.scopedSlot("header", {
            close: () => this.close(), titleId, titleClass: this.drawer ? "csdn-drawer__title" : "csdn-dialog__title",
          }, html`<span id=${titleId}><slot name="header"><slot name="title"><span role="heading" aria-level=${this.str("header-aria-level", "2")}>${this.str("title", title)}</span></slot></slot></span>`)}
          ${this.str("show-close") !== "false" ? html`<button type="button" aria-label=${close} @click=${() => this.box ? this.dismiss() : this.close()}>${renderIcon(this.str("close-icon", "close"))}</button>` : nothing}
        </header>`
            : nothing
        }
        <main part="body" id=${this.contentId} class=${this.str("body-class")}>
          ${icon ? html`<span class="box-icon">${renderIcon(icon)}</span>` : nothing}
          <slot>${this.has("dangerously-use-html-string") ? unsafeHTML(body) : body}</slot>
          ${
            this.has("show-input")
              ? staticHtml`<${field} aria-label=${this.str("input-placeholder", this.str("placeholder", this.t("messagebox.input", "输入")))} aria-invalid=${!!this.error}
            aria-errormessage=${this.error ? this.contentId + "-error" : nothing}
            type=${multiline ? nothing : this.str("input-type", "text")} .value=${this.answer}
            placeholder=${this.str("input-placeholder", this.str("placeholder"))}
            @input=${(e: Event) => {
              this.answer = (e.target as HTMLInputElement).value;
              if (this.error) this.check();
            }}
            @keydown=${(e: KeyboardEvent) => {
              if (
                !multiline && !e.isComposing &&
                e.key === "Enter" &&
                this.str("show-confirm-button") !== "false"
              ) {
                e.preventDefault();
                this.finish(true);
              }
            }}></${field}>
            ${this.error ? html`<div role="alert" id=${this.contentId + "-error"} class="invalid">${this.error}</div>` : nothing}`
              : nothing
          }
        </main>
        <footer part="footer" class=${this.str("footer-class")}><slot name="footer">${this.actionButton("cancel")}${this.actionButton("confirm")}</slot></footer>
      </div>`
          : nothing
      }
      ${limits ? html`<div part="resize" class="resize" role="separator" tabindex="0"
          aria-label=${this.t("drawer.resize", "调整抽屉大小")} aria-orientation=${this.horizontal ? "vertical" : "horizontal"}
          aria-valuemin=${limits.min} aria-valuemax=${limits.max}
          aria-valuenow=${this.resized ?? nothing}
          @keydown=${(e: KeyboardEvent) => this.resizeKey(e)}
          @pointerdown=${(e: PointerEvent) => this.drag(e, true)}></div>` : nothing}
    </dialog>`;
  }
}
for (const tag of ["dialog", "drawer", "message-box"])
  define(
    tag,
    class extends Modal {},
    "confirm-button-disabled confirm-button-loading cancel-button-loading confirm-button-loading-icon cancel-button-loading-icon " +
    "transition append-to append-to-body aria-label draggable overflow open-delay close-delay min-size max-size " +
    "message show-input show-cancel-button show-confirm-button cancel-button-text confirm-button-text close-on-click-modal close-on-press-escape modal modal-penetrable lock-scroll with-header resizable show-close close-icon header-aria-level z-index modal-class custom-class custom-style header-class body-class footer-class icon input-type input-placeholder input-pattern input-error-message input-value confirm-button-class cancel-button-class confirm-button-type cancel-button-type dangerously-use-html-string destroy-on-close top align-center fullscreen",
  );

export type BoxOptions = {
  title?: string;
  message?: string | Node | (() => string | Node);
  type?: string;
  icon?: string;
  closeIcon?: string;
  inputPlaceholder?: string;
  inputType?: string;
  inputValue?: string;
  inputPattern?: RegExp | string;
  inputValidator?: Validator;
  inputErrorMessage?: string;
  showInput?: boolean;
  showCancelButton?: boolean;
  showConfirmButton?: boolean;
  confirmButtonDisabled?: boolean;
  confirmButtonText?: string;
  cancelButtonText?: string;
  confirmButtonClass?: string;
  cancelButtonClass?: string;
  confirmButtonType?: string;
  cancelButtonType?: string;
  confirmButtonLoadingIcon?: string;
  cancelButtonLoadingIcon?: string;
  showClose?: boolean;
  center?: boolean;
  draggable?: boolean;
  overflow?: boolean;
  autofocus?: boolean;
  modal?: boolean;
  modalClass?: string;
  customClass?: string;
  customStyle?: Partial<CSSStyleDeclaration>;
  roundButton?: boolean;
  buttonSize?: string;
  lockScroll?: boolean;
  closeOnClickModal?: boolean;
  closeOnPressEscape?: boolean;
  closeOnHashChange?: boolean;
  distinguishCancelAndClose?: boolean;
  dangerouslyUseHTMLString?: boolean;
  appendTo?: HTMLElement | string;
  beforeClose?: (action: Action, instance: Modal, done: () => void) => void;
  callback?: (action: Action, instance: Modal) => void;
};
type Mode = "confirm" | "alert" | "prompt";
const boxes = new Set<Modal>();
function createBox(mode: Mode, options: BoxOptions, legacy = false) {
  return new Promise<string | boolean | { value: string; action: "confirm" }>((resolve, reject) => {
    registerElements(["csdn-message-box"]);
    const el = document.createElement("csdn-message-box");
    const {
      appendTo,
      callback,
      beforeClose,
      inputValidator,
      inputPattern,
      customStyle,
      message,
      ...attrs
    } = options;
    const target =
      (typeof appendTo === "string" ? document.querySelector(appendTo) : appendTo) ?? document.body;
    const content = typeof message === "function" ? message() : message;
    if (typeof content === "string") el.setAttribute("message", content);
    else if (content) el.append(content);
    if (customStyle) Object.assign(el.style, customStyle);
    if (customStyle) el.setAttribute("custom-style", el.style.cssText);
    el.inputValidator = inputValidator;
    if (inputPattern) el.inputPattern = inputPattern;
    const settings = {
      showInput: mode === "prompt",
      showCancelButton: mode !== "alert",
      closeOnClickModal: mode !== "alert",
      closeOnPressEscape: mode !== "alert",
      ...attrs,
    };
    for (const [key, value] of Object.entries(settings)) {
      if (value !== undefined && typeof value !== "object")
        el.setAttribute(
          key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()),
          String(value),
        );
    }
    if (beforeClose) {
      let action: Action = "close";
      el.addEventListener("before-close", (e) => {
        if (e.target === el) action = (e as CustomEvent).detail;
      });
      el.beforeClose = (done) => beforeClose(action, el, done);
    }
    el.addEventListener("close", (event) => {
      if (event.target !== el) return;
      const reason = (event as CustomEvent).detail;
      const action = reason === "close" && !options.distinguishCancelAndClose ? "cancel" : reason;
      boxes.delete(el);
      el.remove();
      if (legacy)
        resolve(action === "confirm" ? (mode === "prompt" ? el.inputValue : true) : false);
      else if (action === "confirm")
        resolve(settings.showInput ? { action, value: el.inputValue } : action);
      else if (callback) resolve(action);
      else reject(action);
      callback?.(action, el);
    });
    target.append(el);
    boxes.add(el);
    el.show();
  });
}
function shortcut(mode: Mode) {
  return (
    message: BoxOptions["message"],
    title?: string | BoxOptions,
    options: BoxOptions = {},
  ) => createBox(mode, { message, ...(typeof title === "object" ? title : { title, ...options }) });
}
function openBox(text: string, title?: string, mode?: Mode): Promise<string | boolean>;
function openBox(options: BoxOptions): ReturnType<typeof createBox>;
function openBox(input: string | BoxOptions, title?: string, mode: Mode = "confirm") {
  return typeof input === "string"
    ? createBox(mode, { message: input, title }, true)
    : createBox("alert", input);
}
export const messageBox = Object.assign(openBox, {
  alert: shortcut("alert"),
  confirm: shortcut("confirm"),
  prompt: shortcut("prompt"),
  close: () => {
    for (const instance of [...boxes]) instance.close();
  },
});
declare global {
  interface HTMLElementTagNameMap {
    "csdn-dialog": Modal;
    "csdn-drawer": Modal;
    "csdn-message-box": Modal;
  }
}
