import { render } from "lit-html";
import { renderIcon } from "../../icons/lit";
import { CsdnElement, define, html, nothing, type Row } from "../../utils/CsdnElement";
import { placePanel } from "../../utils/position";
import css from "./Navigation.css?inline";

const cssText = (style: string | Row) => typeof style === "string" ? style : Object.entries(style)
  .map(([key, value]) => key.replace(/[A-Z]/g, c => "-" + c.toLowerCase()) + ":" + value).join(";");
const px = (value: string) => value && Number.isFinite(+value) ? value + "px" : value;
const url = (value: unknown) => {
  const text = String(value ?? "").trim();
  if (!text) return;
  try {
    const href = new URL(text, document.baseURI);
    if (["http:", "https:", "mailto:", "tel:"].includes(href.protocol)) return text;
  } catch { /* 无效地址只显示标签。 */ }
};
function findElement(input: string | Element | null): Element | null {
  if (input instanceof Element) return input;
  try { return input ? document.querySelector(input) : null; }
  catch { return null; }
}
const nodeKey = (node: Row) => node.index ?? node.command ?? node.value ?? node.label;
const statusNames = ["wait", "process", "finish", "success", "error"];

type MenuRouter = { push: (to: any) => unknown; replace?: (to: any) => unknown };
function nestedSlot(item: Row, name: string) {
  const nodes = item.el?.querySelectorAll(':scope > [slot="' + name + '"]') as NodeListOf<Element> | undefined;
  return nodes?.length ? Array.from(nodes, node => node.cloneNode(true)) : undefined;
}
function stepBody(item: Row, index: number, icon: string) {
  const el = item.el as HTMLElement | undefined;
  const image = icon ? renderIcon(icon) : index + 1;
  if (el && (el.shadowRoot || el.querySelector(":scope > [slot]"))) {
    // 原始节点留在步骤内，通过步骤自己的插槽投影，保留框架绑定和事件。
    const name = "csdn-step-" + index;
    if (el.slot !== name) el.slot = name;
    const root = el.shadowRoot ?? el.attachShadow({ mode: "open" });
    render(html`<style>
      :host { display: contents; }
      b { box-sizing:border-box; display:grid; place-items:center; flex:none; z-index:1;
        background:var(--step-bg,var(--surface)); color:var(--step-fg,inherit); border:2px solid var(--step-line,currentColor);
        width:var(--step-size,27px); height:var(--step-size,27px); font-size:var(--step-font,13px);
        border-radius:50%; box-shadow:var(--step-shadow,none) }
      small { display:var(--step-description,block) }
    </style>
    <b><slot name="icon">${image}</slot></b>
    <div><strong><slot name="title">${item.label ?? item.title}</slot></strong>
      <small><slot name="description">${item.description}</slot></small></div>`, root);
    return html`<slot name=${name}></slot>`;
  }
  return html`<b><slot name=${"icon-" + index}>${image}</slot></b>
    <div><strong><slot name=${"title-" + index}>${item.label ?? item.title}</slot></strong>
      <small><slot name=${"description-" + index}>${item.description}</slot></small></div>`;
}

class Navigation extends CsdnElement {
  protected styles = this.css(css);
  private dropdownOpen = false;
  private navigationId = 0;
  private menuRouter?: MenuRouter;
  get router(): boolean | MenuRouter { return this.menuRouter ?? this.has("router"); }
  set router(value: boolean | MenuRouter | undefined) {
    if (this.router === value) return;
    this.navigationId++;
    this.menuRouter = typeof value === "object" && value ? value : undefined;
    if (!this.menuRouter) {
      if (value === true) this.setAttribute("router", "");
      else this.removeAttribute("router");
    }
  }
  private closeTimer?: number;
  private menuTimers = new Map<HTMLDetailsElement, number>();
  private popperObserver?: ResizeObserver;
  private menuObserver?: ResizeObserver;
  private overflowAt = Infinity;
  private anchorAnimation = 0;
  private releaseVirtual?: AbortController;
  private contextPoint?: DOMRect;
  private previousActive = 0;
  get appendTo(): string | Element { return this.read("append-to", "body"); }
  set appendTo(value: string | Element | undefined) { this.write("append-to", value ?? "body"); }
  get container(): string | Element { return this.read("container"); }
  set container(value: string | Element | undefined) { this.write("container", value ?? ""); }
  get target(): string | Element { return this.read("target"); }
  set target(value: string | Element | undefined) { this.write("target", value ?? ""); }
  get virtualRef(): Element | null { return findElement(this.read("virtual-ref")); }
  set virtualRef(value: Element | string | null) { this.write("virtual-ref", value); }
  get buttonProps(): Row { return this.read("button-props", {}) ?? {}; }
  set buttonProps(value: Row | undefined) { this.write("button-props", value ?? {}); }
  private get dropdownBlocked() {
    const props = this.buttonProps;
    return this.disabled || !!props.disabled || !!props.loading;
  }
  private get horizontal() { return this.str("mode") === "horizontal"; }
  private get collapsed() { return !this.horizontal && this.has("collapse"); }
  handleOpen() { if (!this.disabled) this.toggle(true); }
  handleClose() { this.toggle(false); }
  private submenu(index: string | number) {
    return Array.from(this.shadowRoot?.querySelectorAll("details") ?? []).find(el => el.dataset.index === String(index));
  }
  open(index: string | number) {
    let item = this.submenu(index);
    while (item) {
      if (item.hasAttribute("data-disabled")) return;
      this.setSubmenu(item, true);
      item = item.parentElement?.closest("details") ?? undefined;
    }
  }
  close(index: string | number) {
    const item = this.submenu(index);
    if (item) this.setSubmenu(item, false);
  }
  handleResize() {
    this.overflowAt = Infinity;
    this.refresh();
    const nav = this.shadowRoot?.querySelector("nav");
    if (!nav || !nav.clientWidth || !this.horizontal || this.str("ellipsis") === "false") return;
    const widths = Array.from(nav.children, child => (child as HTMLElement).offsetWidth + 6);
    if (widths.reduce((a,b) => a+b, -6) <= nav.clientWidth) return;
    let used = 60;
    const end = widths.findIndex(width => (used += width) > nav.clientWidth);
    if (end < 0) return;
    this.overflowAt = end;
    this.refresh();
  }
  updateActiveIndex(index: string | number) { this.value = index; }
  private get scrollPosition() {
    return this.scrollTarget instanceof Element ? this.scrollTarget.scrollTop : window.scrollY || document.documentElement.scrollTop;
  }
  private anchorTop(node: Element) {
    const root = this.scrollTarget;
    const start = root instanceof Element ? root.getBoundingClientRect().top + root.clientTop : 0;
    return node.getBoundingClientRect().top - start + this.scrollPosition - this.num("offset", 0);
  }
  scrollTo(target?: string | ScrollToOptions | number, y?: number) {
    if (typeof target === "number") return super.scrollTo(target, y ?? 0);
    if (typeof target !== "string") return super.scrollTo(target);
    const node = document.getElementById(target.replace(/^#/, ""));
    if (!node || !this.scrollTarget) return;
    this.stopAnchor();
    const root = this.scrollTarget, top = Math.max(0, this.anchorTop(node));
    const initial = this.scrollPosition, start = performance.now(), duration = this.num("duration", 300);
    const tick = (now: number) => {
      const t = duration > 0 ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
      root.scrollTo({ top: initial + (top - initial) * (1 - (1-t) ** 3), behavior: "instant" });
      this.anchorAnimation = t < 1 ? requestAnimationFrame(tick) : 0;
    };
    if (this.value !== target) this.commit(target);
    tick(start);
  }
  private stopAnchor = () => {
    if (this.anchorAnimation) cancelAnimationFrame(this.anchorAnimation);
    this.anchorAnimation = 0;
  };
  private trackAnchor = (e?: Event) => {
    if (this.anchorAnimation || e instanceof CustomEvent || !this.isConnected) return;
    let found = "", nearest = -Infinity, first = "", firstTop = Infinity;
    const visit = (items: Row[]) => {
      for (const item of items) {
        const href = String(item.href ?? item.value);
        const el = href.startsWith("#") && document.getElementById(href.slice(1));
        if (el && el.getClientRects().length) {
          const top = this.anchorTop(el);
          if (top < firstTop) { first = href; firstTop = top; }
          if (top <= this.scrollPosition + this.num("bound", 15) && top > nearest) {
            found = href;
            nearest = top;
          }
        }
        if (item.children) visit(item.children);
      }
    };
    visit(this.entries());
    if (this.scrollPosition === 0) found = this.has("select-scroll-top") ? first : "";
    if (this.value !== found) this.commit(found);
  };
  private bindAnchor() {
    this.stopAnchor();
    this.scrollTarget?.removeEventListener("scroll", this.trackAnchor);
    this.scrollTarget?.removeEventListener("wheel", this.stopAnchor);
    this.scrollTarget?.removeEventListener("touchstart", this.stopAnchor);
    this.scrollTarget = findElement(this.container) ?? window;
    const options = { signal: this.signal, passive: true };
    this.scrollTarget.addEventListener("scroll", this.trackAnchor, options);
    this.scrollTarget.addEventListener("wheel", this.stopAnchor, options);
    this.scrollTarget.addEventListener("touchstart", this.stopAnchor, options);
    if (!this.value) this.trackAnchor();
  }
  private fixed = false;
  private shift = 0;
  private affixLayer?: HTMLDivElement;
  private releaseAffix() {
    const layer = this.affixLayer;
    if (!layer) return;
    this.prepend(...layer.childNodes);
    layer.remove();
    this.affixLayer = undefined;
    this.style.removeProperty("--affix-height");
  }
  update = (event?: Event) => {
    // scroll 自定义事件会上冒到滚动容器，不能再次作为布局触发源。
    if (event instanceof CustomEvent) return;
    this.style.setProperty("--offset", this.num("offset", 0) + "px");
    const bounds = this.getBoundingClientRect();
    const root = this.scrollTarget instanceof Element ? this.scrollTarget.getBoundingClientRect() : null;
    const bottom = this.str("position") === "bottom";
    const edge = bottom ? (root?.bottom ?? window.innerHeight) - this.num("offset", 0)
      : (root?.top ?? 0) + this.num("offset", 0);
    const limit = findElement(this.target)?.getBoundingClientRect();
    const portal = this.has("teleported") ? findElement(this.appendTo) : null;
    const fixed = bottom ? bounds.bottom >= edge && (!limit || limit.top < (root?.bottom ?? window.innerHeight))
      : bounds.top <= edge && (!limit || limit.bottom > (root?.top ?? 0));
    if (fixed && portal && !this.contains(portal) && !this.affixLayer?.contains(portal)) {
      const layer = this.affixLayer ??= document.createElement("div");
      layer.dataset.csdnAffix = "";
      const top = bottom ? Math.max(edge - bounds.height, limit?.top ?? -Infinity)
        : Math.min(edge, limit?.bottom == null ? Infinity : limit.bottom - bounds.height);
      Object.assign(layer.style, { position: "fixed", top: top + "px", left: bounds.left + "px",
        width: bounds.width + "px", zIndex: this.str("z-index", "100") });
      this.style.setProperty("--affix-height", bounds.height + "px");
      if (layer.parentElement !== portal) portal.append(layer);
      layer.append(...this.childNodes);
      this.shift = 0;
      this.style.transform = "";
    } else {
      this.releaseAffix();
      this.shift = bottom ? Math.max(0, (limit?.top ?? -Infinity) - bounds.top + this.shift)
        : Math.min(0, (limit?.bottom ?? Infinity) - bounds.bottom + this.shift);
      this.style.transform = this.shift ? "translateY(" + this.shift + "px)" : "";
    }
    if (this.fixed !== fixed) {
      this.fixed = fixed;
      this.emit("change", fixed);
    }
    this.emit("scroll", { scrollTop: this.scrollPosition, fixed });
  };
  updateRoot() {
    this.scrollTarget?.removeEventListener("scroll", this.update);
    let root = this.parentElement;
    while (root && !/(auto|scroll|overlay)/.test(getComputedStyle(root).overflowY)) root = root.parentElement;
    this.scrollTarget = root ?? window;
    this.scrollTarget.addEventListener("scroll", this.update, { signal: this.signal, passive: true });
    this.update();
  }
  get popupVisible() {
    return this.dropdownOpen;
  }
  set popupVisible(value: boolean) {
    this.toggle(value);
  }
  private scrollTarget?: Element | Window;
  private visible = false;
  private observer = new MutationObserver(() => {
    this.refresh();
    if (this.localName === "csdn-menu") {
      this.handleResize();
      this.revealActive();
    }
    if (this.affixLayer && this.firstChild) this.update();
  });
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [
        "title",
        "label",
        "description",
        "command",
        "icon",
        "index", "route", "slot", "collapse-close-icon", "collapse-open-icon",
        "href",
        "disabled", "divided", "to", "replace", "status", "expand-close-icon", "expand-open-icon",
      ],
    });
    if (this.localName === "csdn-dropdown") {
      document.addEventListener("pointerdown", e => {
        const target = this.virtualRef;
        if (!e.composedPath().includes(this) && !(target && e.composedPath().includes(target))) this.handleClose();
      }, { signal: this.signal });
      this.bindVirtual();
      window.addEventListener("resize", this.place, { signal: this.signal });
      document.addEventListener("scroll", this.place, { capture: true, passive: true, signal: this.signal });
      if (this.dropdownOpen) this.openPanel();
    }
    if (this.localName === "csdn-anchor") this.bindAnchor();
    if (this.localName === "csdn-backtop") this.trackScroll();
    if (this.localName === "csdn-affix") {
      this.updateRoot();
      window.addEventListener("resize", this.update, { signal: this.signal });
      if (this.scrollTarget !== window) window.addEventListener("scroll", this.update, { signal: this.signal, passive: true });
    }
    if (this.localName === "csdn-steps") this.previousActive = this.num("active", 0);
    if (this.localName === "csdn-menu") {
      if (this.hasAttribute("default-active")) this.value = this.str("default-active");
      this.watchOutside(() => {
        if (this.horizontal || this.collapsed || this.has("close-on-click-outside")) this.closeAll();
      });
      let last = -1;
      this.menuObserver = new ResizeObserver(() => {
        if (this.horizontal && this.clientWidth !== last) {
          last = this.clientWidth;
          this.handleResize();
        }
      });
      this.menuObserver.observe(this);
      this.applyOpeneds();
      this.revealActive();
    }
  }
  protected changed(key: string) {
    if (key === "default-active") this.value = this.str(key);
    if (!this.isConnected) return;
    if (this.localName === "csdn-steps" && key === "active") {
      const previous = this.previousActive;
      const detail = this.previousActive = this.num("active", 0);
      if (previous !== detail)
        this.dispatchEvent(Object.assign(new CustomEvent("change", { detail, bubbles: true, composed: true }), { previous }));
    }
    if (this.localName === "csdn-anchor" && key === "container") this.bindAnchor();
    if (this.localName === "csdn-anchor" && ["select-scroll-top", "bound", "offset"].includes(key)) this.trackAnchor();
    if (this.localName === "csdn-menu") {
      if (["options", "mode", "ellipsis"].includes(key)) this.handleResize();
      if (["default-openeds", "options"].includes(key)) this.applyOpeneds();
      if (["options", "value", "mode", "default-active", "collapse"].includes(key)) {
        this.refresh();
        this.revealActive();
      }
    }
    if (this.localName === "csdn-dropdown") {
      if ((key === "disabled" || key === "button-props") && this.dropdownBlocked) this.handleClose();
      if (["virtual-ref", "virtual-triggering", "trigger"].includes(key)) this.bindVirtual();
      if (this.dropdownOpen) queueMicrotask(() => this.place());
    }
    if (this.localName === "csdn-affix" && ["target", "offset", "position", "teleported", "append-to", "z-index"].includes(key)) this.update();
    if (this.localName !== "csdn-backtop") return;
    if (key === "target") this.trackScroll();
    if (key === "visibility-height") this.updateScroll();
  }
  private updateScroll = () => {
    this.visible = !!this.scrollTarget && this.scrollPosition >= this.num("visibility-height", 200);
    this.refresh();
  };
  private trackScroll() {
    this.scrollTarget?.removeEventListener("scroll", this.updateScroll);
    this.scrollTarget = this.target ? findElement(this.target) ?? undefined : window;
    this.scrollTarget?.addEventListener("scroll", this.updateScroll, {
      passive: true,
      signal: this.signal,
    });
    this.updateScroll();
  }
  disconnectedCallback() {
    this.navigationId++;
    this.observer.disconnect();
    this.releaseAffix();
    this.popperObserver?.disconnect();
    this.menuObserver?.disconnect();
    this.releaseVirtual?.abort();
    this.stopAnchor();
    window.clearTimeout(this.closeTimer);
    for (const timer of this.menuTimers.values()) window.clearTimeout(timer);
    this.menuTimers.clear();
    super.disconnectedCallback();
  }
  private toggle(v: boolean) {
    window.clearTimeout(this.closeTimer);
    if (v === this.dropdownOpen || (v && this.dropdownBlocked)) return;
    this.dropdownOpen = v;
    if (!v) {
      this.popperObserver?.disconnect();
      this.contextPoint = undefined;
      this.panel?.hidePopover?.();
    }
    this.refresh();
    if (v && this.isConnected) this.openPanel();
    this.emit("visible-change", v);
  }
  private place = () => {
    const panel = this.panel;
    if (!panel || !this.dropdownOpen) return;
    const origin = this.contextPoint ?? (this.has("virtual-triggering") ? this.virtualRef : null)?.getBoundingClientRect()
      ?? this.shadowRoot?.querySelector(".trigger")?.getBoundingClientRect() ?? this.getBoundingClientRect();
    panel.style.setProperty("--anchor-width", origin.width + "px");
    placePanel(panel, origin, this.str("placement", "bottom-end"), 7);
  };
  private openPanel() {
    const panel = this.panel;
    if (!panel?.isConnected) return;
    panel.showPopover?.();
    this.place();
    this.popperObserver?.disconnect();
    this.popperObserver = new ResizeObserver(this.place);
    this.popperObserver.observe(panel);
    this.popperObserver.observe(this);
  }
  private schedule(v: boolean) {
    window.clearTimeout(this.closeTimer);
    if (v && this.dropdownBlocked) return;
    const ms = this.num(v ? "show-timeout" : "hide-timeout", v ? 100 : 150);
    if (ms > 0) this.closeTimer = window.setTimeout(() => this.toggle(v), ms);
    else this.toggle(v);
  }
  private trigger(type: string) {
    const mode = this.read("trigger", "click");
    return Array.isArray(mode) ? mode.includes(type) : mode === type;
  }
  private contextMenu = (event: Event) => {
    if (!this.trigger("contextmenu") || this.dropdownBlocked) return;
    event.preventDefault();
    const e = event as MouseEvent;
    this.contextPoint = new DOMRect(e.clientX, e.clientY, 0, 0);
    this.handleOpen();
    this.place();
  };
  private bindVirtual() {
    this.releaseVirtual?.abort();
    const target = this.virtualRef;
    if (!this.has("virtual-triggering") || !target) return;
    this.releaseVirtual = new AbortController();
    const { signal } = this.releaseVirtual;
    target.addEventListener("click", () => { if (this.trigger("click")) this.toggle(!this.dropdownOpen); }, { signal });
    target.addEventListener("mouseenter", () => { if (this.trigger("hover")) this.schedule(true); }, { signal });
    target.addEventListener("mouseleave", () => { if (this.trigger("hover")) this.schedule(false); }, { signal });
    target.addEventListener("contextmenu", this.contextMenu, { signal });
    target.addEventListener("focusin", this.focusTrigger, { signal });
    target.addEventListener("focusout", this.blurTrigger, { signal });
    target.addEventListener("keydown", e => this.dropdownKeys(e as KeyboardEvent), { signal });
  }
  private focusTrigger = () => {
    if (this.trigger("focus")) this.handleOpen();
  };
  private blurTrigger = () => {
    if (!this.trigger("focus")) return;
    queueMicrotask(() => {
      if (this.isConnected && !this.matches(":focus-within") && !this.virtualRef?.matches(":focus-within")) this.handleClose();
    });
  };
  private dropdownKeys = (event: KeyboardEvent) => {
    if (this.dropdownBlocked) return;
    // 分离按钮的 Enter 和空格由主按钮自身处理，避免误开菜单。
    if (event.target === this.shadowRoot?.querySelector(".action") && ["Enter", " "].includes(event.key)) return;
    if (event.key === "Escape" || event.key === "Tab") {
      this.handleClose();
      if (event.key === "Escape") this.shadowRoot?.querySelector<HTMLElement>(".trigger")?.focus();
      return;
    }
    const keys = this.read("trigger-keys", ["Enter", "Space", "ArrowDown", "ArrowUp"]);
    if (!this.dropdownOpen && !keys.includes(event.code) && !keys.includes(event.key)) return;
    if (this.dropdownOpen && !["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    this.handleOpen();
    const items = Array.from(this.panel?.querySelectorAll<HTMLButtonElement>("button:enabled") ?? []);
    const active = items.findIndex(el => el === this.shadowRoot?.activeElement);
    if (active >= 0 && this.str("loop") === "false" &&
      ((event.key === "ArrowUp" && !active) || (event.key === "ArrowDown" && active === items.length - 1))) return;
    const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 :
      event.key === "ArrowUp" ? active < 1 ? items.length - 1 : active - 1 : (active + 1) % items.length;
    items[next]?.focus();
  }
  private entries(): Row[] {
    if (this.options.length) return this.items;
    const tags = "csdn-menu-item,csdn-sub-menu,csdn-menu-item-group,csdn-anchor-link,csdn-step,csdn-dropdown-item,csdn-breadcrumb-item";
    const visit = (parent: Element): Row[] => Array.from(parent.children).filter(el => el.matches(tags)).map((el, i) => {
      const nested = visit(el);
      const slot = (name: string) => el.querySelector(':scope > [slot="' + name + '"]')?.textContent;
      const label = Array.from(el.childNodes).filter(n => !(n instanceof Element && n.matches(tags + ",[slot]")))
        .map(node => node.textContent).join("").trim();
      return {
        el, label: el.getAttribute("title") ?? el.getAttribute("label") ?? slot("title") ?? label,
        description: el.getAttribute("description") ?? slot("description"),
        icon: el.getAttribute("icon"), status: el.getAttribute("status"),
        expandOpenIcon: el.getAttribute("expand-open-icon"), expandCloseIcon: el.getAttribute("expand-close-icon"),
        collapseOpenIcon: el.getAttribute("collapse-open-icon"), collapseCloseIcon: el.getAttribute("collapse-close-icon"),
        value: el.getAttribute("index") ?? el.getAttribute("command") ?? i,
        href: el.getAttribute("href") ?? el.getAttribute("to"), replace: el.hasAttribute("replace"),
        divided: el.hasAttribute("divided"), disabled: el.hasAttribute("disabled") && el.getAttribute("disabled") !== "false",
        group: el.localName === "csdn-menu-item-group", children: nested,
      };
    });
    return visit(this);
  }
  private setSubmenu(el: HTMLDetailsElement, open: boolean) {
    if (open && el.hasAttribute("data-disabled")) return;
    if (open && (this.has("unique-opened") || this.horizontal))
      for (const other of el.parentElement?.querySelectorAll(":scope > details") ?? [])
        if (other !== el) other.removeAttribute("open");
    el.open = open;
  }
  private applyOpeneds() {
    for (const key of this.read("default-openeds", [])) this.open(key);
  }
  private revealActive() {
    if (this.horizontal || this.collapsed) return;
    const item = this.shadowRoot?.querySelector("button[aria-current]")?.closest("details");
    if (item?.dataset.index != null) this.open(item.dataset.index);
  }
  private closeAll() {
    for (const item of this.shadowRoot?.querySelectorAll<HTMLDetailsElement>("details[open]") ?? []) item.open = false;
  }
  private hover(item: HTMLDetailsElement, enter: boolean) {
    if (!(this.horizontal || this.collapsed) || this.str("menu-trigger", "hover") !== "hover") return;
    window.clearTimeout(this.menuTimers.get(item));
    const delay = this.num(enter ? "show-timeout" : "hide-timeout", enter ? 120 : 220);
    this.menuTimers.set(item, window.setTimeout(() => {
      this.menuTimers.delete(item);
      this.setSubmenu(item, enter);
    }, delay));
  }
  private menuKeys = (e: KeyboardEvent) => {
    const control = e.target as HTMLElement;
    const details = control.closest("details");
    if (e.key === "Escape" && details) {
      details.open = false;
      details.querySelector("summary")?.focus();
      return;
    }
    if (!["ArrowUp", "ArrowDown", "ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
    const nodes = Array.from(this.shadowRoot?.querySelectorAll<HTMLElement>("button:enabled, summary:not([aria-disabled=true])") ?? [])
      .filter(node => !node.closest(".submenu")?.closest("details:not([open])"));
    if (!nodes.length) return;
    e.preventDefault();
    const i = nodes.indexOf(control);
    const next = e.key === "Home" ? 0 : e.key === "End" ? nodes.length - 1 :
      (i + (["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : -1) + nodes.length) % nodes.length;
    nodes[next]?.focus();
  }
  private menuEvent(type: string, path: (string | number)[], route?: unknown) {
    const indexPath = [...path];
    const index = indexPath.at(-1);
    const event = new CustomEvent(type, { detail: index, bubbles: true, composed: true });
    this.dispatchEvent(Object.assign(event, { indexPath, item: { index, indexPath, route } }));
  }
  private async selectMenu(item: Row, indexPath: (string | number)[]) {
    if (this.disabled || item.disabled || (item.el && !item.el.dispatchEvent(new MouseEvent("click", { cancelable: true })))) return;
    const id = ++this.navigationId, key = nodeKey(item), router = this.router;
    if (this.horizontal || this.collapsed) this.closeAll();
    let route = item.el?.route ?? item.el?.getAttribute("route") ?? item.route ?? item.href;
    if (router) {
      route ??= key;
      if (typeof route === "string" && route.trim().startsWith("{")) {
        try { route = JSON.parse(route); } catch { return; }
      }
      const replace = item.replace || route?.replace === true;
      try {
        if (typeof router === "object") {
          const result = await (replace && router.replace ? router.replace(route) : router.push(route));
          if (id !== this.navigationId || !this.isConnected || result === false || result instanceof Error) return;
        } else {
          const address = url(typeof route === "object" ? route?.path : route);
          if (!address) return;
          const target = new URL(address, document.baseURI);
          if (route?.query) {
            for (const [name, value] of Object.entries(route.query)) {
              if (value == null) continue;
              target.searchParams.delete(name);
              for (const v of Array.isArray(value) ? value : [value]) target.searchParams.append(name, String(v));
            }
          }
          if (typeof route?.hash === "string") target.hash = route.hash;
          if (replace) window.location.replace(target.href);
          else window.location.assign(target.href);
        }
      } catch (error) {
        if (id === this.navigationId) this.emit("route-error", { index: key, route, error });
        return;
      }
    }
    this.commit(key);
    this.menuEvent("select", indexPath, route);
  }
  private submenuIcon(item: Row) {
    const closed = this.collapsed ? item.collapseCloseIcon : item.expandCloseIcon;
    const opened = this.collapsed ? item.collapseOpenIcon : item.expandOpenIcon;
    return closed && opened
      ? html`<span class="indicator"><i>${renderIcon(closed)}</i><i>${renderIcon(opened)}</i></span>`
      : renderIcon("arrow-down");
  }
  private renderMenu(items: Row[], ancestors: (string | number)[] = []): ReturnType<typeof html> {
    return html`${items.map(o => {
      const key = nodeKey(o), title = o.label ?? o.title ?? key;
      const disabled = this.disabled || o.disabled;
      const icon = nestedSlot(o, "icon") ?? (o.icon ? renderIcon(o.icon) : nothing);
      const body = html`${icon !== nothing ? html`<span class="item-icon">${icon}</span>` : nothing}
        <span class="item-title">${nestedSlot(o, "title") ?? title}</span>`;
      if (o.group) return html`<div class="group"><small>${title}</small>${this.renderMenu(o.children, ancestors)}</div>`;
      const path = [...ancestors, key];
      if (o.children?.length) return html`<details data-index=${key} ?data-disabled=${disabled}
        @mouseenter=${(e: Event) => this.hover(e.currentTarget as HTMLDetailsElement, true)}
        @mouseleave=${(e: Event) => this.hover(e.currentTarget as HTMLDetailsElement, false)}
        @toggle=${(event: Event) => {
          const item = event.currentTarget as HTMLDetailsElement;
          this.menuEvent(item.open ? "open" : "close", path);
        }}>
        <summary role="menuitem" aria-disabled=${String(!!disabled)} tabindex=${disabled ? -1 : 0} title=${title}
          @click=${(event: Event) => {
            event.preventDefault();
            const item = (event.currentTarget as HTMLElement).parentElement as HTMLDetailsElement;
            this.setSubmenu(item, !item.open);
          }}>${body}${this.submenuIcon(o)}</summary>
        <div class=${"submenu " + this.str("popper-class")} style=${cssText(this.read("popper-style"))} role="menu">
          ${this.renderMenu(o.children, key === "__overflow" ? ancestors : path)}
        </div>
      </details>`;
      return html`<button role="menuitem" title=${title}
        aria-current=${this.value == key ? "page" : nothing}
        class="item ${this.value == key ? "selected" : ""}"
        ?disabled=${disabled}
        @click=${() => this.selectMenu(o, path)}>${body}</button>`;
    })}`;
  }
  private renderLinks(items: Row[]): ReturnType<typeof html> {
    return html`${items.map(o => {
      const href = o.href ?? o.value;
      return html`<div><a href=${url(href) ?? nothing}
        class=${this.value === href ? "selected" : ""}
        aria-current=${this.value === href ? "location" : nothing}
        @click=${(e: MouseEvent) => {
          if (String(href).startsWith("#") && document.getElementById(String(href).slice(1))) {
            e.preventDefault();
            this.scrollTo(href);
          } else this.commit(href);
        }}>${o.label ?? o.title}</a>
        ${o.children?.length ? html`<div class="sub-links">${this.renderLinks(o.children)}</div>` : nothing}</div>`;
    })}`;
  }
  protected view() {
    const items = this.entries();
    switch (this.localName) {
      case "csdn-menu": {
        const groups = this.overflowAt < items.length ? [...items.slice(0, this.overflowAt), {
          value: "__overflow", label: this.t("navigation.more", "更多"), icon: this.str("ellipsis-icon", "more"), children: items.slice(this.overflowAt),
        }] : items;
        return html`<nav class="menu ${this.horizontal ? "horizontal" : "vertical"} ${this.collapsed ? "collapsed" : ""}"
          role="menubar" aria-orientation=${this.horizontal ? "horizontal" : "vertical"}
          style=${cssText({ "--menu-bg": this.str("background-color", "var(--surface)"),
            "--menu-fg": this.str("text-color", "inherit"), "--menu-active": this.str("active-text-color", "var(--accent)"),
            "--gap": this.num("popper-offset", 6) + "px" })}
          @keydown=${this.menuKeys}>${this.renderMenu(groups)}</nav>`;
      }
      case "csdn-steps":
        return html`<ol class=${this.str("direction", "horizontal")}>
          ${items.map((o, i) => {
            const n = this.num("active", +this.value || 0);
            const finish = this.str("finish-status", "finish");
            const phase = o.status ?? (n > i ? finish : n === i && (!i || finish !== "error") ? this.str("process-status", "process") : "wait");
            const status = statusNames.includes(phase) ? phase : "wait";
            const icon = o.icon || (status === "success" ? "check" : status === "error" ? "close" : "");
            return html`<li class=${status} aria-current=${n === i ? "step" : nothing} style="--space:${px(this.str("space", "auto"))}">
              ${stepBody(o, i, icon)}
            </li>`;
          })}
        </ol>`;
      case "csdn-breadcrumb":
        return html`<nav class="row" aria-label=${this.t("navigation.breadcrumb", "面包屑")}>
          ${items.map(
            (o, i) => {
              const slot = "crumb-" + i;
              if (o.el) {
                if (o.el.slot !== slot) o.el.slot = slot;
                if (i === items.length - 1) o.el.setAttribute("aria-current", "page");
                else o.el.removeAttribute("aria-current");
              }
              return html`${i ? html`<span class="muted" aria-hidden="true">${this.str("separator-icon") ? renderIcon(this.str("separator-icon")) : this.str("separator", "/")}</span>` : nothing}<a
                  href=${url(o.href ?? o.to) || nothing}
                  aria-current=${i === items.length - 1 ? "page" : nothing}
                  @click=${(e: Event) => {
                    this.emit("select", o.value);
                    const address = url(o.href ?? o.to);
                    if (address && o.replace) { e.preventDefault(); window.location.replace(address); }
                  }}
                  >${o.el?.childNodes.length ? html`<slot name=${slot}></slot>` : o.label}</a>`;
            },
          )}
        </nav>`;
      case "csdn-dropdown": {
        const split = this.has("split-button"), label = this.str("label", this.t("navigation.actions", "更多操作"));
        const trigger = this.querySelector(":scope > csdn-dropdown-item")
          ? html`<slot name="trigger">${label}</slot>` : html`<slot>${label}</slot>`;
        const attrs = this.buttonProps;
        const action = html`${attrs.loading ? nothing : html`<slot name="icon">${attrs.icon ? renderIcon(attrs.icon) : nothing}</slot>`}${trigger}`;
        const arrow = html`<slot name="arrow">${renderIcon("arrow-down")}</slot>`;
        const type = attrs.type ?? this.str("type");
        const size = attrs.size ?? this.size;
        // 使用按钮组件共享主题、加载图标和禁用行为。展开按钮只负责展开，不提交表单。
        const button = (expand: boolean) => html`<csdn-button
          class=${expand ? "trigger" : "action"}
          type=${type} size=${size} color=${attrs.color ?? nothing}
          ?plain=${attrs.plain} ?round=${attrs.round} ?dashed=${attrs.dashed}
          ?text=${attrs.text} ?link=${attrs.link} ?bg=${attrs.bg} ?dark=${attrs.dark}
          ?disabled=${this.disabled || attrs.disabled || (expand && split && attrs.loading)}
          ?loading=${(!split || !expand) && attrs.loading}
          loading-icon=${attrs.loadingIcon ?? attrs["loading-icon"] ?? nothing}
          aria-label=${expand && split ? this.t("navigation.expand", "展开") : attrs.ariaLabel ?? attrs["aria-label"] ?? nothing}
          native-type=${expand ? "button" : attrs.nativeType ?? attrs["native-type"] ?? "button"}
          @click=${(event: MouseEvent) => {
            if (this.dropdownBlocked) return;
            if (expand && split) event.stopPropagation();
            else if (typeof attrs.onClick === "function") attrs.onClick(event);
            if (expand && this.trigger("click")) this.toggle(!this.dropdownOpen);
          }}
        >${expand ? (split ? arrow : html`${action}${arrow}`) : action}</csdn-button>`;
        if (!this.has("virtual-triggering")) {
          // 可聚焦节点在按钮的 Shadow DOM 中，待挂载完成后更新无障碍状态。
          queueMicrotask(() => {
            const el = this.shadowRoot?.querySelector<HTMLElementTagNameMap["csdn-button"]>("csdn-button.trigger")?.ref;
            if (!el) return;
            el.setAttribute("aria-haspopup", "menu");
            el.setAttribute("aria-expanded", String(this.dropdownOpen));
            el.tabIndex = this.num("tabindex", 0);
          });
        }
        return html`<div class="dropdown ${split ? "split" : ""}"
          @mouseenter=${() => { if (this.trigger("hover")) this.schedule(true); }}
          @mouseleave=${() => { if (this.trigger("hover")) this.schedule(false); }}
          @keydown=${this.dropdownKeys} @focusin=${this.focusTrigger} @focusout=${this.blurTrigger}
          @contextmenu=${this.contextMenu}>
          ${this.has("virtual-triggering") ? nothing : html`${split ? button(false) : nothing}${button(true)}`}
          ${this.dropdownOpen || this.has("persistent") ? html`<div popover="manual" part="panel"
            @click=${(event: Event) => { if (split) event.stopPropagation(); }}
            ?hidden=${!this.dropdownOpen} role=${this.str("role", "menu")}
            class="popup ${this.str("popper-class")} ${this.str("effect", "light")}"
            style=${"max-height:" + px(this.str("max-height", "300px")) + ";" + cssText(this.read("popper-style"))}>
            <slot name="dropdown">${items.map(item => html`<button role=${this.str("role") === "navigation" ? "link" : "menuitem"} class="item ${item.divided ? "divided" : ""}"
              ?disabled=${item.disabled || this.dropdownBlocked} @click=${() => {
                if (this.dropdownBlocked) return;
                const command = item.command ?? item.value;
                this.commit(command);
                this.emit("command", command);
                if (this.str("hide-on-click", "true") !== "false") this.handleClose();
              }}>${nestedSlot(item, "icon") ?? (item.icon ? renderIcon(item.icon) : nothing)}${item.label}</button>`)}</slot>
          </div>` : nothing}
        </div>`;
      }
      case "csdn-page-header":
        return html`<slot name="breadcrumb"></slot><div class="row">
          <button @click=${() => this.emit("back")}>
            <slot name="icon">${["none", "", "false"].includes(this.str("icon", "back")) ? nothing : renderIcon(this.str("icon", "back"))}</slot>
            <slot name="title">${this.str("title") || this.t("navigation.back", "返回")}</slot></button>
          <strong><slot name="content">${this.str("content")}</slot></strong><slot name="extra"></slot>
        </div><slot></slot>`;
      case "csdn-anchor":
        return html`<nav class="links ${this.str("direction", "vertical")} ${this.str("type")} ${this.str("marker") === "false" ? "plain" : ""}">
          ${this.renderLinks(items)}
        </nav>`;
      case "csdn-affix":
        this.style.setProperty("--offset", this.num("offset", 0) + "px");
        this.style.zIndex = this.str("z-index", "100");
        return html`<slot></slot>`;
      case "csdn-backtop":
        return html`${
          this.visible
            ? html`<button
              class="backtop"
              style="right:${this.num("right", 40)}px;bottom:${this.num("bottom", 40)}px"
              aria-label=${this.t("navigation.backtop", "回到顶部")}
              @click=${() => this.scrollTarget?.scrollTo({ top: 0, behavior: "smooth" })}
            >
              <slot>${renderIcon("top")}</slot>
            </button>`
            : nothing
        }`;
      default:
        return html`<slot></slot>`;
    }
  }
}
for (const tag of [
  "affix",
  "anchor",
  "backtop",
  "breadcrumb",
  "dropdown",
  "menu",
  "page-header",
  "steps",
])
  define(
    tag,
    class extends Navigation {},
    "router default-active default-openeds unique-opened hide-on-click trigger mode icon separator-icon separator content offset position target right bottom visibility-height " +
    "collapse collapse-transition ellipsis ellipsis-icon menu-trigger close-on-click-outside popper-class popper-style popper-offset background-color text-color active-text-color " +
    "process-status finish-status align-center simple space button-props max-height split-button effect trigger-keys virtual-triggering virtual-ref " +
    "show-arrow show-timeout hide-timeout role tabindex persistent container bound duration marker select-scroll-top z-index loop teleported append-to",
  );

declare global {
  interface HTMLElementTagNameMap {
    "csdn-affix": Navigation;
    "csdn-anchor": Navigation;
    "csdn-backtop": Navigation;
    "csdn-breadcrumb": Navigation;
    "csdn-dropdown": Navigation;
    "csdn-menu": Navigation;
    "csdn-page-header": Navigation;
    "csdn-steps": Navigation;
  }
}
