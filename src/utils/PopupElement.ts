import { panelDestination, placePanel } from "./position";
import { localeOrigins } from "./locale";
import { CsdnElement } from "./CsdnElement";

type PanelOptions = {
  placement?: string;
  modifiers?: { name: string; enabled?: boolean; options?: { offset?: [number, number]; fallbackPlacements?: string[] } }[];
};
export abstract class PopupElement extends CsdnElement {
  protected opened = false;
  private releasePanel?: () => void;
  private host?: HTMLElement;
  private shown = false;
  protected get panel() {
    return this.host?.shadowRoot?.querySelector<HTMLElement>("[part=panel]") ?? super.panel;
  }
  protected get renderPanel() {
    return this.opened || (this.shown && this.has("persistent"));
  }
  get appendTo(): string | Element { return this.read("append-to"); }
  set appendTo(target: string | Element) { this.write("append-to", target); }
  get popperOptions(): PanelOptions { return this.read("popper-options", {}); }
  set popperOptions(value: PanelOptions) { this.write("popper-options", value ?? {}); }
  private get destination() {
    const parent = this.appendTo;
    if (this.str("teleported") === "false" || !parent) return;
    if (typeof parent !== "string") return parent;
    try { return document.querySelector(parent); } catch { return; }
  }
  private checkFocus = () => queueMicrotask(() => {
    if (!this.matches(":focus-within") && !this.host?.shadowRoot?.activeElement &&
        !this.host?.contains(document.activeElement)) this.hide();
  });
  handleOpen() { this.show(); }
  handleClose() { this.hide(); }
  focus(options?: FocusOptions) {
    const target = this.shadowRoot?.querySelector("input:enabled") ?? this.shadowRoot?.querySelector("button:enabled");
    if (target instanceof HTMLElement) target.focus(options);
  }
  blur() {
    const active = this.shadowRoot?.activeElement;
    if (active instanceof HTMLElement) active.blur();
    this.hide();
  }
  get popupVisible() {
    return this.opened;
  }
  set popupVisible(value: boolean) {
    if (value) this.show();
    else this.hide();
  }
  connectedCallback() {
    super.connectedCallback();
    this.watchOutside(() => this.hide());
    this.addEventListener("focusout", this.checkFocus, { signal: this.signal });
    if (this.opened) this.positionPanel();
  }
  disconnectedCallback() {
    this.releasePanel?.();
    this.opened = false;
    super.disconnectedCallback();
  }
  protected show() {
    if (this.disabled || this.has("readonly") || this.opened) return;
    this.opened = true;
    this.shown = true;
    this.refresh();
    this.positionPanel();
    this.emit("visible-change", true);
  }
  protected hide() {
    if (!this.opened) return;
    this.releasePanel?.();
    this.opened = false;
    this.refresh();
    this.emit("visible-change", false);
    if (this.localName === "csdn-cascader") this.emit("close");
  }
  protected changed(name: string, _value: string | null) {
    if (name === "disabled" || name === "readonly") this.hide();
  }
  private positionPanel() {
    const panel = this.panel;
    if (!panel?.isConnected) return;
    // 让面板越过滚动容器和层叠上下文，旧浏览器仍可用 fixed 定位。
    const destination = this.destination;
    const parent = destination && panelDestination(this, destination);
    let marker: Comment | undefined;
    // 挂载时保留 Lit 的原始插入点，收起时先归位，再更新模板。
    if (parent?.isConnected && !this.contains(parent)) {
      marker = document.createComment("csdn-panel");
      panel.before(marker);
      const host = this.host = document.createElement("div");
      localeOrigins.set(host, this);
      host.className = "csdn-popup-layer";
      host.style.display = "contents";
      const root = host.attachShadow({ mode: "open" });
      const styles = document.createElement("style");
      styles.textContent = this.styles;
      root.append(styles, panel);
      parent.append(host);
      host.addEventListener("focusout", this.checkFocus);
      host.addEventListener("keydown", e => { if (e.key === "Escape") this.hide(); });
    }
    const local = this.str("teleported") === "false" || !panel.showPopover;
    panel.toggleAttribute("data-local", local);
    panel.hidden = false;
    if (local) panel.removeAttribute("popover");
    else {
      panel.setAttribute("popover", "manual");
      panel.showPopover();
    }
    const place = () => {
      const anchor = this.getBoundingClientRect();
      const options = this.popperOptions;
      const modifier = (name: string) => options.modifiers?.find(m => m.name === name && m.enabled !== false)?.options;
      const offset = modifier("offset")?.offset;
      const gap = offset?.[1] ?? this.num("offset", 7);
      const margin = 10;
      const below = innerHeight - anchor.bottom - margin - gap;
      const above = anchor.top - margin - gap;
      const up =
        below <
          (panel.classList.contains("picker") ? 370 : Math.min(panel.scrollHeight + 2, 300)) &&
        above > below;
      panel.style.setProperty("--anchor-width", anchor.width + "px");
      const available = Math.max(100, up ? above : below);
      panel.style.setProperty("--available", available + "px");
      panel.toggleAttribute("data-compact", available < 380);
      const preference = options.placement ?? this.str("placement", up ? "top-start" : "bottom-start");
      const fallbacks = modifier("flip")?.fallbackPlacements ?? this.read("fallback-placements", []);
      placePanel(panel, anchor, preference, gap, margin, Array.isArray(fallbacks) ? fallbacks : []);
      if (offset?.[0]) {
        const prop = ["top", "bottom"].includes(panel.dataset.side ?? "") ? "left" : "top";
        panel.style[prop] = parseFloat(panel.style[prop]) + offset[0] + "px";
      }
      if (local) {
        const bounds = panel.getBoundingClientRect();
        // 固定定位可能相对于带 transform 的祖先。
        for (const key of ["left", "top"] as const) {
          const pos = parseFloat(panel.style[key]);
          if (bounds[key] !== pos) panel.style[key] = pos + (pos - bounds[key]) + "px";
        }
      }
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(panel);
    observer.observe(this);
    const controller = new AbortController();
    const { signal } = controller;
    window.addEventListener("resize", place, { signal });
    document.addEventListener(
      "scroll",
      (e) => {
        if (!e.composedPath().includes(panel)) place();
      },
      { capture: true, signal },
    );
    this.releasePanel = () => {
      controller.abort();
      observer.disconnect();
      if (!local && panel.isConnected) panel.hidePopover?.();
      panel.hidden = true;
      if (marker) {
        marker.replaceWith(panel);
        if (this.host) {
          localeOrigins.delete(this.host);
          this.host.remove();
        }
        this.host = undefined;
      }
      this.releasePanel = undefined;
    };
  }
}
