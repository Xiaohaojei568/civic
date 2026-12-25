import { html as staticHtml, literal } from "lit-html/static.js";
import { CvElement, define, html, nothing, clamp } from "../../utils/CvElement";
import { renderIcon } from "../../icons/lit";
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
class Basic extends CvElement {
  private get elementTag() {
    const name = this.str("tag");
    return Object.hasOwn(elements, name)
      ? elements[name as keyof typeof elements]
      : this.localName === "cv-text"
        ? elements.span
        : elements.div;
  }
  get isTruncated() {
    const node = this.shadowRoot?.querySelector(".text");
    return !!node && (node.scrollHeight > node.clientHeight || node.scrollWidth > node.clientWidth);
  }
  private styleText(name: string) {
    const value = this.read(name);
    if (!value || typeof value !== "object") return value || "";
    return Object.entries(value)
      .map(([key, v]) => key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()) + ":" + v)
      .join(";");
  }
  private lastX = 0;
  private lastY = 0;
  private resize?: ResizeObserver;
  get wrapRef() {
    return this.shadowRoot?.querySelector<HTMLElement>(".scroll");
  }
  update() {
    const box = this.wrapRef;
    if (!box) return;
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
    const el = this.wrapRef;
    if (!this.isConnected || !el) return;
    if (!this.has("noresize")) {
      this.resize ??= new ResizeObserver(() => this.update());
      this.resize.observe(el);
      if (el.firstElementChild) this.resize.observe(el.firstElementChild);
    }
    this.update();
  }
  protected styles = this.css(styles);
  private observer?: MutationObserver;
  connectedCallback() {
    super.connectedCallback();
    const tag = this.localName;
    if (tag === "cv-container")
      this.toggleAttribute(
        "vertical",
        !!this.querySelector(":scope > cv-header,:scope > cv-footer"),
      );
    if (tag === "cv-config-provider" || tag === "cv-row" || tag === "cv-container") {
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
    this.observer?.disconnect();
    super.disconnectedCallback();
  }
  protected changed() {
    if (this.isConnected) this.configure();
  }
  private configure() {
    if (this.localName === "cv-container")
      this.toggleAttribute(
        "vertical",
        !!this.querySelector(":scope > cv-header,:scope > cv-footer"),
      );
    if (this.localName === "cv-config-provider") {
      this.style.setProperty("--cv-color-primary", this.str("color"));
      const size = this.str("size");
      this.style.setProperty(
        "--cv-component-size",
        ["small", "large"].includes(size) ? `var(--cv-component-size-${size})` : "",
      );
      this.querySelectorAll("*").forEach((node) => node.dispatchEvent(new Event("cv-config")));
    }
    if (this.localName === "cv-row")
      this.style.setProperty("--cv-gutter", this.num("gutter", 0) / 2 + "px");
  }
  private get length() {
    const v = this.str("size", "8px");
    return Number.isFinite(+v)
      ? v + "px"
      : (({ small: "8px", default: "12px", large: "16px" } as Record<string, string>)[v] ?? v);
  }
  private get box() {
    return this.shadowRoot!.querySelector(".scroll")!;
  }
  setScrollTop(value: number) {
    this.box.scrollTop = value;
  }
  setScrollLeft(value: number) {
    this.box.scrollLeft = value;
  }
  scrollTo(x?: number | ScrollToOptions, y?: number) {
    if (typeof x === "number") this.box.scrollTo(x, y ?? 0);
    else this.box.scrollTo(x);
  }
  protected view() {
    const { disabled } = this;
    switch (this.localName) {
      case "cv-link":
        return html`<a
          aria-disabled=${disabled}
          href=${disabled ? nothing : this.str("href", "#")}
          target=${this.str("target", "_self")}
          rel="noopener"
          class=${this.str("underline", "hover")}
          @click=${(e: Event) => {
            if (disabled) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          ><slot name="icon">${renderIcon(this.str("icon"))}</slot><slot></slot
        ></a>`;
      case "cv-text":
        return staticHtml`<${this.elementTag}
          class="text ${this.size}"
          style="color:${this.str(
            "color",
            this.hasAttribute("type") ? "var(--accent)" : "inherit",
          )};-webkit-line-clamp:${this.num("line-clamp", 1)}"
          ><slot></slot
        ></${this.elementTag}>`;
      case "cv-scrollbar":
        queueMicrotask(() => this.trackScroll());
        return staticHtml`<div part="wrap" class="scroll ${this.str("wrap-class")}"
          role=${this.str("role", "region")} aria-label=${this.str("aria-label") || nothing}
          aria-orientation=${this.str("aria-orientation") || nothing} tabindex=${this.str("tabindex", "0")}
          style="height:${lengthOf(this.str("height", "auto"))};max-height:${lengthOf(this.str("max-height", "none"))};${this.styleText("wrap-style")}"
          @scroll=${() => this.handleScroll()}>
          <${this.elementTag} part="view" class=${this.str("view-class")} style=${this.styleText("view-style")}><slot></slot></${this.elementTag}>
        </div>`;
      case "cv-space":
      case "cv-row":
        return staticHtml`<${this.elementTag}
          class="flex"
          style="--fill-ratio:${clamp(this.num("fill-ratio", 100), 0, 100)}%;gap:${this.localName === "cv-row" ? "0" : this.length};flex-direction:${
            this.str("direction") === "vertical" ? "column" : "row"
          };align-items:${this.str(
            "alignment",
            this.str("align", "center"),
          )};justify-content:${this.str("justify", "flex-start")};flex-wrap:${
            this.has("wrap") || this.localName === "cv-row" ? "wrap" : "nowrap"
          }"
        >
          <slot></slot>
        </${this.elementTag}>`;
      case "cv-col":
        for (const key of ["span", "xs", "sm", "md", "lg", "xl"])
          this.style.setProperty(
            "--cv-col-" + key,
            key === "span" || this.has(key)
              ? (clamp(this.num(key, 24), 0, 24) / 24) * 100 + "%"
              : "",
          );
        this.style.marginInlineStart = `${(this.num("offset", 0) / 24) * 100}%`;
        this.style.position = this.has("push") || this.has("pull") ? "relative" : "";
        this.style.insetInlineStart =
          ((this.num("push", 0) - this.num("pull", 0)) / 24) * 100 + "%";
        return staticHtml`<${this.elementTag}><slot></slot></${this.elementTag}>`;
      case "cv-header":
      case "cv-footer":
        this.style.height = this.str("height", "60px");
        break;
      case "cv-aside":
        this.style.width = this.str("width", "300px");
        break;
      case "cv-border":
        return html`<div
          style="border:${this.str("width", "1px")} ${this.str("type", "solid")} ${this.str(
            "color",
            "var(--line)",
          )};border-radius:${this.str("radius", "6px")};padding:16px"
        >
          <slot></slot>
        </div>`;
      case "cv-color":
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
      case "cv-typography":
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
  "config-provider",
]) {
  define(
    tag,
    class extends Basic {},
    "href target underline icon line-clamp truncated max-height gutter alignment align wrap justify span xs sm md lg xl offset push pull tag fill fill-ratio wrap-class wrap-style view-style view-class native noresize mask distance tabindex role aria-label aria-orientation radius weight line-height",
  );
}

declare global {
  interface HTMLElementTagNameMap {
    "cv-container": Basic;
    "cv-aside": Basic;
    "cv-main": Basic;
    "cv-header": Basic;
    "cv-footer": Basic;
    "cv-layout": Basic;
    "cv-row": Basic;
    "cv-col": Basic;
    "cv-link": Basic;
    "cv-text": Basic;
    "cv-space": Basic;
    "cv-scrollbar": Basic;
    "cv-border": Basic;
    "cv-color": Basic;
    "cv-typography": Basic;
    "cv-config-provider": Basic;
  }
}
