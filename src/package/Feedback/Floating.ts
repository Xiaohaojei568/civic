import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import { CsdnElement, define, html, nothing } from "../../utils/CsdnElement";
import { panelDestination, placePanel } from "../../utils/position";
import { closeLayer, isTopLayer, openLayer } from "./layers";
import { localeOrigins } from "../../utils/locale";
import { renderIcon } from "../../icons/lit";
import styles from "./Feedback.css?inline";

type Reference = HTMLElement | { getBoundingClientRect(): DOMRect; contextElement?: HTMLElement };
type PopperOptions = {
  placement?: string;
  modifiers?: {
    name: string;
    enabled?: boolean;
    options?: { offset?: [number, number]; padding?: number; fallbackPlacements?: string[] };
  }[];
  onFirstUpdate?: (state: { placement: string; elements: { popper: HTMLElement; reference: Reference } }) => void;
};

class Floating extends CsdnElement {
  protected styles = this.css(styles);
  private shown = false;
  private requestedVisible?: boolean;
  private timer?: number;
  private autoTimer?: number;
  private resize?: ResizeObserver;
  private events?: AbortController;
  private portal?: { host: HTMLElement; panel: HTMLElement; restore: () => void };
  private closing = false;
  private motion?: Animation;
  private restoringFocus = false;
  protected get panel() { return this.portal?.panel ?? super.panel; }
  get appendTo(): string | HTMLElement { return this.read("append-to"); }
  set appendTo(value: string | HTMLElement) { this.write("append-to", value ?? ""); }
  get popperOptions(): PopperOptions { return this.read("popper-options", {}); }
  set popperOptions(value: PopperOptions) { this.write("popper-options", value ?? {}); }
  get popperStyle(): string | Partial<CSSStyleDeclaration> { return this.read("popper-style"); }
  set popperStyle(value: string | Partial<CSSStyleDeclaration>) { this.write("popper-style", value ?? ""); }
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
    return this.localName === "csdn-popconfirm";
  }
  private get tip() {
    return this.localName === "csdn-tooltip";
  }
  private uses(trigger: string) {
    if (this.controlledVisible !== undefined) return false;
    const value = this.read("trigger", this.confirm ? "click" : "hover");
    return Array.isArray(value) ? value.includes(trigger) : value === trigger;
  }
  get popupVisible() {
    return this.shown;
  }
  set popupVisible(show: boolean) {
    this.toggle(show);
  }
  get controlledVisible(): boolean | undefined {
    return this.requestedVisible ?? (!this.confirm && this.hasAttribute("visible") ? this.has("visible") : undefined);
  }
  set controlledVisible(value: boolean | undefined) {
    if (this.requestedVisible !== value) {
      window.clearTimeout(this.timer);
      window.clearTimeout(this.autoTimer);
    }
    this.requestedVisible = value;
    if (value !== undefined) this.toggle(value);
  }
  get popperRef() {
    return this.panel;
  }
  get contentRef() {
    return this.panel;
  }
  isFocusInsideContent() {
    const panel = this.panel;
    const root = (this.portal?.host ?? this).getRootNode() as Document | ShadowRoot;
    const active = root.activeElement;
    return !!panel && (panel.matches(":focus-within") || this.portal?.host.contains(active) ||
      !!Array.from(panel.querySelectorAll("slot")).some(slot =>
        slot.assignedElements({ flatten: true }).some(el => el.contains(active))));
  }
  private focusTarget() {
    const target = this.target === this ? this.querySelector<HTMLElement>(':scope > [slot="reference"]') ?? this.firstElementChild : this.target;
    const selector = "button:enabled, input:enabled, a[href], [tabindex], csdn-button";
    return target instanceof HTMLElement && target.matches(selector) ? target : target?.querySelector<HTMLElement>(selector);
  }
  focus(options?: FocusOptions) {
    this.focusTarget()?.focus(options);
  }
  focusContent(options?: FocusOptions) {
    if (!this.shown) this.show();
    this.panel?.focus(options);
  }
  onOpen(event?: Event) { this.show(event); }
  onClose(event?: Event) { this.hide(event); }
  show(event?: Event) { this.toggle(true, event); }
  hide(event?: Event) { this.toggle(false, event); }
  private request(show: boolean, event?: Event) {
    window.clearTimeout(this.timer);
    const delay = show
      ? this.num("show-after", 0)
      : this.num("hide-after", 200);
    if (delay > 0 && this.shown !== show)
      this.timer = window.setTimeout(() => this.toggle(show, event), delay);
    else this.toggle(show, event);
  }
  private toggle(show: boolean, event?: Event) {
    window.clearTimeout(this.timer);
    if (this.controlledVisible !== undefined && !this.disabled && show !== this.controlledVisible) return;
    if ((show && this.disabled) || show === this.shown) return;
    window.clearTimeout(this.autoTimer);
    this.emit(show ? "before-show" : "before-hide", event);
    this.emit(show ? "before-enter" : "before-leave", event);
    this.motion?.cancel();
    this.motion = undefined;
    if (!show && isTopLayer(this) && this.isFocusInsideContent() && event?.type !== "pointerdown") {
      this.restoringFocus = true;
      this.focus({ preventScroll: true });
      this.restoringFocus = false;
    }
    this.shown = show;
    this.closing = !show;
    if (show) {
      this.refresh();
      this.mountPanel();
    } else {
      closeLayer(this);
      this.resize?.disconnect();
    }
    const transition = this.str("transition");
    const panel = this.panel;
    if (panel && transition && transition !== "none" && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      const from = { opacity: 0, transform: transition.includes("zoom") ? "scale(.92)" : "translateY(4px)" };
      const to = { opacity: 1, transform: "none" };
      this.motion = panel.animate?.(show ? [from, to] : [to, from], { duration: 150, easing: "ease-out" });
    }
    const finish = () => {
      if (this.shown !== show) return;
      this.motion = undefined;
      if (!show) this.unmountPanel();
      queueMicrotask(() => {
        if (this.shown === show && this.isConnected) this.emit(show ? "after-enter" : "after-leave", event);
      });
    };
    if (this.motion) this.motion.finished.then(finish, () => {});
    else finish();
    this.emit("visible-change", show);
    this.emit(show ? "show" : "hide", event);
  }
  protected changed(name: string) {
    if (name === "visible") this.toggle(this.controlledVisible ?? this.has("visible"));
    if (name === "disabled") {
      if (this.disabled) this.hide();
      else if (this.controlledVisible) this.show();
    }
    if (this.events && (name === "virtual-ref" || name === "virtual-triggering")) {
      this.bindTrigger();
      if (this.shown) this.mountPanel();
    }
    if (this.shown && ["teleported", "append-to"].includes(name)) queueMicrotask(() => this.mountPanel());
    if (this.portal && ["enterable", "effect"].includes(name)) this.copyTheme(this.portal.host);
    if (this.shown) queueMicrotask(this.updatePopper);
  }
  private copyTheme(host: HTMLElement) {
    for (const attr of ["enterable", "effect", "size"]) {
      if (this.hasAttribute(attr)) host.setAttribute(attr, this.str(attr));
      else host.removeAttribute(attr);
    }
  }
  private attachPanel() {
    const target = this.appendTo;
    let container: Element | null = null;
    if (target && this.str("teleported") !== "false") {
      if (typeof target !== "string") container = target;
      else try { container = document.querySelector(target); } catch { container = null; }
      if (container) container = panelDestination(this.target, container);
    }
    if (this.portal && this.portal.host.parentElement === container) return;
    this.portal?.restore();
    const panel = super.panel;
    if (!panel || !container?.isConnected || this.contains(container)) return;
    // 独立的 Shadow Root 保留浮层样式和插槽。移动真实节点，保留输入值、焦点和事件监听器。
    const host = document.createElement("span");
    localeOrigins.set(host, this);
    host.dataset.csdnFloating = this.localName;
    host.style.display = "contents";
    this.copyTheme(host);
    const root = host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = this.styles;
    root.append(style);
    const slots = Array.from(panel.querySelectorAll("slot")).flatMap(s => s.assignedNodes());
    const anchors = new Map<Node, Comment>();
    for (const node of [panel, ...slots]) {
      const marker = document.createComment("csdn-floating");
      node.parentNode?.insertBefore(marker, node);
      anchors.set(node, marker);
    }
    root.append(panel);
    host.append(...slots);
    container.append(host);
    this.portal = { host, panel, restore: () => {
      for (const [node, marker] of anchors) {
        if (node.parentNode === root || node.parentNode === host) marker.replaceWith(node);
        else marker.remove();
      }
      localeOrigins.delete(host);
      host.remove();
      this.portal = undefined;
    }};
  }
  private unmountPanel() {
    if (this.panel?.hasAttribute("popover") && this.panel.isConnected) this.panel.hidePopover?.();
    this.portal?.restore();
    this.closing = false;
    this.refresh();
  }
  private mountPanel() {
    this.attachPanel();
    const el = this.panel;
    if (!el?.isConnected || !this.shown) return;
    openLayer(this, event => this.hide(event), { outside: this.outside });
    if (el.hasAttribute("popover")) el.showPopover?.();
    this.resize?.disconnect();
    this.resize = new ResizeObserver(this.updatePopper);
    this.resize.observe(this.target);
    this.resize.observe(el);
    this.updatePopper();
    this.popperOptions.onFirstUpdate?.({
      placement: el.dataset.side ?? "bottom", elements: { popper: el, reference: this.reference },
    });
    window.clearTimeout(this.autoTimer);
    const auto = this.num("auto-close", 0);
    if (auto > 0 && this.controlledVisible === undefined)
      this.autoTimer = window.setTimeout(() => this.hide(), auto);
  }
  updatePopper = () => {
    const el = this.panel;
    if (!el || !this.shown) return;
    const options = this.popperOptions;
    const modifier = (name: string) => options.modifiers?.find(item => item.name === name);
    const flip = modifier("flip");
    const placement = options.placement || this.str("placement", this.confirm ? "top" : "bottom");
    const fallback = flip?.enabled === false ? [placement] :
      flip?.options?.fallbackPlacements ?? this.read("fallback-placements", []);
    const offset = modifier("offset");
    const [shift, distance] = offset?.enabled === false ? [0, 0] : offset?.options?.offset ?? [];
    const padding = (name: string, value: number) => {
      const entry = modifier(name);
      return entry?.enabled !== false && typeof entry?.options?.padding === "number" ? entry.options.padding : value;
    };
    placePanel(
      el,
      this.reference.getBoundingClientRect(),
      placement,
      distance ?? this.num("offset", this.tip ? 12 : 9),
      padding("preventOverflow", 8),
      Array.isArray(fallback) ? fallback : [],
      padding("arrow", this.num("arrow-offset", 5)),
    );
    if (shift) {
      const vertical = ["top", "bottom"].includes(el.dataset.side ?? "");
      const axis = vertical ? "left" : "top";
      const arrow = vertical ? "--arrow-x" : "--arrow-y";
      el.style[axis] = parseFloat(el.style[axis]) + shift + "px";
      el.style.setProperty(arrow, parseFloat(el.style.getPropertyValue(arrow)) - shift + "px");
    }
  };
  private outside = (event: PointerEvent) => {
    if (this.uses("hover") || this.controlledVisible !== undefined) return;
    const path = event.composedPath();
    if (!path.includes(this) && !path.includes(this.target) &&
        !(this.portal && path.includes(this.portal.host))) this.hide(event);
  };
  connectedCallback() {
    super.connectedCallback();
    if (this.shown) this.mountPanel();
    this.bindTrigger();
    const opts = { signal: this.signal };
    window.addEventListener("scroll", this.updatePopper, { ...opts, capture: true });
    window.addEventListener("resize", this.updatePopper, opts);
  }
  private bindTrigger() {
    this.events?.abort();
    window.clearTimeout(this.timer);
    this.events = new AbortController();
    const opts = { signal: this.events.signal };
    const target = this.target;
    const inPanel = (e: Event) => !!this.panel && e.composedPath().includes(this.panel);
    target.addEventListener("click", (e) => {
      if (!inPanel(e) && this.uses("click")) this.request(!this.shown, e);
    }, opts);
    target.addEventListener("contextmenu", (e) => {
      if (!inPanel(e) && this.uses("contextmenu") && !this.disabled) {
        e.preventDefault();
        this.request(true, e);
      }
    }, opts);
    target.addEventListener(
      "mouseenter",
      e => {
        if (!this.uses("hover") || this.disabled) return;
        if (this.has("focus-on-target")) {
          const focus = target === this
            ? this.querySelector<HTMLElement>(':scope > [slot="reference"]') ?? this.firstElementChild
            : target;
          if (focus instanceof HTMLElement) focus.focus({ preventScroll: true });
        }
        this.request(true, e);
      },
      opts,
    );
    target.addEventListener(
      "mouseleave",
      e => {
        if (this.uses("hover")) this.request(false, e);
      },
      opts,
    );
    target.addEventListener(
      "focusin",
      e => {
        if (!this.restoringFocus && this.uses("focus")) this.request(true, e);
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
        if (e.key === "Escape" || e.isComposing || e.defaultPrevented || inPanel(e) ||
            this.controlledVisible !== undefined || this.disabled) return;
        const keys = this.read("trigger-keys", ["Enter", "Space", "NumpadEnter"]);
        if (Array.isArray(keys) && (keys.includes(e.code) || keys.includes(e.key))) {
          e.preventDefault();
          this.toggle(!this.shown, e);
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
    closeLayer(this);
    this.events?.abort();
    this.events = undefined;
    window.clearTimeout(this.autoTimer);
    window.clearTimeout(this.timer);
    this.resize?.disconnect();
    this.motion?.cancel();
    this.motion = undefined;
    this.portal?.restore();
    this.closing = false;
    super.disconnectedCallback();
  }
  private action(which: string, event: MouseEvent) {
    // 关闭后面板可能已移除，避免同次点击又在触发器上打开它。
    event?.stopPropagation();
    this.emit(which, event);
    this.hide(event);
  }
  protected view() {
    const popover = !this.confirm && !this.tip;
    const width = this.str("width", this.confirm ? "150" : popover ? "150" : "max-content");
    const raw = this.str("content");
    const custom = this.popperStyle;
    const style = typeof custom === "string" ? custom : Object.assign(document.createElement("span").style, custom).cssText;
    const content = this.has("raw-content") ? unsafeHTML(raw) : raw;
    const separate = popover && (this.has("virtual-triggering") || this.querySelector(':scope > [slot="reference"]'));
    return html`<span class="trigger" aria-expanded=${this.shown}>
      <slot name="reference">${separate ? nothing : html`<slot></slot>`}</slot>
    </span>
    ${
      this.shown || this.closing || this.persistent
        ? html`<section
        ?hidden=${!this.shown && !this.closing}
        tabindex=${this.str("tabindex", popover ? "0" : "-1")}
        data-transition=${this.str("transition") || nothing}
        part="panel" popover=${this.str("teleported") !== "false" ? "manual" : nothing}
        role=${this.tip ? "tooltip" : "dialog"} aria-label=${this.str("aria-label") || nothing}
        class="floating ${this.tip ? "tip" : ""} ${this.str("popper-class")}"
        style="width:${/^\d+(\.\d+)?$/.test(width) ? width + "px" : width};${style}"
        @focusout=${this.checkFocus}
        @mouseleave=${() => {
          if ((this.portal || this.target !== this) && this.uses("hover")) this.request(false);
        }}
        @mouseenter=${() => {
          if (this.str("enterable") !== "false") window.clearTimeout(this.timer);
        }}>
      ${this.str("show-arrow") !== "false" ? html`<i class="arrow"></i>` : nothing}
      ${this.confirm && !this.has("hide-icon") ? html`<span class="confirm-icon" style="color:${this.str("icon-color", "var(--csdn-color-warning)")}">${renderIcon(this.str("icon", "warning"))}</span>` : nothing}
      ${this.title ? html`<strong>${this.title}</strong>` : nothing}
      <slot name="content">${separate ? html`<slot>${content}</slot>` : content}</slot>
      ${
        this.confirm
          ? html`<footer>${this.scopedSlot("actions", {
            confirm: (event: MouseEvent) => this.action("confirm", event),
            cancel: (event: MouseEvent) => this.action("cancel", event),
          }, html`<slot name="actions">
          ${["cancel", "confirm"].map(
            (action, i) => html`<button type="button"
              class="btn ${this.str(action + "-button-type", i ? "primary" : "text")}"
              @click=${(e: MouseEvent) => this.action(action, e)}>${this.str(action + "-button-text",
                i ? this.t("popconfirm.confirmButtonText", "确定") : this.t("popconfirm.cancelButtonText", "取消"))}</button>`,
          )}
      </slot>`)}</footer>`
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
    "append-to popper-options transition aria-label content trigger trigger-keys effect raw-content offset arrow-offset fallback-placements show-arrow popper-class popper-style show-after hide-after auto-close enterable teleported persistent virtual-triggering focus-on-target tabindex confirm-button-text cancel-button-text confirm-button-type cancel-button-type icon icon-color hide-icon",
  );
declare global {
  interface HTMLElementTagNameMap {
    "csdn-popover": Floating;
    "csdn-tooltip": Floating;
    "csdn-popconfirm": Floating;
  }
}
