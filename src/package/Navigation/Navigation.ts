import { render } from "lit-html";
import { renderIcon } from "../../icons/lit";
import { CvElement, define, html, nothing, type Row } from "../../utils/CvElement";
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
    const name = "cv-step-" + index;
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

class Navigation extends CvElement {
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
  get container(): string | Element { return this.read("container"); }
  set container(value: string | Element | undefined) { this.write("container", value ?? ""); }
  get target(): string | Element { return this.read("target"); }
  set target(value: string | Element | undefined) { this.write("target", value ?? ""); }
  get virtualRef(): Element | null { return findElement(this.read("virtual-ref")); }
  set virtualRef(value: Element | string | null) { this.write("virtual-ref", value); }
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
    return this.scrollTarget instanceof Element ? this.scrollTarget.scrollTop : window.scrollY;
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
    let found = "", nearest = -Infinity;
    const visit = (items: Row[]) => {
      for (const item of items) {
        const href = String(item.href ?? item.value);
        const el = href.startsWith("#") && document.getElementById(href.slice(1));
        if (el && el.getClientRects().length) {
          const top = this.anchorTop(el);
          if (top <= this.scrollPosition + this.num("bound", 15) && top > nearest) {
            found = href;
            nearest = top;
          }
        }
        if (item.children) visit(item.children);
      }
    };
    visit(this.entries());
    if ((found || this.has("select-scroll-top")) && this.value !== found) this.commit(found);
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
  }
  private fixed = false;
  private shift = 0;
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
    const translate = bottom ? Math.max(0, (limit?.top ?? -Infinity) - bounds.top + this.shift)
      : Math.min(0, (limit?.bottom ?? Infinity) - bounds.bottom + this.shift);
    this.shift = translate;
    this.style.transform = translate ? "translateY(" + translate + "px)" : "";
    const fixed = bottom ? bounds.bottom >= edge : bounds.top <= edge;
    if (this.fixed !== fixed) {
      this.fixed = fixed;
      this.emit("change", fixed);
    }
    this.emit("scroll", { scrollTop: this.scrollTarget instanceof Element ? this.scrollTarget.scrollTop : window.scrollY, fixed });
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
    if (this.localName === "cv-menu") this.handleResize();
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
    if (this.localName === "cv-dropdown") {
      document.addEventListener("pointerdown", e => {
        const target = this.virtualRef;
        if (!e.composedPath().includes(this) && !(target && e.composedPath().includes(target))) this.handleClose();
      }, { signal: this.signal });
      this.bindVirtual();
      window.addEventListener("resize", this.place, { signal: this.signal });
      document.addEventListener("scroll", this.place, { capture: true, passive: true, signal: this.signal });
      if (this.dropdownOpen) this.openPanel();
    }
    if (this.localName === "cv-anchor") this.bindAnchor();
    if (this.localName === "cv-backtop") this.trackScroll();
    if (this.localName === "cv-affix") {
      this.updateRoot();
      window.addEventListener("resize", this.update, { signal: this.signal });
    }
    if (this.localName === "cv-menu") {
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
    }
  }
  protected changed(key: string) {
    if (key === "default-active") this.value = this.str(key);
    if (!this.isConnected) return;
    if (this.localName === "cv-steps" && key === "active") this.emit("change", this.num("active", 0));
    if (this.localName === "cv-anchor" && key === "container") this.bindAnchor();
    if (this.localName === "cv-menu") {
      if (["options", "mode", "ellipsis"].includes(key)) this.handleResize();
      if (["default-openeds", "options"].includes(key)) this.applyOpeneds();
    }
    if (this.localName === "cv-dropdown") {
      if (key === "disabled" && this.disabled) this.handleClose();
      if (["virtual-ref", "virtual-triggering", "trigger"].includes(key)) this.bindVirtual();
      if (this.dropdownOpen) queueMicrotask(() => this.place());
    }
    if (this.localName === "cv-affix" && ["target", "offset", "position"].includes(key)) this.update();
    if (this.localName !== "cv-backtop") return;
    if (key === "target") this.trackScroll();
    if (key === "visibility-height") this.updateScroll();
  }
  private updateScroll = () => {
    const top = this.scrollTarget instanceof Element ? this.scrollTarget.scrollTop : window.scrollY;
    this.visible = top >= this.num("visibility-height", 200);
    this.refresh();
  };
  private trackScroll() {
    this.scrollTarget?.removeEventListener("scroll", this.updateScroll);
    this.scrollTarget = findElement(this.target) ?? window;
    this.scrollTarget.addEventListener("scroll", this.updateScroll, {
      passive: true,
      signal: this.signal,
    });
    this.updateScroll();
  }
  disconnectedCallback() {
    this.navigationId++;
    this.observer.disconnect();
    this.popperObserver?.disconnect();
    this.menuObserver?.disconnect();
    this.releaseVirtual?.abort();
    this.stopAnchor();
    clearTimeout(this.closeTimer);
    for (const timer of this.menuTimers.values()) clearTimeout(timer);
    this.menuTimers.clear();
    super.disconnectedCallback();
  }
  private toggle(v: boolean) {
    clearTimeout(this.closeTimer);
    if (v === this.dropdownOpen || (v && this.disabled)) return;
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
    clearTimeout(this.closeTimer);
    const ms = this.num(v ? "show-timeout" : "hide-timeout", v ? 100 : 150);
    if (ms > 0) this.closeTimer = window.setTimeout(() => this.toggle(v), ms);
    else this.toggle(v);
  }
  private trigger(type: string) {
    const mode = this.read("trigger", "click");
    return Array.isArray(mode) ? mode.includes(type) : mode === type;
  }
  private contextMenu = (event: Event) => {
    if (!this.trigger("contextmenu") || this.disabled) return;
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
    target.addEventListener("keydown", e => this.dropdownKeys(e as KeyboardEvent), { signal });
  }
  private dropdownKeys = (event: KeyboardEvent) => {
    if (this.disabled) return;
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
    const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 :
      event.key === "ArrowUp" ? active < 1 ? items.length - 1 : active - 1 : (active + 1) % items.length;
    items[next]?.focus();
  }
  private entries(): Row[] {
    if (this.options.length) return this.items;
    const tags = "cv-menu-item,cv-sub-menu,cv-menu-item-group,cv-anchor-link,cv-step,cv-dropdown-item,cv-breadcrumb-item";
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
        group: el.localName === "cv-menu-item-group", children: nested,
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
  private closeAll() {
    for (const item of this.shadowRoot?.querySelectorAll<HTMLDetailsElement>("details[open]") ?? []) item.open = false;
  }
  private hover(item: HTMLDetailsElement, enter: boolean) {
    if (!(this.horizontal || this.collapsed) || this.str("menu-trigger", "hover") !== "hover") return;
    clearTimeout(this.menuTimers.get(item));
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
  private async selectMenu(item: Row) {
    if (this.disabled || item.disabled || (item.el && !item.el.dispatchEvent(new MouseEvent("click", { cancelable: true })))) return;
    const id = ++this.navigationId, key = nodeKey(item), router = this.router;
    if (this.horizontal || this.collapsed) this.closeAll();
    if (router) {
      let route = item.el?.route ?? item.el?.getAttribute("route") ?? item.route ?? item.href ?? key;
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
    this.emit("select", key);
  }
  private submenuIcon(item: Row) {
    const closed = this.collapsed ? item.collapseCloseIcon : item.expandCloseIcon;
    const opened = this.collapsed ? item.collapseOpenIcon : item.expandOpenIcon;
    return closed && opened
      ? html`<span class="indicator"><i>${renderIcon(closed)}</i><i>${renderIcon(opened)}</i></span>`
      : renderIcon("arrow-down");
  }
  private renderMenu(items: Row[], depth = 0): ReturnType<typeof html> {
    return html`${items.map(o => {
      const key = nodeKey(o), title = o.label ?? o.title ?? key;
      const disabled = this.disabled || o.disabled;
      const icon = nestedSlot(o, "icon") ?? (o.icon ? renderIcon(o.icon) : nothing);
      const body = html`${icon !== nothing ? html`<span class="item-icon">${icon}</span>` : nothing}
        <span class="item-title">${nestedSlot(o, "title") ?? title}</span>`;
      if (o.group) return html`<div class="group"><small>${title}</small>${this.renderMenu(o.children, depth + 1)}</div>`;
      if (o.children?.length) return html`<details data-index=${key} ?data-disabled=${disabled}
        @mouseenter=${(e: Event) => this.hover(e.currentTarget as HTMLDetailsElement, true)}
        @mouseleave=${(e: Event) => this.hover(e.currentTarget as HTMLDetailsElement, false)}
        @toggle=${(event: Event) => {
          const item = event.currentTarget as HTMLDetailsElement;
          this.emit(item.open ? "open" : "close", key);
        }}>
        <summary role="menuitem" aria-disabled=${String(!!disabled)} tabindex=${disabled ? -1 : 0} title=${title}
          @click=${(event: Event) => {
            event.preventDefault();
            const item = (event.currentTarget as HTMLElement).parentElement as HTMLDetailsElement;
            this.setSubmenu(item, !item.open);
          }}>${body}${this.submenuIcon(o)}</summary>
        <div class=${"submenu " + this.str("popper-class")} style=${cssText(this.read("popper-style"))} role="menu">
          ${this.renderMenu(o.children, depth + 1)}
        </div>
      </details>`;
      return html`<button role="menuitem" title=${title}
        aria-current=${this.value == key ? "page" : nothing}
        class="item ${this.value == key ? "selected" : ""}"
        ?disabled=${disabled}
        @click=${() => this.selectMenu(o)}>${body}</button>`;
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
      case "cv-menu": {
        const groups = this.overflowAt < items.length ? [...items.slice(0, this.overflowAt), {
          value: "__overflow", label: "更多", icon: this.str("ellipsis-icon", "more"), children: items.slice(this.overflowAt),
        }] : items;
        return html`<nav class="menu ${this.horizontal ? "horizontal" : "vertical"} ${this.collapsed ? "collapsed" : ""}"
          role="menubar" aria-orientation=${this.horizontal ? "horizontal" : "vertical"}
          style=${cssText({ "--menu-bg": this.str("background-color", "var(--surface)"),
            "--menu-fg": this.str("text-color", "inherit"), "--menu-active": this.str("active-text-color", "var(--accent)"),
            "--gap": this.num("popper-offset", 6) + "px" })}
          @keydown=${this.menuKeys}>${this.renderMenu(groups)}</nav>`;
      }
      case "cv-steps":
        return html`<ol class=${this.str("direction", "horizontal")}>
          ${items.map((o, i) => {
            const n = this.num("active", +this.value || 0);
            const phase = o.status ?? (n > i ? this.str("finish-status", "success") : n === i ? this.str("process-status", "process") : "wait");
            const status = statusNames.includes(phase) ? phase : "wait";
            const icon = o.icon || (status === "success" ? "check" : status === "error" ? "close" : "");
            return html`<li class=${status} aria-current=${n === i ? "step" : nothing} style="--space:${px(this.str("space", "auto"))}">
              ${stepBody(o, i, icon)}
            </li>`;
          })}
        </ol>`;
      case "cv-breadcrumb":
        return html`<nav class="row" aria-label="面包屑">
          ${items.map(
            (o, i) =>
              html`${i ? html`<span class="muted">${this.str("separator-icon") ? renderIcon(this.str("separator-icon")) : this.str("separator", "/")}</span>` : nothing}<a
                  href=${url(o.href ?? o.to) || nothing}
                  aria-current=${i === items.length - 1 ? "page" : nothing}
                  @click=${(e: Event) => {
                    this.emit("select", o.value);
                    const address = url(o.href ?? o.to);
                    if (address && o.replace) { e.preventDefault(); window.location.replace(address); }
                  }}
                  >${o.label}</a
                >`,
          )}
        </nav>`;
      case "cv-dropdown": {
        const split = this.has("split-button"), label = this.str("label", "更多操作");
        const trigger = this.querySelector(":scope > cv-dropdown-item")
          ? html`<slot name="trigger">${label}</slot>` : html`<slot>${label}</slot>`;
        const attrs = this.read("button-props", {});
        const action = html`<slot name="icon">${attrs.icon ? renderIcon(attrs.icon) : nothing}</slot>${trigger}`;
        const button = "btn " + (attrs.size ?? this.size) + (this.str("type") || attrs.type ? " primary" : "");
        return html`<div class="dropdown ${split ? "split" : ""}"
          @mouseenter=${() => { if (this.trigger("hover")) this.schedule(true); }}
          @mouseleave=${() => { if (this.trigger("hover")) this.schedule(false); }}
          @keydown=${this.dropdownKeys}
          @contextmenu=${this.contextMenu}>
          ${this.has("virtual-triggering") ? nothing : html`
            ${split ? html`<button class=${button} ?disabled=${this.disabled || attrs.disabled}>${action}</button>` : nothing}
            <button class=${button + " trigger"} aria-haspopup="menu" aria-label=${split ? "展开" : nothing}
              tabindex=${this.num("tabindex", 0)} aria-expanded=${this.dropdownOpen}
              ?disabled=${this.disabled || attrs.disabled}
              @click=${() => { if (this.trigger("click")) this.toggle(!this.dropdownOpen); }}>
              ${split ? nothing : action} <slot name="arrow">${renderIcon("arrow-down")}</slot>
            </button>`}
          ${this.dropdownOpen || this.has("persistent") ? html`<div popover="manual" part="panel"
            ?hidden=${!this.dropdownOpen} role=${this.str("role", "menu")}
            class="popup ${this.str("popper-class")} ${this.str("effect", "light")}"
            style=${"max-height:" + px(this.str("max-height", "300px")) + ";" + cssText(this.read("popper-style"))}>
            <slot name="dropdown">${items.map(item => html`<button role="menuitem" class="item ${item.divided ? "divided" : ""}"
              ?disabled=${item.disabled} @click=${() => {
                const command = item.command ?? item.value;
                this.commit(command);
                this.emit("command", command);
                if (this.str("hide-on-click", "true") !== "false") this.handleClose();
              }}>${nestedSlot(item, "icon") ?? (item.icon ? renderIcon(item.icon) : nothing)}${item.label}</button>`)}</slot>
          </div>` : nothing}
        </div>`;
      }
      case "cv-page-header":
        return html`<slot name="breadcrumb"></slot><div class="row">
          <button @click=${() => this.emit("back")}>
            <slot name="icon">${this.str("icon") === "none" ? nothing : renderIcon(this.str("icon", "back"))}</slot>
            <slot name="title">${this.str("title", "返回")}</slot></button>
          <strong><slot name="content">${this.str("content")}</slot></strong><slot name="extra"></slot>
        </div><slot></slot>`;
      case "cv-anchor":
        return html`<nav class="links ${this.str("direction", "vertical")} ${this.str("type")} ${this.str("marker") === "false" ? "plain" : ""}">
          ${this.renderLinks(items)}
        </nav>`;
      case "cv-affix":
        this.style.setProperty("--offset", this.num("offset", 0) + "px");
        this.style.zIndex = this.str("z-index", "2");
        return html`<slot></slot>`;
      case "cv-backtop":
        return html`${
          this.visible
            ? html`<button
              class="backtop"
              style="right:${this.num("right", 40)}px;bottom:${this.num("bottom", 40)}px"
              aria-label="回到顶部"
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
    "show-arrow show-timeout hide-timeout role tabindex persistent container bound duration marker select-scroll-top z-index",
  );

declare global {
  interface HTMLElementTagNameMap {
    "cv-affix": Navigation;
    "cv-anchor": Navigation;
    "cv-backtop": Navigation;
    "cv-breadcrumb": Navigation;
    "cv-dropdown": Navigation;
    "cv-menu": Navigation;
    "cv-page-header": Navigation;
    "cv-steps": Navigation;
  }
}
