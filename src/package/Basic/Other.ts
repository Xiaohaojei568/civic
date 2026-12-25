import { CvElement, define, html } from "../../utils/CvElement";
class Divider extends CvElement {
  protected styles = this.css(
    `:host{display:flex;align-items:center;gap:14px;width:100%;margin:12px 0}:host:before,:host:after{content:"";flex:1;border-top:1px var(--style,solid) var(--line)}:host([content-position=left]):before,:host([content-position=right]):after{flex:.08}:host([direction=vertical]){display:inline-block;width:1px;height:1.2em;vertical-align:middle;background:var(--line);margin:0 6px}:host(:empty){gap:0}`,
  );
  protected view() {
    this.style.setProperty("--style", this.str("border-style", "solid"));
    return html`<slot></slot>`;
  }
}
define("divider", Divider, "border-style content-position");
class Watermark extends CvElement {
  protected styles = this.css(
    `:host{position:relative;display:block;overflow:hidden;width:100%}.mark{position:absolute;inset:-50%;display:grid;justify-items:center;align-items:center;pointer-events:none;z-index:2;user-select:none}.mark span{white-space:pre-line;text-align:center;opacity:.18}`,
  );
  private observer = new ResizeObserver(() => this.refresh());
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this);
  }
  disconnectedCallback() {
    this.observer.disconnect();
    super.disconnectedCallback();
  }
  protected view() {
    const font = this.read("font", {}),
      offset = this.read("offset", [0, 0]),
      content = this.read("content", "Civic UI");
    const gap = this.read("gap", [80, 50]),
      x = Math.max(40, this.num("width", 105) + Number(gap[0])),
      y = Math.max(30, this.num("height", 35) + Number(gap[1]));
    const total = Math.min(
      1000,
      Math.ceil((this.clientWidth * 2) / x + 1) * Math.ceil((this.clientHeight * 2) / y + 1),
    );
    return html`<slot></slot>
      <div
        class="mark"
        style="z-index:${this.num("z-index", 2)};translate:${Number(offset[0]) || 0}px ${Number(offset[1]) || 0}px;grid-template-columns:repeat(auto-fill,${x}px);grid-auto-rows:${y}px"
        aria-hidden="true"
      >
        ${Array.from(
          { length: total },
          () =>
            html`<span
              style="font-size:${font.fontSize ?? 14}px;font-family:${font.fontFamily ?? "inherit"};font-style:${font.fontStyle ?? "normal"};font-weight:${font.fontWeight ?? 400};line-height:calc(1em + ${font.fontGap ?? 3}px);text-align:${font.textAlign ?? "center"};transform:rotate(${this.num("rotate", -22)}deg);color:${this.str(
                "color",
                font.color ?? "currentColor",
              )}"
              >${this.str("image") ? html`<img src=${this.str("image")} width=${this.num("width", 105)} height=${this.num("height", 35)} alt="" style="object-fit:contain" />` : (Array.isArray(content) ? content.join("\n") : String(content)).replaceAll("\\n", "\n")}</span
            >`,
        )}
      </div>`;
  }
}
define("watermark", Watermark, "rotate content image gap font offset z-index");

declare global {
  interface HTMLElementTagNameMap {
    "cv-divider": Divider;
    "cv-watermark": Watermark;
  }
}
