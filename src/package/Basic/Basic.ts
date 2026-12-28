import { html as staticHtml, literal } from "lit-html/static.js";
import { CsdnElement, define, html, nothing, clamp, type Row } from "../../utils/CsdnElement";
import { renderIcon } from "../../icons/lit";
import { getLocale, setProviderLocale, type Locale } from "../../utils/locale";
import styles from "./Basic.css?inline";

const elements = {
  div: literal`div`,
  span: literal`span`,
  p: literal`p`,
  b: literal`b`,
  strong: literal`strong`,
  i: literal`i`,
  em: literal`em`,
  small: literal`small`,
  sup: literal`sup`,
  sub: literal`sub`,
  s: literal`s`,
  ins: literal`ins`,
  del: literal`del`,
  mark: literal`mark`,
  section: literal`section`,
  article: literal`article`,
  aside: literal`aside`,
  header: literal`header`,
  footer: literal`footer`,
  main: literal`main`,
  ul: literal`ul`,
  ol: literal`ol`,
  li: literal`li`,
  nav: literal`nav`,
};
const lengthOf = (value: string) => (/^\d+(\.\d+)?$/.test(value) ? value + "px" : value);
const alignments: Record<string, string> = { top: "flex-start", middle: "center", bottom: "flex-end" };
const breakpoints = { xs: "(max-width: 767.98px)", sm: "(min-width: 768px)", md: "(min-width: 992px)", lg: "(min-width: 1200px)", xl: "(min-width: 1920px)" };
class Basic extends CsdnElement {
  private get elementTag() {
    const name = this.str("tag");
    return Object.hasOwn(elements, name)
      ? elements[name as keyof typeof elements]
      : this.localName === "csdn-text"
        ? elements.span
        : elements.div;
  }
  get isTruncated() {
    const node = this.shadowRoot?.querySelector(".text");
    return !!node && (node.scrollHeight > node.clientHeight || node.scrollWidth > node.clientWidth);
  }
  private styleText(name: string) {
    const values = this.read(name);
    return [values].flat().map(value => {
      if (!value || typeof value !== "object") return value || "";
      return Object.entries(value)
        .map(([key, v]) => key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()) + ":" + v)
        .join(";");
    }).join(";");
  }
  private lastX = 0;
  private lastY = 0;
  private resize?: ResizeObserver;
  protected externalScroll?: HTMLElement;
  private stopScroll?: () => void;
  get wrapRef() {
    return this.externalScroll ?? this.shadowRoot?.querySelector<HTMLElement>(".scroll");
  }
  update() {
    const box = this.wrapRef;
    if (!box) return;
    for (const vertical of [true, false]) {
      const track = this.shadowRoot!.querySelector<HTMLElement>(vertical ? ".track.y" : ".track.x");
      if (!track) continue;
      const thumb = track.firstElementChild as HTMLElement;
      const visible = vertical ? box.clientHeight : box.clientWidth;
      const total = vertical ? box.scrollHeight : box.scrollWidth;
      const offset = vertical ? box.scrollTop : box.scrollLeft;
      track.hidden = total <= visible || !visible;
      if (track.hidden) continue;
      const length = vertical ? track.clientHeight : track.clientWidth;
      const size = clamp(length * visible / total, Math.max(0, this.num("min-size", 20)), length);
      thumb.style[vertical ? "height" : "width"] = size + "px";
      thumb.style[vertical ? "top" : "left"] = (length - size) * offset / (total - visible) + "px";
    }
    if (this.externalScroll) return;
    const mask = this.str("mask", "false");
    const show = (side: string, condition: boolean) =>
      box.toggleAttribute(
        "data-" + side,
        condition && (mask === "" || mask === "true" || mask === side),
      );
    show("top", box.scrollTop > 0);
    show("bottom", box.scrollTop + box.clientHeight < box.scrollHeight - 1);
    show("left", box.scrollLeft > 0);
    show("right", box.scrollLeft + box.clientWidth < box.scrollWidth - 1);
  }
  private scrollTrack(vertical: boolean) {
    const start = (event: PointerEvent) => {
      const box = this.wrapRef;
      if (!box || event.button > 0) return;
      const track = event.currentTarget as HTMLElement;
      const thumb = track.firstElementChild as HTMLElement;
      const axis = vertical ? "clientY" : "clientX";
      const side = vertical ? "top" : "left";
      const length = vertical ? "clientHeight" : "clientWidth";
      const available = track[length] - thumb[length];
      if (available <= 0) return;
      const extent = (vertical ? box.scrollHeight : box.scrollWidth) - box[length];
      const origin = event.target === thumb ? event[axis] - thumb.getBoundingClientRect()[side] : thumb[length]/2;
      const move = (e: PointerEvent) => {
        const offset = e[axis] - track.getBoundingClientRect()[side] - origin;
        box[vertical ? "scrollTop" : "scrollLeft"] = extent * clamp(offset/available, 0, 1);
        this.update();
      };
      track.setPointerCapture?.(event.pointerId);
      track.onpointermove = move;
      track.onlostpointercapture = () => { track.onpointermove = null; };
      move(event);
    };
    return html`<span class="track ${vertical ? "y" : "x"}" part=${vertical ? "track-y" : "track-x"} aria-hidden="true" hidden
      @pointerdown=${start}><span part="thumb"></span></span>`;
  }
  handleScroll() {
    const el = this.wrapRef;
    if (!el) return;
    const { scrollTop, scrollLeft, clientHeight, clientWidth, scrollHeight, scrollWidth } = el;
    const distance = Math.max(0, this.num("distance", 0)) + 1;
    this.emit("scroll", { scrollTop, scrollLeft });
    if (scrollTop > this.lastY && scrollHeight - clientHeight - scrollTop <= distance)
      this.emit("end-reached", "bottom");
    if (scrollTop < this.lastY && scrollTop <= distance) this.emit("end-reached", "top");
    if (scrollLeft > this.lastX && scrollWidth - clientWidth - scrollLeft <= distance)
      this.emit("end-reached", "right");
    if (scrollLeft < this.lastX && scrollLeft <= distance) this.emit("end-reached", "left");
    this.lastY = scrollTop;
    this.lastX = scrollLeft;
    this.update();
  }
  private trackScroll() {
    this.resize?.disconnect();
    this.stopScroll?.();
    this.stopScroll = undefined;
    const el = this.wrapRef;
    if (!this.isConnected || !el) return;
    this.lastX = el.scrollLeft;
    this.lastY = el.scrollTop;
    const doc = el.ownerDocument;
    const page = el === doc.scrollingElement;
    if (this.externalScroll) {
      // 页面滚动由 document 派发，忽略组件自己冒泡的 scroll 事件。
      const source = page ? doc : el;
      const sync = (event: Event) => {
        if (event.target === source) this.handleScroll();
      };
      source.addEventListener("scroll", sync, { passive: true });
      this.stopScroll = () => source.removeEventListener("scroll", sync);
    }
    if (!this.has("noresize") && typeof ResizeObserver !== "undefined") {
      this.resize ??= new ResizeObserver(() => this.update());
      this.resize.observe(el);
      if (this.externalScroll) {
        this.resize.observe(this);
        if (page) this.resize.observe(doc.body);
        else for (const child of el.children) this.resize.observe(child);
      } else if (el.firstElementChild) this.resize.observe(el.firstElementChild);
    }
    this.update();
  }
  protected styles = this.css(styles);
  private observer?: MutationObserver;
  private syncText = () => {
    const el = this.shadowRoot?.querySelector<HTMLElement>(".text");
    if (!el) return;
    const clipped = this.has("truncated") ? el.offsetWidth > 0 && el.scrollWidth > el.offsetWidth
      : this.has("line-clamp") && el.offsetHeight > 0 && el.scrollHeight > el.offsetHeight;
    if (clipped && !this.title) el.title = this.textContent?.trim() ?? "";
    else el.removeAttribute("title");
  };
  private syncColumn = () => {
    const values: Row = { span: this.num("span", 24), offset: this.num("offset", 0),
      push: this.num("push", 0), pull: this.num("pull", 0) };
    for (const [key, query] of Object.entries(breakpoints)) {
      if (!this.hasAttribute(key) || !window.matchMedia?.(query).matches) continue;
      const config = this.read(key);
      if (config && typeof config === "object") Object.assign(values, config);
      else values.span = config;
    }
    const percent = (value: unknown) => clamp(Number(value) || 0, 0, 24) / 24 * 100;
    const shift = percent(values.push) - percent(values.pull);
    this.style.setProperty("--csdn-col-span", percent(values.span) + "%");
    this.toggleAttribute("data-zero", Number(values.span) === 0);
    this.style.marginInlineStart = percent(values.offset) + "%";
    this.style.position = shift ? "relative" : "";
    this.style.insetInlineStart = shift ? shift + "%" : "";
  };
  connectedCallback() {
    super.connectedCallback();
    const tag = this.localName;
    if (tag === "csdn-col") {
      for (const query of Object.values(breakpoints))
        window.matchMedia?.(query).addEventListener?.("change", this.syncColumn, { signal: this.signal });
    }
    if (tag === "csdn-text") {
      this.observer = new MutationObserver(this.syncText);
      this.observer.observe(this, { childList: true, subtree: true, characterData: true });
      if (typeof ResizeObserver !== "undefined") {
        this.resize = new ResizeObserver(this.syncText);
        this.resize.observe(this);
      }
    }
    if (tag === "csdn-config-provider" || tag === "csdn-row" || tag === "csdn-container" || tag === "csdn-space") {
      this.observer = new MutationObserver(() => {
        this.refresh();
        this.configure();
      });
      this.observer.observe(this, { childList: true });
      this.configure();
    }
  }
  disconnectedCallback() {
    this.resize?.disconnect();
    this.stopScroll?.();
    this.stopScroll = undefined;
    this.observer?.disconnect();
    super.disconnectedCallback();
  }
  protected changed(key: string) {
    if (this.isConnected) this.configure(key);
  }
  private configure(key?: string) {
    if (this.localName === "csdn-container")
      this.toggleAttribute(
        "vertical",
        this.str("direction") === "vertical" || (this.str("direction") !== "horizontal" &&
          !!this.querySelector(":scope > csdn-header,:scope > csdn-footer")),
      );
    if (this.localName === "csdn-config-provider") {
      if (!key || key === "locale") setProviderLocale(this, this.read("locale", undefined));
      this.style.setProperty("--csdn-color-primary", this.str("color"));
      const size = this.str("size");
      this.style.setProperty(
        "--csdn-component-size",
        ["small", "large"].includes(size) ? `var(--csdn-component-size-${size})` : "",
      );
      const z = this.getAttribute("z-index");
      this.style.setProperty("--csdn-z-index", z !== null && Number.isFinite(+z) ? z : "");
      this.querySelectorAll("*").forEach((node) => {
        if (node.localName.startsWith("csdn-")) node.dispatchEvent(new CustomEvent("csdn-config", { detail: key }));
      });
    }
    if (this.localName === "csdn-row")
      this.style.setProperty("--csdn-gutter", this.num("gutter", 0) / 2 + "px");
  }
  private get length() {
    const size = this.read("size");
    if (Array.isArray(size)) return lengthOf(String(size[1] ?? 0)) + " " + lengthOf(String(size[0] ?? 0));
    const v = this.str("size", "8px");
    const gap = Number.isFinite(+v)
      ? v + "px"
      : (({ small: "8px", default: "12px", large: "16px" } as Record<string, string>)[v] ?? v);
    return this.str("direction") === "vertical" ? gap + " 0px" :
      this.has("wrap") || this.has("fill") ? gap : "0px " + gap;
  }
  private spaceItems() {
    const spacer = this.str("spacer");
    const prefix = this.str("prefix-cls", "csdn-space");
    const hasSpacer = !!spacer || this.hasScope("spacer");
    if (!hasSpacer && !this.hasAttribute("prefix-cls")) {
      for (const child of this.children) if (child.slot.startsWith("csdn-space-")) child.removeAttribute("slot");
      return html`<slot></slot>`;
    }
    return Array.from(this.children, (child, index) => {
      const name = "csdn-space-" + index;
      child.slot = name;
      return html`${index && hasSpacer ? html`<span class="${prefix}__spacer" aria-hidden="true">${this.scopedSlot("spacer", { index: index - 1 }, spacer)}</span>` : nothing}
        <slot name=${name} class="${prefix}__item"></slot>`;
    });
  }
  setScrollTop(value: number) {
    const box = this.wrapRef;
    if (box) box.scrollTop = value;
    this.update();
  }
  setScrollLeft(value: number) {
    const box = this.wrapRef;
    if (box) box.scrollLeft = value;
    this.update();
  }
  scrollTo(x?: number | ScrollToOptions, y?: number) {
    const box = this.wrapRef;
    if (!box) return;
    const options = typeof x === "number" ? { left: x, top: y ?? 0 } : x;
    if (box.scrollTo) box.scrollTo(options);
    else {
      box.scrollLeft = options?.left ?? box.scrollLeft;
      box.scrollTop = options?.top ?? box.scrollTop;
    }
    this.update();
  }
  protected view() {
    const { disabled } = this;
    switch (this.localName) {
      case "csdn-link": {
        const href = !disabled && this.str("href");
        const underline = this.str("underline", "hover");
        return html`<a
          aria-disabled=${disabled}
          href=${href || nothing}
          target=${href ? this.str("target", "_self") : nothing}
          rel="noopener"
          data-tone=${this.str("type")}
          class=${underline === "false" ? "never" : !underline || underline === "true" ? "hover" : underline}
          @click=${(e: Event) => {
            if (disabled) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          ><slot name="icon">${renderIcon(this.str("icon"))}</slot><slot></slot
        ></a>`;
      }
      case "csdn-text":
        queueMicrotask(this.syncText);
        return staticHtml`<${this.elementTag}
          class="text ${this.size}"
          style="color:${this.str(
            "color",
            this.hasAttribute("type") ? "var(--accent)" : "inherit",
          )};-webkit-line-clamp:${this.num("line-clamp", 1)}"
          ><slot></slot
        ></${this.elementTag}>`;
      case "csdn-scrollbar": {
        queueMicrotask(() => this.trackScroll());
        const tracks = this.has("native") ? nothing : [this.scrollTrack(false), this.scrollTrack(true)];
        if (this.externalScroll) return html`${tracks}`;
        return staticHtml`<div part="wrap" class="scroll ${this.str("wrap-class")}"
          tabindex=${this.str("tabindex", "0")}
          style="height:${lengthOf(this.str("height", "auto"))};max-height:${lengthOf(this.str("max-height", "none"))};${this.styleText("wrap-style")}"
          @scroll=${() => this.handleScroll()}>
          <${this.elementTag} part="view" id=${this.id || nothing}
            role=${this.str("role", "region")} aria-label=${this.str("aria-label") || nothing}
            aria-orientation=${this.str("aria-orientation") || nothing} class=${this.str("view-class")} style=${this.styleText("view-style")}><slot></slot></${this.elementTag}>
        </div>${tracks}`;
      }
      case "csdn-space":
      case "csdn-row": {
        const align = this.str("alignment", this.str("align", "center"));
        return staticHtml`<${this.elementTag}
          class="flex"
          style="--fill-ratio:${clamp(this.num("fill-ratio", 100), 0, 100)}%;gap:${this.localName === "csdn-row" ? "0" : this.length};flex-direction:${
            this.str("direction") === "vertical" ? "column" : "row"
          };align-items:${alignments[align] ?? align};justify-content:${this.str("justify", "flex-start")};flex-wrap:${
            this.has("wrap") || this.has("fill") || this.localName === "csdn-row" ? "wrap" : "nowrap"
          }"
        >
          ${this.localName === "csdn-space" ? this.spaceItems() : html`<slot></slot>`}
        </${this.elementTag}>`;
      }
      case "csdn-col":
        this.syncColumn();
        return staticHtml`<${this.elementTag}><slot></slot></${this.elementTag}>`;
      case "csdn-header":
      case "csdn-footer":
        this.style.height = this.str("height", "60px");
        break;
      case "csdn-aside":
        this.style.width = this.str("width", "300px");
        break;
      case "csdn-border":
        return html`<div
          style="border:${this.str("width", "1px")} ${this.str("type", "solid")} ${this.str(
            "color",
            "var(--line)",
          )};border-radius:${this.str("radius", "6px")};padding:16px"
        >
          <slot></slot>
        </div>`;
      case "csdn-color":
        return html`<button
          class="swatch"
          style="background:${this.str("color", "var(--accent)")}"
          @click=${() =>
            this.emit(
              "select",
              getComputedStyle(this.shadowRoot!.querySelector("button")!).backgroundColor,
            )}
        >
          <slot>${this.str("color")}</slot>
        </button>`;
      case "csdn-typography":
        return html`<div
          style="font-size:${this.num("size", 16)}px;font-weight:${this.str(
            "weight",
            "400",
          )};line-height:${this.str("line-height", "1.6")}"
        >
          <slot></slot>
        </div>`;
    }
    return html`<slot></slot>`;
  }
}
class Scrollbar extends Basic {
  get scrollTarget() { return this.externalScroll; }
  set scrollTarget(target: HTMLElement | undefined | null) {
    if (target != null && !(target instanceof HTMLElement)) return;
    if (this.externalScroll === (target ?? undefined)) return;
    this.externalScroll = target ?? undefined;
    this.refresh();
  }
}
class ConfigProvider extends Basic {
  get locale(): Locale { return getLocale(this); }
  set locale(value: Locale | undefined) { this.write("locale", value); }
  private group(key: string): Row {
    const parent = this.settings as Row | null;
    const value = this.read(key);
    return { ...parent?.[key], ...(value && typeof value === "object" ? value : {}) };
  }
  get button(): Row { return this.group("button"); }
  set button(value: Row) { this.write("button", value); }
  get link(): Row { return this.group("link"); }
  set link(value: Row) { this.write("link", value); }
  get card(): Row { return this.group("card"); }
  set card(value: Row) { this.write("card", value); }
  get dialog(): Row { return this.group("dialog"); }
  set dialog(value: Row) { this.write("dialog", value); }
  get table(): Row { return this.group("table"); }
  set table(value: Row) { this.write("table", value); }
  get message(): Row { return this.group("message"); }
  set message(value: Row) { this.write("message", value); }
  get emptyValues(): unknown[] | undefined {
    const values = this.read("empty-values", undefined);
    return Array.isArray(values) ? values : this.settings?.emptyValues;
  }
  set emptyValues(value: unknown[] | undefined) { this.write("empty-values", value); }
  get valueOnClear(): unknown {
    const value = this.read("value-on-clear", undefined);
    return value === undefined ? this.settings?.valueOnClear : value;
  }
  set valueOnClear(value: unknown) { this.write("value-on-clear", value); }
  get zIndex(): number | undefined {
    const value = this.getAttribute("z-index");
    return value != null && Number.isFinite(+value) ? Number(value) : this.settings?.zIndex;
  }
  set zIndex(value: number | undefined) {
    if (value == null) this.removeAttribute("z-index");
    else this.setAttribute("z-index", String(value));
  }
}
define("config-provider", ConfigProvider, "locale z-index empty-values value-on-clear button link card dialog table message");

for (const tag of [
  "container",
  "aside",
  "main",
  "header",
  "footer",
  "layout",
  "row",
  "col",
  "link",
  "text",
  "space",
  "scrollbar",
  "border",
  "color",
  "typography",
]) {
  define(
    tag,
    tag === "scrollbar" ? Scrollbar : class extends Basic {},
    "href target underline icon line-clamp truncated max-height gutter alignment align wrap justify span xs sm md lg xl offset push pull tag fill fill-ratio prefix-cls spacer id always min-size wrap-class wrap-style view-style view-class native noresize mask distance tabindex role aria-label aria-orientation radius weight line-height",
  );
}

declare global {
  interface HTMLElementTagNameMap {
    "csdn-container": Basic;
    "csdn-aside": Basic;
    "csdn-main": Basic;
    "csdn-header": Basic;
    "csdn-footer": Basic;
    "csdn-layout": Basic;
    "csdn-row": Basic;
    "csdn-col": Basic;
    "csdn-link": Basic;
    "csdn-text": Basic;
    "csdn-space": Basic;
    "csdn-scrollbar": Scrollbar;
    "csdn-border": Basic;
    "csdn-color": Basic;
    "csdn-typography": Basic;
    "csdn-config-provider": ConfigProvider;
  }
}
