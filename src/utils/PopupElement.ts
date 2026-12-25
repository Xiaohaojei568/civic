import { placePanel } from "./position";
import { CvElement } from "./CvElement";

export abstract class PopupElement extends CvElement {
  protected opened = false;
  private releasePanel?: () => void;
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
    this.addEventListener(
      "focusout",
      () =>
        queueMicrotask(() => {
          if (!this.matches(":focus-within")) this.hide();
        }),
      { signal: this.signal },
    );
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
  }
  protected changed(name: string, _value: string | null) {
    if (name === "disabled" || name === "readonly") this.hide();
  }
  private positionPanel() {
    const panel = this.panel;
    if (!panel?.isConnected) return;
    // 让面板越过滚动容器和层叠上下文，旧浏览器仍可用 fixed 定位。
    panel.showPopover?.();
    const place = () => {
      const anchor = this.getBoundingClientRect();
      const gap = this.num("offset", 7);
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
      const preference = this.str("placement", up ? "top-start" : "bottom-start");
      placePanel(panel, anchor, preference, gap, margin);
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
      this.releasePanel = undefined;
    };
  }
}
