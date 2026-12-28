import { CsdnElement, define, html, clamp } from "../../utils/CsdnElement";
const length = (size: number | string) => Number.isFinite(+size) ? `${size}px` : String(size);
class Splitter extends CsdnElement {
  protected styles = this.css(
    `:host{display:block;width:100%}.panels{display:flex;overflow:hidden}.vertical{flex-direction:column}::slotted(*){flex:1;overflow:auto;min-height:0;min-width:0}.bar{width:8px;background:var(--csdn-fill-color);cursor:col-resize;touch-action:none;flex:none}.vertical .bar{width:100%;height:8px;cursor:row-resize}.bar{display:grid;place-items:center;transition:background var(--csdn-ease)}.bar:after{content:"";border-radius:4px;width:3px;height:24px;background:var(--muted)}.vertical .bar:after{height:3px;width:24px}.bar:hover{background:var(--soft)}.bar:hover:after{background:var(--accent)}.panels{border-radius:var(--csdn-radius-panel);box-shadow:0 0 0 1px var(--line)}
    .bar{position:relative}.bar[aria-disabled=true]{cursor:default}
    .toggle{position:absolute;display:flex;flex-direction:column;gap:30px;align-items:center;justify-content:center;pointer-events:none;z-index:1}
    .vertical .toggle{flex-direction:row}
    button{cursor:pointer;pointer-events:auto;background:var(--csdn-bg-color,#fff);color:var(--muted);padding:0;border:1px solid var(--line);border-radius:4px;min-width:14px;line-height:18px}
    button:hover{color:var(--accent)}button:disabled{cursor:not-allowed}`,
  );
  get sizes(): number[] {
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
        (i === this.children.length - 1 && values.length >= this.children.length) || value == null
          ? "1"
          : "0 0 " + length(value);
    });
  }
  private vertical() {
    return this.str("direction", this.str("layout")) === "vertical";
  }
  private locked(i: number) {
    return this.disabled || [this.children[i], this.children[i+1]].some(
      panel => panel.getAttribute("resizable") === "false",
    );
  }
  private distance(index: number, delta: number) {
    const sizes = this.sizes;
    const available = sizes.reduce((sum, n) => sum + n, 0);
    const limit = (i: number, kind: "min" | "max") => {
      const value = this.children[i].getAttribute(kind) ?? "";
      const n = parseFloat(value);
      return Number.isFinite(n)
        ? Math.max(0, value.endsWith("%") ? n * available / 100 : n)
        : kind === "min" ? 24 : Infinity;
    };
    const x = sizes[index], y = sizes[index + 1];
    const low = Math.max(limit(index,"min") - x, y - limit(index+1,"max"));
    const high = Math.min(limit(index,"max") - x, y - limit(index+1,"min"));
    return high < low ? 0 : clamp(delta, low, high);
  }
  private commitSizes(index: number, delta: number) {
    const sizes = this.sizes;
    sizes[index] += delta;
    sizes[index + 1] -= delta;
    this.sizes = sizes;
    for (const i of [index, index+1]) {
      this.children[i].dispatchEvent(new CustomEvent("update:size", {
        detail: sizes[i], bubbles: true, composed: true,
      }));
    }
    this.emit("update:modelValue", sizes);
    this.emit("resize", { index, sizes });
    if (this.saved.has(this.children[index]) || this.saved.has(this.children[index+1])) this.refresh();
    return sizes;
  }
  private saved = new WeakMap<Element, number>();
  private collapse(index: number, start: boolean) {
    if (this.disabled) return;
    const sizes = this.sizes;
    const i = start ? index : index + 1;
    const panel = this.children[i];
    const current = sizes[i];
    const total = sizes[index] + sizes[index+1];
    if (current) this.saved.set(panel, current);
    const amount = current ? 0 : Math.min(this.saved.get(panel) ?? total / 2, total);
    const result = this.commitSizes(index, (amount-current) * (start ? 1 : -1));
    this.emit("collapse", { index, type: start ? "start" : "end", sizes: result });
  }
  private toggles(index: number) {
    return [true, false].map(start => {
      const panel = this.children[start ? index : index + 1];
      if (!panel.matches('[collapsible]:not([collapsible="false"])')) return null;
      const name = start ? "start" : "end";
      const content = panel.querySelector(':scope > [slot="'+name+'-collapsible"]');
      const closed = this.saved.has(panel) && !this.sizes[start ? index : index + 1];
      const arrow = start !== closed ? (this.vertical() ? "⌃" : "‹") : (this.vertical() ? "⌄" : "›");
      return html`<button type="button" ?disabled=${this.disabled}
        aria-label=${(closed ? this.t("splitter.expand", "展开") : this.t("splitter.collapse", "折叠")) + (start ? this.t("splitter.prev", "前一个面板") : this.t("splitter.next", "后一个面板"))}
        aria-expanded=${!closed}
        @pointerdown=${(e: Event) => e.stopPropagation()}
        @click=${() => this.collapse(index, start)}>${content?.cloneNode(true) ?? arrow}</button>`;
    });
  }
  private drag(e: PointerEvent, i: number) {
    if (this.locked(i) || e.button > 0) return;
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture?.(e.pointerId);
    const axis = this.vertical() ? "clientY" : "clientX";
    let pos = e[axis], pending = 0;
    const lazy = this.has("lazy");
    this.emit("resize-start", i);
    el.onpointermove = next => {
      const delta = this.distance(i, next[axis] - pos);
      if (lazy) {
        pending = delta;
        el.style.transform = (this.vertical() ? "translateY(" : "translateX(") + delta + "px)";
      } else if (delta) {
        this.commitSizes(i, delta);
        pos += delta;
      }
    };
    el.onpointerup = el.onpointercancel = el.onlostpointercapture = (event: Event) => {
      el.onpointermove = el.onpointerup = el.onpointercancel = el.onlostpointercapture = null;
      el.style.transform = "";
      if (lazy && pending && event.type !== "pointercancel") this.commitSizes(i, pending);
      this.emit("resize-end", i);
    };
  }
  private observer = new MutationObserver((records) => {
    for (const { target, attributeName } of records)
      if (attributeName === "size" && target.parentNode === this) {
        const pane = target as HTMLElement;
        pane.style.flex = pane.hasAttribute("size") ? "0 0 " + length(pane.getAttribute("size")!) : "";
      }
    this.refresh();
  });
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, {
      childList: true,
      attributes: true,
      subtree: true,
      attributeFilter: ["size", "resizable", "collapsible"],
    });
  }
  disconnectedCallback() {
    this.observer.disconnect();
    super.disconnectedCallback();
  }
  protected view() {
    return html`<div
      class="panels ${this.vertical() ? "vertical" : ""}"
      style="height:${length(this.str("height", "200px"))}"
    >
      ${Array.from(this.children).map((node, i) => {
        const el = node as HTMLElement;
        el.slot = "p" + i;
        if (el.hasAttribute("size") && !el.style.flex)
          el.style.flex = "0 0 " + length(el.getAttribute("size")!);
        return html`${
          i
            ? html`<div
                class="bar"
                role="separator"
                tabindex=${this.locked(i-1) ? -1 : 0} aria-disabled=${this.locked(i-1)}
                aria-label=${this.t("splitter.resize", "调整面板")}
                aria-orientation=${this.vertical() ? "horizontal" : "vertical"}
                @pointerdown=${(e: PointerEvent) => this.drag(e, i - 1)}
                @keydown=${(e: KeyboardEvent) => {
                  if (!this.locked(i - 1) && e.key.startsWith("Arrow")) {
                    e.preventDefault();
                    this.commitSizes(i - 1, this.distance(i - 1, ["ArrowRight", "ArrowDown"].includes(e.key) ? 10 : -10));
                  }
                }}
              ><span class="toggle">${this.toggles(i-1)}</span></div>`
            : null
        }<slot name="p${i}"></slot>`;
      })}
    </div>`;
  }
}
define("splitter", Splitter, "layout lazy");

class SplitterPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).append(document.createElement("slot"));
  }
  get size() { return this.getAttribute("size") ?? ""; }
  set size(value: string | number) {
    if (value == null) this.removeAttribute("size");
    else this.setAttribute("size", String(value));
  }
  get splitterPanelRef() { return this; }
}
define("splitter-panel", SplitterPanel);

declare global {
  interface HTMLElementTagNameMap {
    "csdn-splitter": Splitter;
    "csdn-splitter-panel": SplitterPanel;
  }
}
