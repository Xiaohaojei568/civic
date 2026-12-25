import { iconSvg } from "./glyphs";
export * from "./glyphs";

// 独立入口，同时允许在 Node 构建阶段导出 SVG。
export class CvIcon extends (globalThis.HTMLElement ?? (class {} as typeof HTMLElement)) {
  static observedAttributes = [
    "name",
    "size",
    "color",
    "variant",
    "accent",
    "stroke-width",
    "label",
    "spin",
  ];
  get name() {
    return this.getAttribute("name") ?? "";
  }
  set name(name: string) {
    this.setAttribute("name", name);
  }
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = `<style>
  :host{display:inline-flex;line-height:1;vertical-align:-.14em;flex-shrink:0}
  :host([hidden]){display:none}
  span{display:inline-flex;width:1em;height:1em}
  svg,::slotted(svg){height:100%;width:100%}
  :host([spin]:not([spin=false])) span{animation:rotate 1s linear infinite}
  @keyframes rotate{to{transform:rotate(1turn)}}
  @media(prefers-reduced-motion:reduce){:host([spin]) span{animation:none!important}}
  </style><span><slot></slot></span>`;
  }
  connectedCallback() {
    this.draw();
  }
  attributeChangedCallback() {
    if (this.isConnected) this.draw();
  }
  private draw() {
    const attr = (key: string) => this.getAttribute(key) ?? undefined;
    const el = this.shadowRoot!.querySelector("span")!;
    const size = attr("size") || "1em";
    el.style.fontSize = /^\d+(\.\d+)?$/.test(size) ? size + "px" : size;
    el.style.color = attr("color") || "inherit";
    el.querySelector("slot")!.innerHTML = iconSvg(this.name, {
      size: "1em",
      label: attr("label"),
      accent: attr("accent"),
      strokeWidth: Number(attr("stroke-width")),
      variant: attr("variant") === "duotone" ? "duotone" : "line",
    });
  }
}
if (globalThis.customElements && !customElements.get("cv-icon"))
  customElements.define("cv-icon", CvIcon);
declare global {
  interface HTMLElementTagNameMap {
    "cv-icon": CvIcon;
  }
}
