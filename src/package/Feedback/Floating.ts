import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import { CvElement, define, html, nothing } from "../../utils/CvElement";
import { placePanel } from "../../utils/position";
import { renderIcon } from "../../icons/lit";
import styles from "./Feedback.css?inline";

type Reference = HTMLElement | { getBoundingClientRect(): DOMRect; contextElement?: HTMLElement };

class Floating extends CvElement {
  protected styles = this.css(styles);
  private shown = false;
  private timer?: number;
  private autoTimer?: number;
  private resize?: ResizeObserver;
  private events?: AbortController;
  get virtualRef(): Reference | undefined {
    return this.read("virtual-ref", undefined) || undefined;
  }
  set virtualRef(value: Reference | undefined) {
    this.write("virtual-ref", value);
  }
  private get reference(): Reference {
    const ref = this.has("virtual-triggering") && this.virtualRef;
    return ref && typeof ref.getBoundingClientRect === "function" ? ref : this;
  }
  private get target(): HTMLElement {
    const ref = this.reference;
    return ref instanceof HTMLElement ? ref : ref.contextElement ?? this;
  }
  private get persistent() {
    return this.str("persistent", String(!this.tip && !this.confirm)) !== "false";
  }
  private get confirm() {
    return this.localName === "cv-popconfirm";
  }
  private get tip() {
    return this.localName === "cv-tooltip";
  }
  private uses(trigger: string) {
    const value = this.read("trigger", this.confirm ? "click" : "hover");
    return Array.isArray(value) ? value.includes(trigger) : value === trigger;
  }
  get popupVisible() {
    return this.shown;
  }
  set popupVisible(show: boolean) {
    this.toggle(show);
  }
  get popperRef() {
    return this.panel;
  }
  get contentRef() {
    return this.panel;
  }
  isFocusInsideContent() {
    return !!this.panel?.matches(":focus-within");
  }
  onOpen() {
    this.toggle(true);
  }
  onClose() {
    this.hide();
  }
  hide() {
    this.toggle(false);
  }
  private request(show: boolean) {
    clearTimeout(this.timer);
    const delay = show
      ? this.num("show-after", 0)
      : this.num("hide-after", 200);
    if (delay > 0 && this.shown !== show)
      this.timer = window.setTimeout(() => this.toggle(show), delay);
    else this.toggle(show);
  }
  private toggle(show: boolean) {
    clearTimeout(this.timer);
    if ((show && this.disabled) || show === this.shown) return;
    clearTimeout(this.autoTimer);
    this.emit(show ? "before-show" : "before-hide");
    this.emit(show ? "before-enter" : "before-leave");
    if (!show && this.panel?.hasAttribute("popover")) this.panel.hidePopover?.();
    this.shown = show;
    this.refresh();
    if (show) this.mountPanel();
    else this.resize?.disconnect();
    this.emit("visible-change", show);
    this.emit(show ? "show" : "hide");
    queueMicrotask(() => {
      if (this.shown === show && this.isConnected) this.emit(show ? "after-enter" : "after-leave");
    });
  }
  protected changed(name: string) {
    if (name === "visible") this.toggle(this.has("visible"));
    if (name === "disabled" && this.disabled) this.hide();
    if (this.events && (name === "virtual-ref" || name === "virtual-triggering")) {
      this.bindTrigger();
      if (this.shown) this.mountPanel();
    }
    if (this.shown && name === "teleported") queueMicrotask(() => this.mountPanel());
    if (this.shown) queueMicrotask(this.updatePopper);
  }
  private mountPanel() {
    const el = this.panel;
    if (!el?.isConnected || !this.shown) return;
    if (el.hasAttribute("popover")) el.showPopover?.();
    this.resize?.disconnect();
    this.resize = new ResizeObserver(this.updatePopper);
    this.resize.observe(this.target);
    this.resize.observe(el);
    this.updatePopper();
    clearTimeout(this.autoTimer);
    const auto = this.num("auto-close", 0);
    if (auto > 0) this.autoTimer = window.setTimeout(() => this.hide(), auto);
  }
  updatePopper = () => {
    const el = this.panel;
    if (!el || !this.shown) return;
    const fallback = this.read("fallback-placements", []);
    placePanel(
      el,
      this.reference.getBoundingClientRect(),
      this.str("placement", this.confirm ? "top" : "bottom"),
      this.num("offset", this.tip ? 12 : 9),
      8,
      Array.isArray(fallback) ? fallback : [],
      this.num("arrow-offset", 5),
    );
  };
  connectedCallback() {
    super.connectedCallback();
    if (this.shown) this.mountPanel();
    this.bindTrigger();
    const opts = { signal: this.signal };
    document.addEventListener("pointerdown", (e) => {
      const path = e.composedPath();
      if (!path.includes(this) && !path.includes(this.target)) this.hide();
    }, opts);
    this.addEventListener("keydown", (e) => {
      if (e.key === "Escape") this.hide();
    }, opts);
    window.addEventListener("scroll", this.updatePopper, { ...opts, capture: true });
    window.addEventListener("resize", this.updatePopper, opts);
  }
  private bindTrigger() {
    this.events?.abort();
    clearTimeout(this.timer);
    this.events = new AbortController();
    const opts = { signal: this.events.signal };
    const target = this.target;
    const inPanel = (e: Event) => !!this.panel && e.composedPath().includes(this.panel);
    target.addEventListener("click", (e) => {
      if (!inPanel(e) && this.uses("click")) this.request(!this.shown);
    }, opts);
    target.addEventListener("contextmenu", (e) => {
      if (!inPanel(e) && this.uses("contextmenu") && !this.disabled) {
        e.preventDefault();
        this.request(true);
      }
    }, opts);
    target.addEventListener(
      "mouseenter",
      () => {
        if (!this.uses("hover") || this.disabled) return;
        if (this.has("focus-on-target")) {
          const focus = target === this
            ? this.querySelector<HTMLElement>('[slot="reference"]') ?? this.firstElementChild
            : target;
          if (focus instanceof HTMLElement) focus.focus({ preventScroll: true });
        }
        this.request(true);
      },
      opts,
    );
    target.addEventListener(
      "mouseleave",
      () => {
        if (this.uses("hover")) this.request(false);
      },
      opts,
    );
    target.addEventListener(
      "focusin",
      () => {
        if (this.uses("focus")) this.request(true);
      },
      opts,
    );
    target.addEventListener(
      "focusout",
      this.checkFocus,
      opts,
    );
    target.addEventListener(
      "keydown",
      (e) => {
        if (inPanel(e)) return;
        if (e.key === "Escape") return this.hide();
        const keys = this.read("trigger-keys", ["Enter", "Space", "NumpadEnter"]);
        if (Array.isArray(keys) && (keys.includes(e.code) || keys.includes(e.key))) {
          e.preventDefault();
          this.toggle(!this.shown);
        }
      },
      opts,
    );
  }
  private checkFocus = () => queueMicrotask(() => {
    if (this.isConnected && this.uses("focus") && !this.target.matches(":focus-within") &&
        !this.isFocusInsideContent()) this.request(false);
  });
  disconnectedCallback() {
    this.events?.abort();
    this.events = undefined;
    clearTimeout(this.autoTimer);
    clearTimeout(this.timer);
    this.resize?.disconnect();
    super.disconnectedCallback();
  }
  private action(which: string) {
    this.emit(which);
    this.hide();
  }
  protected view() {
    const popover = !this.confirm && !this.tip;
    const width = this.str("width", this.confirm ? "150" : popover ? "150" : "max-content");
    const raw = this.str("content");
    const content = this.has("raw-content") ? unsafeHTML(raw) : raw;
    const separate = popover && (this.has("virtual-triggering") || this.querySelector('[slot="reference"]'));
    return html`<span class="trigger" aria-expanded=${this.shown}>
      <slot name="reference">${separate ? nothing : html`<slot></slot>`}</slot>
    </span>
    ${
      this.shown || this.persistent
        ? html`<section
        ?hidden=${!this.shown}
        tabindex=${popover ? this.str("tabindex", "0") : nothing}
        part="panel" popover=${this.str("teleported") !== "false" ? "manual" : nothing}
        role=${this.tip ? "tooltip" : "dialog"} aria-label=${this.str("aria-label") || nothing}
        class="floating ${this.tip ? "tip" : ""} ${this.str("popper-class")}"
        style="width:${/^\d+(\.\d+)?$/.test(width) ? width + "px" : width};${this.str("popper-style")}"
        @focusout=${this.checkFocus}
        @mouseleave=${() => {
          if (this.target !== this && this.uses("hover")) this.request(false);
        }}
        @mouseenter=${() => {
          if (this.str("enterable") !== "false") clearTimeout(this.timer);
        }}>
      ${this.str("show-arrow") !== "false" ? html`<i class="arrow"></i>` : nothing}
      ${this.confirm && !this.has("hide-icon") ? html`<span class="confirm-icon" style="color:${this.str("icon-color", "var(--cv-color-warning)")}">${renderIcon(this.str("icon", "warning"))}</span>` : nothing}
      ${this.title ? html`<strong>${this.title}</strong>` : nothing}
      <slot name="content">${separate ? html`<slot>${content}</slot>` : content}</slot>
      ${
        this.confirm
          ? html`<footer><slot name="actions">
          ${["cancel", "confirm"].map(
            (action, i) => html`<button type="button"
              class="btn ${this.str(action + "-button-type", i ? "primary" : "")}"
              @click=${() => this.action(action)}>${this.str(action + "-button-text", i ? "确定" : "取消")}</button>`,
          )}
      </slot></footer>`
          : nothing
      }
    </section>`
        : nothing
    }`;
  }
}
for (const tag of ["popover", "tooltip", "popconfirm"])
  define(
    tag,
    class extends Floating {},
    "content trigger trigger-keys effect raw-content offset arrow-offset fallback-placements show-arrow popper-class popper-style show-after hide-after auto-close enterable teleported persistent virtual-triggering focus-on-target tabindex confirm-button-text cancel-button-text confirm-button-type cancel-button-type icon icon-color hide-icon",
  );
declare global {
  interface HTMLElementTagNameMap {
    "cv-popover": Floating;
    "cv-tooltip": Floating;
    "cv-popconfirm": Floating;
  }
}
