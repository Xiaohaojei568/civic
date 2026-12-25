import { render } from "lit-html";
import { styleMap } from "lit-html/directives/style-map.js";
import { renderIcon } from "../../icons/lit";
import { CvElement, html, define, type Row } from "../../utils/CvElement";
import css from "./Panels.css?inline";
class Panels extends CvElement {
  protected styles = this.css(css);
  private observer = new MutationObserver(() => this.refresh());
  private timer?: number;
  private paused = false;
  private get childrenList() {
    return Array.from(this.children).filter(el => !el.matches('[slot="add-icon"],[slot="addIcon"]')) as HTMLElement[];
  }
  get activeIndex() { return this.index; }
  get activeNames(): (string | number)[] {
    return Array.isArray(this.value) ? this.value : this.value === "" || this.value == null ? [] : [this.value];
  }
  setActiveNames(names: string | number | (string | number)[]) {
    const list = Array.isArray(names) ? names : [names];
    this.commit(this.has("accordion") ? (list[0] ?? "") : list);
  }
  isActive(name: string | number) { return this.activeNames.some(n => String(n) === String(name)); }
  beforeLeave?: (next: string, previous: string) => boolean | void | Promise<boolean | void>;
  beforeCollapse?: (name: string) => boolean | void | Promise<boolean | void>;
  private attempt = 0;
  private visited = new WeakSet<HTMLElement>();
  private guard(check: (() => boolean | void | Promise<boolean | void>) | undefined, action: () => void) {
    const token = ++this.attempt;
    try {
      const result = check?.();
      if (result && typeof result !== "boolean") {
        void result.then(allowed => {
          if (allowed !== false && token === this.attempt && this.isConnected) action();
        }, () => {});
      } else if (result !== false) action();
    } catch { return; }
  }
  get currentName() {
    return this.value === "" || this.value == null ?
      this.str("default-value", this.childrenList[0]?.getAttribute("name") ?? "0") : this.value;
  }
  private activate(id: string) {
    this.emit("tab-click", id);
    const current = this.currentName;
    if (id === String(current)) return;
    this.guard(() => this.beforeLeave?.(id, current), () => {
      this.commit(id);
      this.emit("tab-change", id);
      this.scrollToActiveTab();
    });
  }
  private tabKey(event: KeyboardEvent, index: number) {
    const tabs = Array.from(this.tabListRef?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? []);
    const key = event.key;
    if (!["Home","End","ArrowRight","ArrowDown","ArrowLeft","ArrowUp"].includes(key)) return;
    event.preventDefault();
    const delta = ["End","ArrowLeft","ArrowUp"].includes(key) ? -1 : 1;
    let next = key === "Home" ? -1 : key === "End" ? tabs.length : index;
    for (let i=0; i<tabs.length; i++) {
      next = (next + delta + tabs.length) % tabs.length;
      if (!tabs[next].disabled) {
        tabs[next].focus();
        tabs[next].click();
        break;
      }
    }
  }
  get tabNavRef() { return this; }
  get tabListRef() { return this.shadowRoot?.querySelector<HTMLElement>("[role=tablist]"); }
  get tabBarRef() { return { ref: this.shadowRoot?.querySelector<HTMLElement>("[aria-selected=true]"), update: () => this.update() }; }
  scrollToActiveTab() { this.tabBarRef.ref?.scrollIntoView({ block: "nearest", inline: "nearest" }); }
  removeFocus() {
    const active = this.shadowRoot?.activeElement;
    if (active instanceof HTMLElement) active.blur();
  }
  update() {
    this.refresh();
    this.scrollToActiveTab();
  }
  private get index() {
    const i = this.value === "" ? this.num("initial-index", 0) : this.value;
    if (typeof i === "number") return i >= 0 && i < this.children.length ? i : 0;
    return Math.max(
      0,
      this.childrenList.findIndex((c, j) => String(c.getAttribute("name") ?? j) === String(i)),
    );
  }
  protected changed(name: string, val: string | null) {
    if (name === "active-name") this.value = val;
    if (name === "value" && this.has("motion-blur") && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
      this.shadowRoot?.querySelector(".slide")?.animate?.([{ filter: "blur(5px)" }, { filter: "none" }], 260);
    if ((name === "autoplay" || name === "interval") && this.isConnected) this.play();
  }
  private play() {
    clearInterval(this.timer);
    if (this.localName === "cv-carousel" && this.str("autoplay") !== "false")
      this.timer = window.setInterval(
        () => {
          if ((!this.paused || this.str("pause-on-hover") === "false") && !document.hidden) this.next();
        },
        Math.max(300, this.num("interval", 3000)),
      );
  }
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["name", "label", "title", "disabled"],
    });
    this.addEventListener("mouseenter", () => (this.paused = true), { signal: this.signal });
    this.addEventListener("mouseleave", () => (this.paused = false), { signal: this.signal });
    this.play();
  }
  disconnectedCallback() {
    clearInterval(this.timer);
    this.observer.disconnect();
    super.disconnectedCallback();
  }
  setActiveItem(n: number | string) {
    if (typeof n === "string") {
      const index = this.childrenList.findIndex((child) => child.getAttribute("name") === n);
      if (index >= 0) this.commit(index);
      return;
    }
    const count = this.children.length;
    if (!count) return;
    if (this.str("loop") === "false" && (n < 0 || n >= count)) return;
    this.commit(((n % count) + count) % count);
  }
  next() {
    this.setActiveItem(this.index + 1);
  }
  prev() {
    this.setActiveItem(this.index - 1);
  }
  protected view() {
    const nodes = this.childrenList;
    const children = nodes.map((node, i) => {
      node.slot = "item" + i;
      return {
        id: node.getAttribute("name") ?? String(i),
        name: node.getAttribute("label") ?? node.getAttribute("title") ?? String(i + 1),
        disabled: node.hasAttribute("disabled"),
        slot: html`<slot name="item${i}"></slot>`,
      };
    });
    if (this.localName === "cv-carousel") {
      const side = (delta: number) => {
        const i = this.index + delta;
        if (children.length < 2 || this.str("type") !== "card" ||
          (this.str("loop") === "false" && !children[i])) return null;
        const index = (i + children.length) % children.length;
        if (children.length === 2 && (this.index === 0 ? delta < 0 : delta > 0)) return null;
        return html`<div class="side ${delta < 0 ? "back" : "front"}"
          @click=${() => this.setActiveItem(index)}>${children[index]?.slot}</div>`;
      };
      const h = this.str("height", "220px");
      return html`<div class="carousel" style="height:${/^\d+$/.test(h) ? h + "px" : h};--card-scale:${this.num("card-scale", 0.83)}">
        ${side(-1)}<div class="slide">${children[this.index]?.slot}</div>${side(1)}<button
          class="prev"
          aria-label="上一张"
          @click=${() => this.prev()}
        >
          ${renderIcon("arrow-left")}</button
        ><button class="next" aria-label="下一张" @click=${() => this.next()}>
          ${renderIcon("arrow-right")}
        </button>
        <div class="dots">
          ${children.map(
            (item, i) =>
              html`<button
                class=${this.index === i ? "on" : ""}
                aria-label="切换至第 ${i + 1} 张"
                @mouseenter=${() => { if (this.str("trigger", "hover") === "hover") this.setActiveItem(i); }}
                @click=${() => this.setActiveItem(i)}
              >${nodes[i].hasAttribute("label") ? item.name : null}</button>`,
          )}
        </div>
      </div>`;
    }
    if (this.localName === "cv-tabs") {
      const active = Math.max(
        0,
        children.findIndex((c) => c.id === String(this.currentName)),
      );
      if (nodes[active]) this.visited.add(nodes[active]);
      return html`<div role="tablist" class="tabs">
          ${children.map(
            (c, i) =>
              html`<button
                  role="tab"
                  aria-selected=${i === active}
                  ?disabled=${c.disabled}
                  tabindex=${i === active ? this.num("tabindex", 0) : -1}
                  @keydown=${(e: KeyboardEvent) => this.tabKey(e, i)}
                  @click=${() => this.activate(c.id)}
                >
                  ${c.name}</button
                >${
                  this.has("closable") || this.has("editable") || nodes[i].hasAttribute("closable")
                    ? html`<button
                      aria-label="关闭 ${c.name}"
                      @click=${() => {
                        this.emit("edit", { name: c.id, action: "remove" });
                        if (this.emit("tab-remove", c.id)) {
                          nodes[i].remove();
                          if (i === active) this.commit(children[i + 1]?.id ?? children[i - 1]?.id ?? "");
                        }
                      }}
                    >
                      ${renderIcon("close")}
                    </button>`
                    : null
                }`,
          )}
          ${this.has("editable") || this.has("addable") ? html`<button aria-label="添加标签页"
            @click=${() => { this.emit("tab-add", null); this.emit("edit", { action: "add" }); }}>
            <slot name="add-icon"><slot name="addIcon">+</slot></slot></button>` : null}
        </div>
        ${children.map((c, i) => nodes[i].hasAttribute("lazy") && !this.visited.has(nodes[i])
          ? null : html`<div role="tabpanel" ?hidden=${active !== i}>${c.slot}</div>`)}`;
    }
    const ids: string[] = Array.isArray(this.value) ? this.value.map(String) : [String(this.value)];
    return html`<div class="collapse">
      ${children.map((c) => {
        const expanded = ids.includes(c.id);
        return html`<button
            aria-expanded=${expanded}
            ?disabled=${c.disabled}
            @click=${() => {
              const next = this.has("accordion")
                ? expanded
                  ? ""
                  : c.id
                : expanded
                  ? ids.filter((k) => k !== c.id)
                  : [...ids.filter(Boolean), c.id];
              this.guard(() => this.beforeCollapse?.(c.id), () => this.commit(next));
            }}
          >
            ${c.name}<span>${this.str(expanded ? "collapse-icon" : "expand-icon", this.str("icon")) ? renderIcon(this.str(expanded ? "collapse-icon" : "expand-icon", this.str("icon"))) : expanded ? "−" : "+"}</span>
          </button>
          <div ?hidden=${!expanded}>${c.slot}</div>`;
      })}
    </div>`;
  }
}
for (const name of ["carousel", "collapse", "tabs"])
  define(
    name,
    class extends Panels {},
    "icon initial-index trigger indicator-position arrow card-scale pause-on-hover motion-blur default-value addable editable tab-position stretch tabindex expand-icon-position interval autoplay accordion loop active-name expand-icon collapse-icon icon-position show-arrow show-indicators",
  );
class CollapseItem extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).append(document.createElement("slot"));
  }
  get isActive(): boolean {
    const parent = this.closest("cv-collapse");
    return parent?.isActive(this.getAttribute("name") ?? Array.from(parent.children).indexOf(this)) ?? false;
  }
}
define("collapse-item", CollapseItem);

class Infinite extends CvElement {
  protected styles = this.css(css);
  private busy = false;
  protected view() {
    return html`<div
      class="infinite"
      style="height:${this.str("height", "200px")}"
      @scroll=${(e: Event) => {
        const el = e.currentTarget as HTMLElement;
        if (
          !this.disabled &&
          !this.busy &&
          el.scrollHeight - el.scrollTop - el.clientHeight <= this.num("distance", 12)
        ) {
          this.busy = true;
          this.emit("load");
          setTimeout(() => (this.busy = false), this.num("delay", 180));
        }
      }}
    >
      <slot></slot>
    </div>`;
  }
}
define("infinite-scroll", Infinite, "distance delay");
class Tour extends CvElement {
  protected styles = this.css(css);
  private index = 0;
  private portal?: HTMLElement;
  get appendTo(): string | Element { return this.read("append-to"); }
  set appendTo(value: string | Element) { this.write("append-to", value); }
  get mask(): boolean | { color?: string; style?: Row } {
    const config = this.read("mask", true);
    return typeof config === "object" && config ? config : config !== false && config !== "false";
  }
  set mask(value: boolean | { color?: string; style?: Row }) { this.write("mask", value); }
  get contentStyle(): Row { return this.read("content-style", {}); }
  set contentStyle(value: Row) { this.write("content-style", value); }
  private releasePortal() {
    if (!this.portal) return;
    render(null, this.portal.shadowRoot!);
    this.portal.remove();
    this.portal = undefined;
  }
  private layerParent() {
    const parent = this.appendTo;
    if (typeof parent !== "string") return parent;
    try { return parent ? document.querySelector(parent) : null; }
    catch { return null; }
  }
  get current() { return this.index; }
  set current(value: number) {
    this.index = Math.max(0, Math.trunc(Number(value) || 0));
    this.refresh();
  }
  private go(next: number) {
    this.current = next;
    this.emit("update:current", next);
    this.emit("change", next);
  }
  get steps(): Row[] { return this.read("steps", this.data); }
  set steps(list: Row[]) { this.write("steps", list); }
  connectedCallback() {
    super.connectedCallback();
    const refresh = () => { if (this.has("open") || this.value === true) this.refresh(); };
    window.addEventListener("resize", refresh, { signal: this.signal });
    window.addEventListener("scroll", refresh, { capture: true, signal: this.signal, passive: true });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && (this.has("open") || this.value === true) && this.str("close-on-press-escape") !== "false") this.close();
    }, { signal: this.signal });
  }
  protected changed(key: string) {
    if (key === "current") this.index = this.num("current", 0);
  }
  private target?: Element;
  start() {
    this.index = 0;
    this.setAttribute("open", "");
    this.emit("update:modelValue", true);
    this.refresh();
  }
  close() {
    this.removeAttribute("open");
    this.value = false;
    this.emit("update:modelValue", false);
    this.emit("close");
  }
  disconnectedCallback() {
    this.releasePortal();
    this.target = undefined;
    super.disconnectedCallback();
  }
  protected view() {
    const list: Row[] = this.read(
      "steps",
      this.data.length
        ? this.data
        : Array.from(this.children).filter(el => el.localName === "cv-tour-step").map((el) => ({
            title: el.getAttribute("title"),
            target: (el as Row).target ?? el.getAttribute("target"),
            contentStyle: (el as Row).contentStyle,
            nextButtonProps: (el as Row).nextButtonProps,
            prevButtonProps: (el as Row).prevButtonProps,
            showArrow: el.getAttribute("show-arrow") ?? this.str("show-arrow", "true"),
            description: el.getAttribute("description") ?? el.textContent,
            placement: el.getAttribute("placement"), closeIcon: el.getAttribute("close-icon"),
            showClose: el.getAttribute("show-close") !== "false",
          })),
    );
    const step = list[this.index];
    if (!step || (!this.has("open") && this.value !== true)) {
      this.target = undefined;
      this.releasePortal();
      return html``;
    }
    const target = typeof step.target === "function" ? step.target() : step.target;
    const previous = this.target;
    this.target = typeof target === "string" && target ? (document.querySelector(target) ?? undefined) :
      target instanceof Element ? target : undefined;
    if (this.target && previous !== this.target && this.str("scroll-into-view-options") !== "false")
      this.target.scrollIntoView(step.scrollIntoViewOptions ?? this.read("scroll-into-view-options", { block: "nearest" }));
    const rect = this.target?.getBoundingClientRect();
    const placement = step.placement ?? this.str("placement", "bottom");
    const gap = this.read("gap", {});
    const [x, y] = Array.isArray(gap.offset) ? gap.offset : [gap.offset ?? 6, gap.offset ?? 6];
    const width = Math.min(310, innerWidth * 0.94);
    const height = this.portal?.shadowRoot?.querySelector(".tour")?.clientHeight ||
      this.shadowRoot?.querySelector(".tour")?.clientHeight || 180;
    let [side, align] = placement.split("-");
    let left = (innerWidth - width) / 2, top = (innerHeight - height) / 2;
    if (rect) {
      if (side === "bottom" && rect.bottom + y + 10 + height > innerHeight && rect.top > height) side = "top";
      if (side === "top" && rect.top < height + y + 10 && rect.bottom + height < innerHeight) side = "bottom";
      const vertical = side === "top" || side === "bottom";
      left = vertical ? align === "start" ? rect.left : align === "end" ? rect.right - width :
        (rect.left + rect.right - width) / 2 : side === "left" ? rect.left - width - x - 10 : rect.right + x + 10;
      top = !vertical ? align === "start" ? rect.top : align === "end" ? rect.bottom - height :
        (rect.top + rect.bottom - height) / 2 : side === "top" ? rect.top - height - y - 10 : rect.bottom + y + 10;
    }
    left = Math.max(8, Math.min(innerWidth - width - 8, left));
    top = Math.max(8, Math.min(innerHeight - height - 8, top));
    const mask = this.mask;
    const backdrop = typeof mask === "object" ? mask : {};
    const zIndex = this.num("z-index", 2000);
    const color = backdrop.color ?? (this.str("mask-color") || "#0b142571");
    const clickable = this.str("target-area-clickable") !== "false";
    const arrow = rect && String(step.showArrow ?? this.str("show-arrow", "true")) !== "false";
    const section = html`${!mask ? null : html`
      <div class="veil" style=${styleMap({ zIndex, background: color, ...backdrop.style,
        clipPath: rect ? `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,
          ${rect.left-x}px ${rect.top-y}px,${rect.right+x}px ${rect.top-y}px,
          ${rect.right+x}px ${rect.bottom+y}px,${rect.left-x}px ${rect.bottom+y}px,${rect.left-x}px ${rect.top-y}px)` : null,
      })} @click=${() => this.close()}></div>
      ${rect ? html`<div class="tour-target" style=${styleMap({
        zIndex, left: rect.left-x+"px", top: rect.top-y+"px", width: rect.width+x*2+"px", height: rect.height+y*2+"px",
        borderRadius: (gap.radius ?? 2)+"px", pointerEvents: clickable ? "none" : "auto",
      })}></div>` : null}`}
      <section role="dialog" class="tour" data-placement=${side} style=${styleMap({
        left: left+"px", top: top+"px", zIndex: zIndex+1, ...this.contentStyle, ...step.contentStyle })}>
        ${arrow ? html`<i class="tour-arrow" aria-hidden="true"></i>` : null}
        ${step.showClose === false || this.str("show-close") === "false" ? null : html`<button aria-label="关闭引导" class="tour-close" @click=${() => this.close()}>${renderIcon(step.closeIcon ?? this.str("close-icon","close"))}</button>`}
        <slot name="header"><b>${step.title}</b></slot>
        <p>${step.description}</p>
        <div class="row">
          <small><slot name="indicators">${this.index + 1} / ${list.length}</slot></small
          ><button @click=${() => this.close()}>跳过</button
          ><button
            class="btn"
            ?disabled=${this.index === 0 || !!step.prevButtonProps?.disabled}
            @click=${(event: MouseEvent) => {
              step.prevButtonProps?.onClick?.(event);
              if (!event.defaultPrevented) this.go(this.index - 1);
            }}
          >
            ${step.prevButtonProps?.children ?? "上一步"}</button
          ><button
            class="btn primary"
            ?disabled=${!!step.nextButtonProps?.disabled}
            @click=${(event: MouseEvent) => {
              step.nextButtonProps?.onClick?.(event);
              if (event.defaultPrevented) return;
              if (this.index === list.length - 1) {
                this.emit("finish");
                this.close();
              } else {
                this.go(this.index + 1);
              }
            }}
          >
            ${step.nextButtonProps?.children ?? (this.index === list.length - 1 ? "完成" : "下一步")}
          </button>
        </div>
      </section>`;
    const parent = this.layerParent();
    if (!parent || !parent.isConnected || this.contains(parent)) {
      this.releasePortal();
      return section;
    }
    if (!this.portal) {
      this.portal = document.createElement("div");
      this.portal.className = "cv-tour-layer";
      this.portal.attachShadow({ mode: "open" });
    }
    if (parent !== this.portal.parentElement) parent.append(this.portal);
    render(html`<style>${this.styles}</style>${section}`, this.portal.shadowRoot!);
    return html``;
  }
}
define("tour", Tour, "append-to target-area-clickable show-arrow content-style steps current gap placement z-index close-on-press-escape close-icon scroll-into-view-options mask mask-color");

declare global {
  interface HTMLElementTagNameMap {
    "cv-carousel": Panels;
    "cv-collapse": Panels;
    "cv-collapse-item": CollapseItem;
    "cv-tabs": Panels;
    "cv-infinite-scroll": Infinite;
    "cv-tour": Tour;
  }
}
