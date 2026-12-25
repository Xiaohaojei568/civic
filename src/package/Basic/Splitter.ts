import { CvElement, define, html, clamp } from "../../utils/CvElement";
class Splitter extends CvElement {
  protected styles = this.css(
    `:host{display:block;width:100%}.panels{display:flex;overflow:hidden}.vertical{flex-direction:column}::slotted(*){flex:1;overflow:auto;min-height:0;min-width:0}.bar{width:8px;background:var(--cv-fill-color);cursor:col-resize;touch-action:none;flex:none}.vertical .bar{width:100%;height:8px;cursor:row-resize}.bar{display:grid;place-items:center;transition:background var(--cv-ease)}.bar:after{content:"";border-radius:4px;width:3px;height:24px;background:var(--muted)}.vertical .bar:after{height:3px;width:24px}.bar:hover{background:var(--soft)}.bar:hover:after{background:var(--accent)}.panels{border-radius:var(--cv-radius-panel);box-shadow:0 0 0 1px var(--line)}`,
  );
  get sizes() {
    return Array.from(
      this.children,
      (el) => (el as HTMLElement)[this.vertical() ? "offsetHeight" : "offsetWidth"],
    );
  }
  set sizes(values: (number | string)[]) {
    Array.from(this.children).forEach((node, i) => {
      const el = node as HTMLElement;
      const value = values[i] ?? el.getAttribute("size");
      el.style.flex =
        i === this.children.length - 1 || value == null
          ? "1"
          : "0 0 " + (typeof value === "number" ? value + "px" : value);
    });
  }
  private vertical() {
    return ["vertical"].includes(this.str("direction", this.str("layout")));
  }
  private resize(index: number, delta: number) {
    if (this.disabled) return;
    const a = this.children[index] as HTMLElement,
      b = this.children[index + 1] as HTMLElement;
    const axis = this.vertical() ? "offsetHeight" : "offsetWidth";
    const x = a[axis],
      total = x + b[axis];
    const amount = clamp(
      x + delta,
      Math.max(0, parseFloat(a.getAttribute("min") || "24")),
      total - parseFloat(b.getAttribute("min") || "24"),
    );
    a.style.flex = `0 0 ${amount}px`;
    b.style.flex = index + 2 === this.children.length ? "1" : `0 0 ${total - amount}px`;
    this.emit("update:modelValue", this.sizes);
    this.emit("resize", { index, sizes: [amount, total - amount] });
  }
  private drag(e: PointerEvent, i: number) {
    if (this.disabled) return;
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    const axis = this.vertical() ? "clientY" : "clientX";
    let pos = e[axis];
    this.emit("resize-start", i);
    el.onpointermove = (next) => {
      this.resize(i, next[axis] - pos);
      pos = next[axis];
    };
    el.onlostpointercapture = () => {
      el.onpointermove = null;
      this.emit("resize-end", i);
    };
  }
  private observer = new MutationObserver((records) => {
    for (const { target, attributeName } of records)
      if (attributeName === "size" && target.parentNode === this) {
        const pane = target as HTMLElement;
        pane.style.flex = pane.hasAttribute("size") ? "0 0 " + pane.getAttribute("size") : "";
      }
    this.refresh();
  });
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, {
      childList: true,
      attributes: true,
      subtree: true,
      attributeFilter: ["size"],
    });
  }
  disconnectedCallback() {
    this.observer.disconnect();
    super.disconnectedCallback();
  }
  protected view() {
    return html`<div
      class="panels ${this.vertical() ? "vertical" : ""}"
      style="height:${this.str("height", "200px")}"
    >
      ${Array.from(this.children).map((node, i) => {
        const el = node as HTMLElement;
        el.slot = "p" + i;
        if (el.hasAttribute("size") && !el.style.flex)
          el.style.flex = "0 0 " + el.getAttribute("size");
        return html`${
          i
            ? html`<div
                class="bar"
                role="separator"
                tabindex=${this.disabled ? -1 : 0} aria-disabled=${this.disabled} style=${this.disabled ? "cursor:not-allowed" : ""}
                aria-label="调整面板"
                aria-orientation=${this.vertical() ? "horizontal" : "vertical"}
                @pointerdown=${(e: PointerEvent) => this.drag(e, i - 1)}
                @keydown=${(e: KeyboardEvent) => {
                  if (e.key.startsWith("Arrow")) {
                    e.preventDefault();
                    this.resize(i - 1, ["ArrowRight", "ArrowDown"].includes(e.key) ? 10 : -10);
                  }
                }}
              ></div>`
            : null
        }<slot name="p${i}"></slot>`;
      })}
    </div>`;
  }
}
define("splitter", Splitter, "layout");

declare global {
  interface HTMLElementTagNameMap {
    "cv-splitter": Splitter;
  }
}
