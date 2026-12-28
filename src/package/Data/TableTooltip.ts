import type { Row } from "../../utils/CsdnElement";
import { placePanel } from "../../utils/position";

export class TableTooltip {
  private tip?: HTMLElement;
  private timer?: number;
  private delay = 0;

  show(cell: HTMLElement, options: Row, content: () => string) {
    this.close();
    if (options.disabled || cell.scrollWidth <= cell.clientWidth) return;
    this.delay = Number(options.hideAfter) || 0;
    const display = () => {
      if (!cell.isConnected) return;
      const text = content();
      if (!text) return;
      const tip = this.tip = document.createElement("div");
      tip.setAttribute("role", "tooltip");
      tip.setAttribute("popover", "manual");
      tip.className = "overflow-tip " + (options.popperClass || "");
      tip.dataset.effect = options.effect;
      tip.textContent = text;
      if (typeof options.popperStyle === "object") Object.assign(tip.style, options.popperStyle);
      (cell.getRootNode() as ShadowRoot).append(tip);
      tip.showPopover?.();
      placePanel(tip, cell.getBoundingClientRect(), options.placement || "top", options.offset ?? 8);
      if (options.enterable) {
        tip.onmouseenter = () => window.clearTimeout(this.timer);
        tip.onmouseleave = () => this.hide();
      } else tip.style.pointerEvents = "none";
    };
    if (options.showAfter > 0) this.timer = window.setTimeout(display, options.showAfter);
    else display();
  }
  hide() {
    window.clearTimeout(this.timer);
    if (!this.tip) return;
    this.timer = window.setTimeout(() => this.close(), this.delay || 80);
  }
  close() {
    window.clearTimeout(this.timer);
    this.tip?.remove();
    this.tip = undefined;
  }
}
