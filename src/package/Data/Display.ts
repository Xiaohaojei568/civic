import { render } from "lit-html";
import { placePanel } from "../../utils/position";
import { progressColor, type ProgressColor } from "../../utils/progress";
import { renderIcon } from "../../icons/lit";
import { CsdnElement, html, define, nothing, clamp } from "../../utils/CsdnElement";
import css from "./Display.css?inline";

const length = (value: string) => /^\d+(\.\d+)?$/.test(value) ? value + "px" : value;
type CardStyle = string | Record<string, string | number>;
class Display extends CsdnElement {
  get bodyStyle(): CardStyle | CardStyle[] { return this.read("body-style", ""); }
  set bodyStyle(value: CardStyle | CardStyle[]) { this.write("body-style", value); }
  get popperStyle(): string | Record<string, string> { return this.read("popper-style"); }
  set popperStyle(value: string | Record<string, string>) { this.write("popper-style", value); }
  get collapseStyle(): string | Record<string, string> { return this.read("collapse-style"); }
  set collapseStyle(value: string | Record<string, string>) { this.write("collapse-style", value); }
  private inline(key: string, value = this.read(key)): string {
    if (Array.isArray(value)) return value.filter(Boolean).map(item => this.inline(key, item)).join(";");
    if (!value || typeof value !== "object") return value ?? "";
    return Object.entries(value).map(([name, val]) =>
      name.replace(/[A-Z]/g, letter => "-" + letter.toLowerCase()) + ":" + val).join(";");
  }
  private delay?: number;
  private placeholder = false;
  private tick?: number;
  private group?: MutationObserver;
  private layoutDescriptions() {
    const cols = Math.max(1, Math.floor(this.num("column", 3)));
    // HTML 先写标签后注册时，父元素可能先升级。布局只依赖子项的原生属性。
    const items = this.querySelectorAll<HTMLElement>(":scope > csdn-descriptions-item");
    const size = (item: HTMLElement, key: string) => {
      const n = Math.floor(Number(item.getAttribute(key)));
      return Number.isFinite(n) && n > 0 ? n : 1;
    };
    let column = 0, row = 0;
    let reservations: { left: number; right: number; end: number }[] = [];
    items.forEach((item, index) => {
      let free = 0;
      while (free === 0) {
        if (column === cols) {
          column = 0;
          row++;
          reservations = reservations.filter(cell => cell.end > row);
        }
        const start = column;
        for (const block of reservations) {
          if (block.right <= column) continue;
          if (block.left > column) break;
          column = block.right;
        }
        if (column === cols) {
          if (start === 0) row = Math.min(...reservations.map(cell => cell.end)) - 1;
          continue;
        }
        // 只填充连续空位，避免把跨行单元格两侧的空位合并。
        free = (reservations.find(cell => cell.left > column)?.left ?? cols) - column;
      }
      const span = index === items.length - 1 ? free : Math.min(free, size(item, "span"));
      const rows = size(item, "rowspan");
      if (rows > 1) {
        reservations.push({ left: column, right: column + span, end: row + rows });
        reservations.sort((a, b) => a.left - b.left);
      }
      item.style.setProperty("--filled-span", String(span));
      column += span;
    });
  }
  private expanded = false;
  private tooltipOpen = false;
  private hideTimer?: number;
  private tooltipRelease?: AbortController;
  private popupResize?: ResizeObserver;
  private hiddenAvatars = new Set<Display>();
  private positionTooltip = () => {
    const trigger = this.shadowRoot?.querySelector<HTMLElement>(".overflow");
    const panel = this.shadowRoot?.querySelector<HTMLElement>(".avatar-tooltip");
    if (trigger && panel && this.tooltipOpen) {
      placePanel(panel, trigger.getBoundingClientRect(), this.str("placement", "top"), 8);
    }
  };
  private disposeTooltip() {
    clearTimeout(this.hideTimer);
    this.tooltipRelease?.abort();
    this.popupResize?.disconnect();
    for (const avatar of this.hiddenAvatars)
      if (avatar.slot === "overflow") avatar.removeAttribute("slot");
    this.hiddenAvatars.clear();
    this.tooltipOpen = false;
  }
  private hideTooltip = () => {
    if (!this.tooltipOpen) return;
    this.disposeTooltip();
    this.refresh();
  };
  private deferHide = () => {
    clearTimeout(this.hideTimer);
    this.hideTimer = window.setTimeout(this.hideTooltip, 120);
  };
  private showTooltip = () => {
    clearTimeout(this.hideTimer);
    if (this.tooltipOpen || this.expanded || !this.has("collapse-avatars-tooltip")) return;
    this.tooltipOpen = true;
    this.syncAvatars();
    const panel = this.shadowRoot?.querySelector<HTMLElement>(".avatar-tooltip");
    if (!panel) return;
    panel.showPopover?.();
    this.positionTooltip();
    this.tooltipRelease = new AbortController();
    const { signal } = this.tooltipRelease;
    window.addEventListener("resize", this.positionTooltip, { signal });
    document.addEventListener("scroll", this.positionTooltip, { capture: true, signal });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") this.hideTooltip();
    }, { signal });
    if (typeof ResizeObserver !== "undefined") {
      this.popupResize = new ResizeObserver(this.positionTooltip);
      this.popupResize.observe(panel);
      this.popupResize.observe(this);
    }
  };
  private syncAvatars() {
    const avatars = Array.from(this.querySelectorAll<Display>(":scope > csdn-avatar"));
    const max = this.has("collapse-avatars") && !this.expanded
      ? Math.max(0, this.num("max-collapse-avatars", 1)) : avatars.length;
    if (this.tooltipOpen && (max >= avatars.length || !this.has("collapse-avatars-tooltip")))
      this.disposeTooltip();
    const hidden = new Set(avatars.slice(max));
    for (const avatar of this.hiddenAvatars) {
      if (hidden.has(avatar)) continue;
      if (avatar.slot === "overflow") avatar.removeAttribute("slot");
      this.hiddenAvatars.delete(avatar);
    }
    avatars.forEach((avatar, i) => {
      if (this.tooltipOpen && i >= max && !avatar.slot) {
        this.hiddenAvatars.add(avatar);
        avatar.slot = "overflow";
      }
      avatar.toggleAttribute("data-collapsed", i >= max);
      if (avatar instanceof Display) avatar.refresh();
    });
    this.refresh();
    if (this.tooltipOpen) this.positionTooltip();
  }
  private remaining = 0;
  private updateCountdown() {
    window.clearTimeout(this.tick);
    const target = this.value instanceof Date ? this.value.getTime() : Number(this.value);
    this.remaining = Number.isFinite(target) ? Math.max(0, target - Date.now()) : 0;
    this.refresh();
    this.emit("change", this.remaining);
    if (!this.remaining) this.emit("finish");
    else if (this.isConnected) this.tick = window.setTimeout(() => this.updateCountdown(),
      Math.min(this.remaining, this.str("format").includes("S") ? 32 : 250));
  }
  private countdown() {
    const format = this.str("format", "HH:mm:ss");
    const pattern = format.replace(/\[[^\]]*\]/g, "");
    let rest = this.remaining;
    const values: Record<string, number> = {};
    for (const [token, ms] of Object.entries({ Y: 31536000000, M: 2592000000, D: 86400000, H: 3600000, m: 60000, s: 1000, S: 1 })) {
      if (!pattern.includes(token)) continue;
      values[token] = Math.floor(rest / ms);
      rest %= ms;
    }
    return format.replace(/\[[^\]]*\]|Y+|M+|D+|H+|m+|s+|S+/g, part =>
      part.startsWith("[") ? part.slice(1, -1) : String(values[part[0]]).padStart(part.length, "0"));
  }
  get checked() { return this.value === "" ? this.has("checked") : this.value === true || this.value === "true"; }
  set checked(value: boolean) { this.value = !!value; }
  get formatter(): ((value: number) => string | number) | undefined { return this.read("formatter", undefined); }
  set formatter(value: ((value: number) => string | number) | undefined) { this.write("formatter", value); }
  private skeleton(initial = false) {
    window.clearTimeout(this.delay);
    const throttle = this.read("throttle", 0);
    const active = this.str("loading", "true") !== "false";
    if (initial) this.placeholder = !!throttle?.initVal;
    const wait = typeof throttle === "object" ? Number(active ? throttle.leading : throttle.trailing)
      : active ? Number(throttle) : 0;
    if (this.placeholder === active) return;
    if (wait > 0) this.delay = window.setTimeout(() => { this.placeholder = active; this.refresh(); }, wait);
    else this.placeholder = active;
  }
  connectedCallback() {
    if (this.localName === "csdn-skeleton") this.skeleton(true);
    if (this.localName === "csdn-image") this.observeImage();
    super.connectedCallback();
    if (this.localName === "csdn-countdown") this.updateCountdown();
    if (this.localName === "csdn-descriptions") {
      this.group = new MutationObserver(() => this.layoutDescriptions());
      this.group.observe(this, { childList: true });
      this.layoutDescriptions();
    }
    if (this.localName === "csdn-avatar-group") {
      this.group = new MutationObserver(() => this.syncAvatars());
      this.group.observe(this, { childList: true });
      this.syncAvatars();
    }
    if (this.localName === "csdn-image-viewer") this.openPreview();
  }
  disconnectedCallback() {
    window.clearTimeout(this.delay);
    window.clearTimeout(this.tick);
    this.previewOpen = false;
    this.intersection?.disconnect();
    this.group?.disconnect();
    if (this.localName === "csdn-avatar-group") this.disposeTooltip();
    this.removePortal();
    super.disconnectedCallback();
  }
  protected styles = this.css(css);
  get format(): ((percentage: number) => string) | undefined {
    return this.read("format", undefined);
  }
  set format(value: (percentage: number) => string) {
    this.write("format", value);
  }
  get color(): ProgressColor {
    return this.read("color");
  }
  set color(value: ProgressColor) {
    this.write("color", value);
  }
  private failed = false;
  private loaded = false;
  private intersection?: IntersectionObserver;
  private waiting = false;
  private observeImage() {
    this.intersection?.disconnect();
    this.waiting = false;
    if (!this.str("scroll-container") || !this.has("lazy") || this.loaded ||
        typeof IntersectionObserver === "undefined") return;
    let root;
    try { root = document.querySelector(this.str("scroll-container")); }
    catch { return; }
    if (!root) return;
    this.waiting = true;
    this.intersection = new IntersectionObserver(entries => {
      if (!entries.some(item => item.isIntersecting)) return;
      this.intersection?.disconnect();
      this.waiting = false;
      this.refresh();
    }, { root });
    this.intersection.observe(this);
  }
  private viewerFailed = false;
  private viewerLoaded = false;
  private rotation = 0;
  private resetImage() {
    this.scale = clamp(this.num("scale", 1), this.num("min-scale", 0.2), this.num("max-scale", 7));
    this.rotation = 0;
    this.viewerFailed = this.viewerLoaded = false;
  }
  private rotate(degrees: number) {
    this.rotation = (this.rotation + degrees + 360) % 360;
    this.refresh();
    this.emit("rotate", this.rotation);
  }
  private dismissed = false;
  private previewOpen = false;
  private portal?: HTMLDivElement;
  private movedSlots = new Map<Node, Comment>();
  get previewTeleported() { return this.has("preview-teleported"); }
  set previewTeleported(value: boolean) { if (value) this.setAttribute("preview-teleported", ""); else this.removeAttribute("preview-teleported"); }
  get teleported() { return this.has("teleported"); }
  set teleported(value: boolean) { if (value) this.setAttribute("teleported", ""); else this.removeAttribute("teleported"); }
  get urlList(): string[] { return this.read("url-list", []); }
  set urlList(value: string[]) { this.write("url-list", value ?? []); }
  get previewSrcList(): string[] { return this.read("preview-src-list", []); }
  set previewSrcList(value: string[]) { this.write("preview-src-list", value ?? []); }
  private get previewDialog() {
    return (this.portal?.shadowRoot ?? this.shadowRoot)?.querySelector("dialog");
  }
  private removePortal() {
    if (!this.portal) return;
    for (const [node, marker] of this.movedSlots) {
      if (node.parentNode === this.portal && marker.parentNode === this) marker.replaceWith(node);
      else marker.remove();
    }
    this.movedSlots.clear();
    this.portal.remove();
    this.portal = undefined;
  }
  private mountPortal() {
    if (this.portal) return this.portal.shadowRoot!;
    const portal = this.ownerDocument.createElement("div");
    portal.setAttribute("data-csdn-image-preview", "");
    const root = portal.attachShadow({ mode: "open" });
    const style = this.ownerDocument.createElement("style");
    style.textContent = this.styles + "\n:host { display: contents; }";
    root.append(style);
    this.ownerDocument.body.append(portal);
    this.portal = portal;
    // 暂时投放原始插槽节点，关闭后按标记位置还原，保留原生事件监听器。
    const slots = ["viewer", "toolbar", "progress", "viewer-placeholder", "viewer-error"];
    if (this.localName === "csdn-image-viewer") slots.push("");
    for (const node of Array.from(this.childNodes)) {
      if (node.nodeType === Node.COMMENT_NODE || !slots.includes(node instanceof Element ? node.slot : "")) continue;
      const marker = this.ownerDocument.createComment("csdn-image");
      this.movedSlots.set(node, marker);
      this.insertBefore(marker, node);
      portal.append(node);
    }
    return root;
  }
  private presentPreview() {
    this.refresh();
    const dialog = this.previewDialog;
    if (!dialog || dialog.open) return;
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute("open", "");
  }
  private previewIndex = 0;
  private scale = 1;
  private get sources(): string[] {
    const list = this.read("preview-src-list", this.read("url-list", []));
    return Array.isArray(list) && list.length ? list : [this.str("src")];
  }
  get displayValue() {
    if (this.localName === "csdn-countdown") return this.countdown();
    if (typeof this.formatter === "function") return String(this.formatter(Number(this.value)));
    const precision = clamp(this.num("precision", 0), 0, 15);
    return new Intl.NumberFormat("zh-CN", {
      minimumFractionDigits: precision, maximumFractionDigits: precision,
    }).formatToParts(Number(this.value)).map(part =>
      part.type === "decimal" ? this.str("decimal-separator", ".") :
      part.type === "group" ? this.str("group-separator", ",") : part.value).join("");
  }
  showPreview() { this.openPreview(); }
  setActiveItem(index: number) {
    if (!Number.isInteger(index)) return;
    const length = this.sources.length;
    if (!length) return;
    const next = this.str("infinite") === "false" ? clamp(index, 0, length - 1) : ((index % length) + length) % length;
    if (next === this.previewIndex) return;
    this.previewIndex = next;
    this.resetImage();
    this.refresh();
    this.emit("switch", next);
  }
  private zoom(factor: number) {
    this.scale = clamp(this.scale * factor, this.num("min-scale", .2), this.num("max-scale", 7));
    this.refresh();
  }
  protected changed(name: string) {
    if (this.isConnected && this.localName === "csdn-descriptions" && name === "column")
      this.layoutDescriptions();
    if (this.localName === "csdn-descriptions-item" && (name === "span" || name === "rowspan"))
      this.parentElement?.closest("csdn-descriptions")?.layoutDescriptions?.();
    if (this.isConnected && this.localName === "csdn-avatar-group") this.syncAvatars();
    if (this.previewOpen && (name === "preview-teleported" || name === "teleported"))
      this.presentPreview();
    if (name === "checked" && this.localName === "csdn-check-tag") this.checked = this.has("checked");
    if (name === "src" || name === "src-set") this.failed = this.loaded = false;
    if (name === "url-list" || name === "preview-src-list" || name === "initial-index")
      this.previewIndex = clamp(this.num("initial-index", 0), 0, this.sources.length - 1);
    if (this.isConnected && this.localName === "csdn-image" && ["scroll-container", "lazy", "src"].includes(name))
      this.observeImage();
    if (this.isConnected && this.localName === "csdn-image-viewer" && name === "url-list")
      queueMicrotask(() => { if (this.isConnected) this.openPreview(); });
    if (name === "scale") this.scale = this.num("scale", 1);
    if (this.localName === "csdn-skeleton" && this.isConnected && ["throttle", "loading"].includes(name)) this.skeleton();
    if (this.localName === "csdn-countdown" && this.isConnected && name === "value") this.updateCountdown();
  }
  openPreview() {
    if (!this.matches("csdn-image,csdn-image-viewer") || !this.sources[0]) return;
    if (this.previewOpen) return;
    this.previewOpen = true;
    this.previewIndex = clamp(this.num("initial-index", 0), 0, this.sources.length - 1);
    this.resetImage();
    this.presentPreview();
    this.emit("show", this.previewIndex);
  }
  close(event?: Event) {
    if (this.previewOpen) {
      const dialog = this.previewDialog;
      if (dialog?.close) dialog.close();
      else this.onClose();
      return;
    }
    if (this.emit("close", event)) {
      this.dismissed = true;
      this.refresh();
    }
  }
  private onClose() {
    if (!this.previewOpen) return;
    this.previewOpen = false;
    this.removePortal();
    this.emit("close");
    this.refresh();
  }
  private viewer() {
    const teleported = this.localName === "csdn-image" ? this.previewTeleported : this.teleported;
    if (!this.previewOpen || !teleported) {
      this.removePortal();
      return this.previewOpen ? this.previewContent() : nothing;
    }
    render(this.previewContent(), this.mountPortal());
    return nothing;
  }
  private previewContent() {
    const src = this.sources[this.previewIndex];
    const count = this.sources.length;
    const loop = this.str("infinite") !== "false";
    const rate = Math.max(1.01, this.num("zoom-rate", 1.2));
    const progress = { activeIndex: this.previewIndex, total: count };
    const toolbar = {
      ...progress,
      prev: () => this.setActiveItem(this.previewIndex - 1),
      next: () => this.setActiveItem(this.previewIndex + 1),
      setActiveItem: (index: number) => this.setActiveItem(index),
      reset: () => { this.rotation = 0; this.scale = 1; this.refresh(); },
      actions: (name: string, options: { zoomRate?: number; rotateDeg?: number } = {}) => {
        const zoom = Math.max(1.01, options.zoomRate ?? rate);
        const angle = options.rotateDeg ?? 90;
        if (name === "zoomIn") this.zoom(zoom);
        if (name === "zoomOut") this.zoom(1 / zoom);
        if (name === "clockwise") this.rotate(angle);
        if (name === "anticlockwise") this.rotate(-angle);
      },
    };
    return html`<dialog aria-label=${this.t("image.preview", "图片预览")} style="z-index:${this.num("z-index", 2000)}"
      @keydown=${(event: KeyboardEvent) => {
        if (event.key === "ArrowRight") this.setActiveItem(this.previewIndex + 1);
        if (event.key === "ArrowLeft") this.setActiveItem(this.previewIndex - 1);
        if (event.key === "+" || event.key === "=") this.zoom(rate);
        if (event.key === "-") this.zoom(1 / rate);
      }}
      @cancel=${(event: Event) => { if (this.str("close-on-press-escape") === "false") event.preventDefault(); }}
      @click=${(event: Event) => {
        if (event.target === event.currentTarget && this.has("hide-on-click-modal")) this.close();
      }}
      @close=${(event: Event) => { if (event.currentTarget === this.previewDialog) this.onClose(); }}>
      <slot name="viewer">
        ${!this.viewerLoaded && !this.viewerFailed ? html`<slot name="viewer-placeholder">${this.t("image.loading", "加载中…")}</slot>` : nothing}
        ${this.viewerFailed ? this.scopedSlot("viewer-error", { activeIndex: this.previewIndex, src },
          html`<slot name="viewer-error">${this.t("image.error", "图片加载失败")}</slot>`) : html`
          <img src=${src} alt=${this.str("alt")}
            crossorigin=${this.getAttribute("crossorigin") ?? nothing}
            referrerpolicy=${this.str("referrerpolicy") || nothing}
            @load=${() => { this.viewerLoaded = true; this.refresh(); }}
            @error=${() => { this.viewerFailed = true; this.emit("error", src); this.refresh(); }}
            @wheel=${(event: WheelEvent) => { event.preventDefault(); this.zoom(event.deltaY > 0 ? 1 / rate : rate); }}
            style="transform:scale(${this.scale}) rotate(${this.rotation}deg)"/>`}
        <div class="preview-tools">
          ${this.hasScope("progress") ? this.scopedSlot("progress", progress, nothing) : nothing}
          ${this.scopedSlot("toolbar", toolbar, html`<slot name="toolbar">
            ${count > 1 ? html`<button aria-label=${this.t("image.prev", "上一张")} ?disabled=${!loop && this.previewIndex === 0}
              @click=${() => this.setActiveItem(this.previewIndex - 1)}>‹</button>
              ${this.hasScope("progress") ? nothing : html`<slot name="progress">${this.has("show-progress") ? this.previewIndex + 1 + " / " + count : nothing}</slot>`}
              <button aria-label=${this.t("image.next", "下一张")} ?disabled=${!loop && this.previewIndex === count - 1}
                @click=${() => this.setActiveItem(this.previewIndex + 1)}>›</button>` : nothing}
            <button aria-label=${this.t("image.zoomOut", "缩小")} @click=${() => this.zoom(1 / rate)}>−</button>
            <button aria-label=${this.t("image.zoomIn", "放大")} @click=${() => this.zoom(rate)}>+</button>
            <button aria-label=${this.t("image.rotateLeft", "向左旋转")} @click=${() => this.rotate(-90)}>↶</button>
            <button aria-label=${this.t("image.rotateRight", "向右旋转")} @click=${() => this.rotate(90)}>↷</button>
          </slot>`)}
          <button aria-label=${this.t("image.close", "关闭")} @click=${() => this.close()}>×</button>
        </div>
        ${this.localName === "csdn-image-viewer" ? html`<slot></slot>` : nothing}
      </slot>
    </dialog>`;
  }
  protected view() {
    const src = this.str("src"),
      v = this.value,
      label = this.str("label"),
      title = this.str("title");
    switch (this.localName) {
      case "csdn-image-viewer": return html`${this.viewer()}`;
      case "csdn-avatar-group": {
        const avatars = Array.from(this.querySelectorAll(":scope > csdn-avatar"));
        const limit = Math.max(0, this.num("max-collapse-avatars", 1));
        const overflow = avatars.slice(limit);
        const tooltip = this.has("collapse-avatars-tooltip") && this.tooltipOpen;
        return html`<div class="avatars">
          <slot></slot>
          ${this.has("collapse-avatars") && overflow.length ? html`<button
            class="overflow ${this.str("collapse-class")}" style=${this.inline("collapse-style")}
            aria-describedby=${tooltip ? "avatars-tip" : nothing}
            @mouseenter=${this.showTooltip} @mouseleave=${this.deferHide}
            @focus=${this.showTooltip} @blur=${this.deferHide}
            aria-expanded=${this.expanded} aria-label=${this.expanded ? this.t("avatar.collapse", "收起头像") : this.t("avatar.expand", "展开头像")}
            @click=${() => { this.expanded = !this.expanded; this.syncAvatars(); }}>
            ${this.expanded ? "−" : "+" + overflow.length}
          </button>` : nothing}
        </div>
        ${tooltip ? html`<div id="avatars-tip" role="tooltip" part="tooltip" popover="manual"
          class="avatar-tooltip ${this.str("popper-class")}" data-effect=${this.str("effect", "light")}
          style=${this.inline("popper-style")}
          @mouseenter=${() => clearTimeout(this.hideTimer)}
          @mouseleave=${this.deferHide}><slot name="overflow"></slot></div>` : nothing}`;
      }
      case "csdn-avatar":
      case "csdn-image": {
        const avatar = this.localName === "csdn-avatar";
        const group = this.closest("csdn-avatar-group");
        const sizing = this.str("size", group?.getAttribute("size") ?? this.size);
        const size = ({ small: 24, large: 56 } as Record<string, number>)[sizing] || Number(sizing) || 40;
        const preview = !avatar && (this.has("preview") || this.has("preview-src-list") || this.previewSrcList.length > 0);
        return html`<div
            class="${avatar ? "avatar" : "image"} ${this.str("shape", group?.getAttribute("shape") ?? "circle")}"
            style="${avatar ? `width:${size}px;height:${size}px` : "width:100%;height:100%"}"
          >
            ${
              this.waiting ? html`<slot name="placeholder"></slot>`
                : (src || this.str("src-set")) && !this.failed
                ? html`${!avatar && !this.loaded ? html`<slot name="placeholder"></slot>` : nothing}<img
                  crossorigin=${this.getAttribute("crossorigin") ?? nothing}
                  referrerpolicy=${this.str("referrerpolicy") || nothing}
                  srcset=${this.str("src-set") || nothing}
                  src=${src || nothing}
                  alt=${this.str("alt")}
                  loading=${this.str("loading", this.has("lazy") ? "lazy" : "eager")}
                  style="object-fit:${this.str("fit", "cover")};cursor:${
                    preview ? "zoom-in" : "inherit"
                  }"
                  @load=${() => { this.loaded = true; this.emit("load", src); this.refresh(); }}
                  @error=${(event: Event) => {
                    this.failed = true;
                    this.refresh();
                    this.emit("error", avatar ? event : src);
                  }}
                  @click=${() => {
                    if (preview) this.openPreview();
                  }}
                />`
                : avatar ? this.str("icon") ? renderIcon(this.str("icon")) : html`<slot>U</slot>`
                  : html`<slot name="error"><slot>${this.t("image.error", "图片加载失败")}</slot></slot>`
            }
          </div>${this.viewer()}`;
      }
      case "csdn-badge": {
        const offsets = this.read("offset", []);
        const [x, y] = Array.isArray(offsets) ? offsets : [];
        const content = this.has("is-dot") || (this.str("show-zero") === "false" && String(v) === "0") ? "" :
          +v > this.num("max", Infinity) ? this.str("max") + "+" : String(v ?? "");
        return html`<span class="badge"
          ><slot></slot>${
            this.has("hide") || this.has("hidden") || (!this.has("is-dot") && !this.hasScope("content") &&
              !this.querySelector('[slot="content"]') && !content)
              ? null
              : html`<sup class=${this.str("badge-class")}
                style="right:${-(Number(x) || 0)}px;top:${Number(y) || 0}px;background:${this.str(
                  "color",
                  this.hasAttribute("type") ? "var(--accent)" : "var(--csdn-color-danger)",
                )};${this.inline("badge-style")}"
                >${this.scopedSlot("content", { value: content }, html`<slot name="content">${content}</slot>`)}</sup
              >`
          }</span
        >`;
      }
      case "csdn-card":
        return html`<div class="card ${this.str("shadow", "always")}">
          <header class=${this.str("header-class")}><slot name="header">${this.str("header")}</slot></header>
          <main class=${this.str("body-class")} style=${this.inline("body-style")}><slot></slot></main>
          <footer class=${this.str("footer-class")}><slot name="footer">${this.str("footer")}</slot></footer>
        </div>`;
      case "csdn-check-tag":
        return html`<button class="tag check-tag" aria-pressed=${this.checked} ?disabled=${this.disabled}
          @click=${() => {
            const next = !this.checked;
            this.commit(next);
            this.emit("update:checked", next);
          }}><slot>${label}</slot></button>`;
      case "csdn-tag":
        return this.dismissed
          ? html``
          : html`<span class="tag ${this.str("effect", "light")} ${this.size}" style=${this.str("color") ? "background:" + this.str("color") : nothing}
              ><slot>${label}</slot>${
                this.has("closable")
                  ? html`<button aria-label=${this.t("tag.close", "关闭")} @click=${(event: Event) => { event.stopPropagation(); this.close(event); }}>
                    ${renderIcon("close")}
                  </button>`
                  : null
              }</span
            >`;
      case "csdn-progress": {
        const p = clamp(this.num("percentage", Number(v)), 0, 100),
          round = this.str("type") === "circle" || this.str("type") === "dashboard",
          stroke = this.num("stroke-width", round ? 7 : 8);
        const color =
          progressColor({ color: this.color, status: this.str("status") }, p) || "var(--accent)";
        const indeterminate = this.has("indeterminate");
        const label = typeof this.format === "function" ? this.format(p) : p + "%";
        const show = this.str("show-text") !== "false" || this.hasScope("default") || this.childElementCount > 0;
        const inside = this.has("text-inside") && show;
        const info = this.scopedSlot("default", { percentage: p }, html`<slot>${label}</slot>`);
        const len = this.str("type") === "dashboard" ? 75 : 100;
        return html`<div
          class="progress"
          role="progressbar"
          aria-valuenow=${indeterminate ? nothing : p} aria-valuemin="0" aria-valuemax="100"
          style="--bar:${color};--duration:${Math.max(0.05, this.num("duration", 3))}s"
        >
          ${
            round
              ? html`<div class="ring"><svg width=${this.num("width", 122)} viewBox="0 0 100 100">
                <g
                  transform="rotate(${len === 75 ? 135 : -90} 50 50)"
                  fill="none"
                  stroke-width=${stroke}
                  stroke-linecap=${this.str("stroke-linecap", "round")}
                >
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    stroke="var(--csdn-fill-color)"
                    pathLength="100"
                    stroke-dasharray="${len} 100"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    stroke="var(--bar)"
                    pathLength="100"
                    stroke-dasharray="${(p * len) / 100} 100"
                  />
                </g>
              </svg>${show ? html`<div class="ring-label">${info}</div>` : nothing}</div>`
              : html`<div class="track" style="height:${stroke}px">
                  <div style="width:${indeterminate ? Math.max(15, Math.min(85, p || 35)) : p}%">${inside ? info : nothing}</div>
                </div>
                ${show && !inside ? info : nothing}`
          }
        </div>`;
      }
      case "csdn-result":
      case "csdn-empty": {
        const status = ["success", "warning", "danger", "error"].includes(this.str("icon")) ? this.str("icon") : "info",
          empty = this.localName === "csdn-empty";
        return html`<div class="result">
          <slot name="icon"
            >${
              empty
                ? html`<div class="empty-image" style="width:${this.num("image-size", 100)}px">${this.str("image") ?
                  html`<img draggable="false" alt="" src=${this.str("image")} />` : html`<slot name="image"><svg
                  width=${this.num("image-size", 100)}
                  viewBox="0 0 100 80"
                  fill="var(--csdn-fill-color)"
                  stroke="var(--line)"
                >
                  <path d="M10 30 50 10 90 30 50 52Z" />
                  <path d="M10 30v30l40 18 40-18V30L50 52Z" />
                  <path d="M50 52v26M10 30 2 12l40 19 8 21 12-21 36-19-8 18" />
                </svg></slot>`}</div>`
                : html`<b style="background:var(--csdn-color-${status === "error" ? "danger" : status})"
                  >${renderIcon(status === "danger" ? "error" : status)}</b
                >`
            }</slot
          ><strong><slot name="title">${title}</slot></strong
          ><span class="muted"
            ><slot name=${empty ? "description" : "sub-title"}>${this.str("description", this.str("sub-title", empty ? this.t("empty.description", "暂无数据") : ""))}</slot></span
          ><slot></slot><slot name="extra"></slot>
        </div>`;
      }
      case "csdn-skeleton-item":
        return html`<i class="bone ${this.str("variant", "text")}"></i>`;
      case "csdn-skeleton":
        if (this.placeholder && this.hasScope("template"))
          return html`${Array.from({ length: clamp(this.num("count", 1), 1, 100) }, (_, index) =>
            this.scopedSlot("template", { index }, nothing))}`;
        return !this.placeholder
          ? html`<slot></slot>`
          : html`<slot name="template"
              >${Array.from({ length: clamp(this.num("count", 1), 1, 100) }, () => html`<div class="stack skeleton">
                ${Array.from(
                  { length: clamp(this.num("rows", 3) + 1, 1, 50) },
                  () => html`<i></i>`,
                )}
              </div>`)}</slot
            >`;
      case "csdn-countdown":
      case "csdn-statistic":
        return html`<div><slot name="title">${title}</slot></div>
          <div class="stat" style=${this.inline("value-style")}>
            <slot name="prefix">${this.str("prefix")}</slot>${this.displayValue}<slot name="suffix">${this.str("suffix")}</slot>
          </div>`;
      case "csdn-descriptions":
        return html`<div class="desc-header"><strong><slot name="title">${title}</slot></strong>
            <slot name="extra">${this.str("extra")}</slot></div>
          <div
            class="descriptions"
            style="--caption:${length(this.str("label-width", "auto"))};--desc-columns:${Math.max(1, this.num("column", 3))};grid-template-columns:repeat(var(--desc-columns),minmax(0,1fr))"
          >
            <slot></slot>
          </div>`;
      case "csdn-descriptions-item":
        this.style.setProperty("--span", String(Math.max(1, Math.floor(this.num("span", 1)))));
        this.style.setProperty("--rows", String(Math.max(1, Math.floor(this.num("rowspan", 1)))));
        return html`
          <div class="description" style="width:${length(this.str("width", "100%"))};min-width:${length(this.str("min-width", "0"))}">
          <b class=${this.str("label-class-name")} style="width:${length(this.str("label-width", "var(--caption,auto)"))};text-align:${this.str("label-align", this.str("align", "left"))}"><slot name="label">${label}</slot></b>
          <span class=${this.str("class-name")} style="text-align:${this.str("align", "left")}"><slot></slot></span>
        </div>`;
      case "csdn-timeline-item": {
        const timestamp = this.has("hide-timestamp") ? nothing : html`<small>${this.str("timestamp")}</small>`;
        const top = this.str("placement") === "top";
        return html`<div class="event" style="--dot:${this.str("color", "var(--accent)")}">
          <span class="event-dot"><slot name="dot">${this.str("icon") ? renderIcon(this.str("icon")) : nothing}</slot></span>
          ${top ? timestamp : nothing}<slot></slot>${top ? nothing : timestamp}
        </div>`;
      }
      default:
        return html`<slot></slot>`;
    }
  }
}
for (const name of [
  "avatar-group",
  "skeleton-item",
  "image-viewer",
  "check-tag",
  "countdown",
  "avatar",
  "image",
  "badge",
  "card",
  "tag",
  "progress",
  "result",
  "empty",
  "skeleton",
  "statistic",
  "descriptions",
  "descriptions-item",
  "timeline",
  "timeline-item",
])
  define(
    name,
    class extends Display {},
    "popper-style popper-class teleported preview-teleported scroll-container max-collapse-avatars collapse-avatars collapse-avatars-tooltip collapse-class collapse-style url-list show-progress close-on-press-escape hide-on-click-modal scale z-index referrerpolicy crossorigin src-set round hit disable-transitions checked hidden show-zero offset badge-class badge-style header-class body-class footer-class body-style variant format value-style image image-size span rowspan min-width label-width align label-align class-name label-class-name border extra count throttle mode center hide-timestamp hollow reverse src alt fit shape lazy preview preview-src-list initial-index infinite zoom-rate min-scale max-scale group-separator decimal-separator hide is-dot header footer shadow effect percentage stroke-width status stroke-linecap indeterminate duration striped striped-flow show-text text-inside icon description sub-title rows precision prefix suffix column timestamp",
  );

declare global {
  interface HTMLElementTagNameMap {
    "csdn-avatar-group": Display;
    "csdn-skeleton-item": Display;
    "csdn-image-viewer": Display;
    "csdn-check-tag": Display;
    "csdn-countdown": Display;
    "csdn-avatar": Display;
    "csdn-image": Display;
    "csdn-badge": Display;
    "csdn-card": Display;
    "csdn-tag": Display;
    "csdn-progress": Display;
    "csdn-result": Display;
    "csdn-empty": Display;
    "csdn-skeleton": Display;
    "csdn-statistic": Display;
    "csdn-descriptions": Display;
    "csdn-descriptions-item": Display;
    "csdn-timeline": Display;
    "csdn-timeline-item": Display;
  }
}
