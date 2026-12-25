import { registerElements } from "../../utils/registry";
import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import { renderIcon } from "../../icons/lit";
import { CvElement, define, html, nothing, clamp } from "../../utils/CvElement";
import { lockPage } from "./scroll";
import styles from "./Feedback.css?inline";

const cssSize = (raw: string) => (/^\d+(\.\d+)?$/.test(raw) ? raw + "px" : raw);
type Action = "confirm" | "cancel" | "close";
type Validator = (value: string) => boolean | string | void;
export class Modal extends CvElement {
  protected styles = this.css(styles);
  private delay?: number;
  private pending?: boolean;
  private unlock?: () => void;
  private answer = "";
  private error = "";
  private reason = "close";
  private dx = 0;
  private dy = 0;
  private get drawer() {
    return this.localName === "cv-drawer";
  }
  private get box() {
    return this.localName === "cv-message-box";
  }
  get dialog() {
    return this.shadowRoot?.querySelector("dialog");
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
  beforeClose?: (done: () => void) => void;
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
    return this.str("confirm-button-text", "确定");
  }
  set confirmButtonText(text: string) {
    this.setAttribute("confirm-button-text", text);
  }
  get cancelButtonText() {
    return this.str("cancel-button-text", "取消");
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
  }
  show() {
    if (this.open) return;
    this.value = true;
    this.emit("update:modelValue", true);
  }
  handleClose() {
    this.close();
  }
  close(action = "close") {
    if (!this.open || !this.emit("before-close", action)) return;
    const done = () => {
      if (!this.open) return;
      this.reason = action;
      this.removeAttribute("open");
      this.removeAttribute("visible");
      this.value = false;
      this.emit("update:modelValue", false);
      if (!this.dialog?.open) this.emit("close", action);
    };
    if (this.beforeClose) this.beforeClose(done);
    else done();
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
          ? this.str("input-error-message", "输入的数据不合法")
          : "";
    this.refresh();
    if (this.error) this.dialog?.querySelector("input")?.focus();
    return !this.error;
  }
  private finish(ok: boolean) {
    if (ok ? this.confirmButtonLoading : this.cancelButtonLoading) return;
    if (ok && !this.check()) return;
    if (this.emit(ok ? "confirm" : "cancel", this.answer)) this.close(ok ? "confirm" : "cancel");
  }
  private dismiss() {
    if (this.box && this.has("distinguish-cancel-and-close")) this.close();
    else this.finish(false);
  }
  private sync = () => {
    const el = this.dialog;
    if (!this.isConnected || !el) return;
    const open = this.open;
    if (this.pending !== undefined && this.pending !== open) {
      clearTimeout(this.delay);
      this.pending = undefined;
    }
    if (open === el.open || this.pending === open) return;
    this.pending = open;
    const execute = () => {
      this.pending = undefined;
      if (!this.isConnected || this.open !== open || el.open === open) return;
      if (open) {
        this.reason = "close";
        this.emit("open", true);
        if (this.str("lock-scroll") !== "false") this.unlock = lockPage();
        if (this.str("modal") === "false" && this.has("modal-penetrable")) el.show();
        else el.showModal();
        if (this.has("show-input") && this.str("autofocus") !== "false")
          el.querySelector("input")?.focus();
        this.emit("open-auto-focus");
        this.emit("opened");
      } else {
        el.close();
        this.unlock?.();
        this.unlock = undefined;
        this.resetPosition();
        this.error = "";
        this.emit("close", this.reason);
        this.emit("close-auto-focus");
        this.emit("closed", this.reason);
        if (this.has("destroy-on-close")) {
          this.answer = this.str("input-value");
          this.refresh();
        }
      }
    };
    const ms = this.num(open ? "open-delay" : "close-delay", 0);
    if (ms > 0) this.delay = window.setTimeout(execute, ms);
    else execute();
  };
  connectedCallback() {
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
    clearTimeout(this.delay);
    this.pending = undefined;
    this.dialog?.close();
    this.unlock?.();
    this.unlock = undefined;
    super.disconnectedCallback();
  }
  resetPosition() {
    this.dx = this.dy = 0;
    this.dialog?.style.removeProperty("translate");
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
          (e.target as Element).closest("button")))
    )
      return;
    const target = e.currentTarget as HTMLElement;
    e.preventDefault();
    target.setPointerCapture(e.pointerId);
    const box = el.getBoundingClientRect(),
      x = this.dx,
      y = this.dy;
    const direction = this.str("direction", "rtl"),
      horizontal = direction === "rtl" || direction === "ltr";
    const limit = horizontal ? innerWidth : innerHeight;
    const pixels = (key: string, fallback: number) => {
      const value = this.str(key);
      return !value
        ? fallback
        : value.endsWith("%")
          ? (limit * parseFloat(value)) / 100
          : parseFloat(value);
    };
    let size = horizontal ? box.width : box.height;
    if (resize) this.emit("resize-start", size);
    const move = (next: PointerEvent) => {
      const diffX = next.clientX - e.clientX,
        diffY = next.clientY - e.clientY;
      if (resize) {
        const delta =
          (horizontal ? diffX : diffY) * (direction === "rtl" || direction === "btt" ? -1 : 1);
        size = clamp(
          (horizontal ? box.width : box.height) + delta,
          pixels("min-size", 80),
          pixels("max-size", limit),
        );
        el.style.setProperty("--width", size + "px");
        this.emit("resize", size);
      } else {
        const free = this.has("overflow");
        this.dx = x + (free ? diffX : clamp(diffX, -box.left, innerWidth - box.right));
        this.dy = y + (free ? diffY : clamp(diffY, -box.top, innerHeight - box.bottom));
        el.style.translate = this.dx + "px " + this.dy + "px";
      }
    };
    target.addEventListener("pointermove", move);
    target.addEventListener(
      "lostpointercapture",
      () => {
        target.removeEventListener("pointermove", move);
        if (resize) this.emit("resize-end", size);
      },
      { once: true },
    );
  }
  private actionButton(action: "confirm" | "cancel") {
    if (this.str("show-" + action + "-button") === "false") return nothing;
    const primary = action === "confirm";
    const busy = primary ? this.confirmButtonLoading : this.cancelButtonLoading;
    return html`<button type="button" class="btn ${this.str(action + "-button-type", primary ? "primary" : "")} ${this.str(action + "-button-class")}"
      ?disabled=${busy} aria-busy=${busy} @click=${() => this.finish(primary)}>
      ${busy ? html`<i class="busy">${renderIcon(this.str(action + "-button-loading-icon", "loading"))}</i>` : nothing}
      ${primary ? this.confirmButtonText : this.cancelButtonText}</button>`;
  }
  protected view() {
    queueMicrotask(this.sync);
    const width = cssSize(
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
    return html`<dialog aria-label=${this.str("title", "对话框")}
      class="${this.drawer ? "drawer " + this.str("direction", "rtl") : ""} ${this.str("custom-class")} ${this.str("modal-class")}"
      style="--width:${width};margin-top:${top};z-index:${this.num("z-index", 2000)};${this.str("custom-style")}"
      @cancel=${(e: Event) => {
        e.preventDefault();
        if (this.str("close-on-press-escape") !== "false") this.dismiss();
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
          this.str("with-header") !== "false"
            ? html`<header part="header" class=${this.str("header-class")} @pointerdown=${(e: PointerEvent) => this.drag(e)}>
          <slot name="header"><span role="heading" aria-level=${this.str("header-aria-level", "2")}>${this.str("title", this.box ? "提示" : "")}</span></slot>
          ${this.str("show-close") !== "false" ? html`<button type="button" aria-label="关闭" @click=${() => this.close()}>${renderIcon(this.str("close-icon", "close"))}</button>` : nothing}
        </header>`
            : nothing
        }
        <main part="body" class=${this.str("body-class")}>
          ${icon ? html`<span class="box-icon">${renderIcon(icon)}</span>` : nothing}
          <slot>${this.has("dangerously-use-html-string") ? unsafeHTML(body) : body}</slot>
          ${
            this.has("show-input")
              ? html`<input aria-label=${this.str("input-placeholder", this.str("placeholder", "输入"))} aria-invalid=${!!this.error}
            type=${this.str("input-type", "text")} .value=${this.answer}
            placeholder=${this.str("input-placeholder", this.str("placeholder"))}
            @input=${(e: Event) => {
              this.answer = (e.target as HTMLInputElement).value;
              if (this.error) this.check();
            }}
            @keydown=${(e: KeyboardEvent) => {
              if (
                !e.isComposing &&
                e.key === "Enter" &&
                this.str("show-confirm-button") !== "false"
              )
                this.finish(true);
            }}>
            ${this.error ? html`<div role="alert" class="invalid">${this.error}</div>` : nothing}`
              : nothing
          }
        </main>
        <footer part="footer" class=${this.str("footer-class")}><slot name="footer">${this.actionButton("cancel")}${this.actionButton("confirm")}</slot></footer>
      </div>`
          : nothing
      }
      ${this.drawer && this.has("resizable") ? html`<div part="resize" class="resize" @pointerdown=${(e: PointerEvent) => this.drag(e, true)}></div>` : nothing}
    </dialog>`;
  }
}
for (const tag of ["dialog", "drawer", "message-box"])
  define(
    tag,
    class extends Modal {},
    "confirm-button-loading cancel-button-loading confirm-button-loading-icon cancel-button-loading-icon " +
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
    registerElements(["cv-message-box"]);
    const el = document.createElement("cv-message-box");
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
    title: string | BoxOptions = "提示",
    options: BoxOptions = {},
  ) => createBox(mode, { message, ...(typeof title === "string" ? { title, ...options } : title) });
}
function openBox(text: string, title?: string, mode?: Mode): Promise<string | boolean>;
function openBox(options: BoxOptions): ReturnType<typeof createBox>;
function openBox(input: string | BoxOptions, title = "提示", mode: Mode = "confirm") {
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
    "cv-dialog": Modal;
    "cv-drawer": Modal;
    "cv-message-box": Modal;
  }
}
