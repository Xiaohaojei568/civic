import { CsdnElement, define, html } from "../../utils/CsdnElement";
import { keyed } from "lit-html/directives/keyed.js";
import { styleMap } from "lit-html/directives/style-map.js";
class Divider extends CsdnElement {
  protected styles = this.css(
    `:host{display:flex;align-items:center;gap:14px;width:100%;margin:12px 0}:host:before,:host:after{content:"";flex:1;border-top:1px var(--style,solid) var(--line)}:host([content-position=left]):before,:host([content-position=right]):after{flex:.08}:host([direction=vertical]){display:inline-block;width:1px;height:1.2em;vertical-align:middle;background:var(--line);margin:0 6px}:host(:empty){gap:0}`,
  );
  protected view() {
    this.style.setProperty("--style", this.str("border-style", "solid"));
    return this.str("direction") === "vertical" ? html`` : html`<slot></slot>`;
  }
}
define("divider", Divider, "border-style content-position");
class Watermark extends CsdnElement {
  protected styles = this.css(
    `:host{position:relative;display:block;width:100%}.mark{position:absolute;inset:0;display:grid;overflow:hidden;pointer-events:none;user-select:none;align-content:start}.mark span{white-space:pre;transform-origin:center;line-height:normal}.mark img{display:block;width:100%;height:100%;object-fit:contain}`,
  );
  private observer = new ResizeObserver(() => this.refresh());
  private revisionKey = 0;
  private guard = new MutationObserver(() => {
    // 重新创建被外部移除或改写的展示层，保留默认插槽中的业务节点。
    this.revisionKey++;
    this.refresh();
  });
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this);
  }
  disconnectedCallback() {
    this.guard.disconnect();
    this.observer.disconnect();
    super.disconnectedCallback();
  }
  protected view() {
    this.guard.disconnect();
    queueMicrotask(() => {
      if (this.isConnected && this.shadowRoot) this.guard.observe(this.shadowRoot,
        { childList: true, attributes: true, characterData: true, subtree: true });
    });
    const font = this.read("font", {}), image = this.str("image");
    const content = this.read("content", "CSDN UI");
    const text = (Array.isArray(content) ? content.join("\n") : String(content)).replaceAll("\\n", "\n");
    const gap = this.read("gap", [100, 100]), offset = this.read("offset", []);
    const gx = Math.max(0, Number(gap[0]) || 0), gy = Math.max(0, Number(gap[1]) || 0);
    const size = font.fontSize ?? 16;
    const fontSize = Number.isFinite(+size) ? size + "px" : size;
    const lines = text.split("\n");
    const pixels = parseFloat(fontSize) || 16, lineGap = Number(font.fontGap ?? 3);
    const textWidth = lines.reduce((width, line) => Math.max(width, Array.from(line)
      .reduce((n, char) => n + (char.charCodeAt(0) < 128 ? .6 : 1), 0) * pixels), 0);
    const width = Math.max(1, this.num("width", image ? 120 : Math.ceil(textWidth)));
    const height = Math.max(1, this.num("height", image ? 64 : lines.length * (pixels + lineGap)));
    const cols = Math.ceil(this.clientWidth / (width + gx)) + 1;
    const rows = Math.ceil(this.clientHeight / (height + gy)) + 1;
    const layout = {
      zIndex: this.num("z-index", 9), gridTemplateColumns: `repeat(${cols}, ${width}px)`,
      gridAutoRows: height + "px", gap: gy + "px " + gx + "px",
    };
    const mark = {
      transform: `translate(${offset[0] ?? gx / 2}px, ${offset[1] ?? gy / 2}px) rotate(${this.num("rotate", -22)}deg)`,
      fontSize, fontFamily: font.fontFamily, fontStyle: font.fontStyle, fontWeight: font.fontWeight,
      lineHeight: `calc(1em + ${lineGap}px)`, textAlign: font.textAlign ?? "center",
      color: this.str("color", font.color ?? "color-mix(in srgb, currentColor 15%, transparent)"),
    };
    return html`<slot></slot>${keyed(this.revisionKey, html`
      <div class="mark" style=${styleMap(layout)} aria-hidden="true">
        ${Array.from({ length: Math.min(1000, cols * rows) }, () =>
          html`<span style=${styleMap(mark)}>${image ? html`<img src=${image} alt="" />` : text}</span>`)}
      </div>`)}`;
  }
}
define("watermark", Watermark, "rotate content image gap font offset z-index");

declare global {
  interface HTMLElementTagNameMap {
    "csdn-divider": Divider;
    "csdn-watermark": Watermark;
  }
}
