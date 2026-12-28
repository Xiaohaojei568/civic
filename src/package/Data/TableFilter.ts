import { html, nothing, type TemplateResult } from "lit-html";
import { AsyncDirective, directive } from "lit-html/async-directive.js";
import type { Row } from "../../utils/CsdnElement";
import { placePanel } from "../../utils/position";

type FilterOptions = {
  column: Row;
  appendTo: string;
  selected: unknown[];
  icon: (open: boolean) => unknown;
  apply: (values: unknown[]) => void;
};

const key = (c: Row) => c.columnKey ?? c.prop ?? c.property ?? c.dataKey ?? c.key;
const stop = (e: Event) => e.stopPropagation();

// 各列表头独立渲染草稿。打开或勾选时不重绘表格，提交后再触发数据筛选。
class FilterCell extends AsyncDirective {
  private owner!: TableFilter;
  private options!: FilterOptions;
  private opened?: { trigger: HTMLButtonElement; controller: AbortController; draft: Set<unknown> };

  render(owner: TableFilter, options: FilterOptions) {
    if (this.opened && key(this.options.column) !== key(options.column)) this.release();
    this.owner = owner;
    this.options = options;
    return this.view();
  }

  private release() {
    this.opened?.controller.abort();
    this.opened = undefined;
    if (this.owner.active === this) this.owner.active = undefined;
  }

  protected disconnected() { this.release(); }

  close(restoreFocus = false) {
    if (!this.opened) return;
    const { trigger } = this.opened;
    this.release();
    if (this.isConnected) this.setValue(this.view());
    if (restoreFocus) trigger.focus({ preventScroll: true });
  }

  private toggle = (event: MouseEvent) => {
    event.stopPropagation();
    if (this.opened) return this.close();
    this.owner.disconnect();
    const trigger = event.currentTarget as HTMLButtonElement;
    const controller = new AbortController();
    this.opened = { trigger, controller, draft: new Set(this.options.selected) };
    this.owner.active = this;
    this.setValue(this.view());
    const panel = trigger.nextElementSibling as HTMLElement;
    if (this.options.appendTo) {
      let target: Element | null;
      try { target = document.querySelector(this.options.appendTo); }
      catch { target = null; }
      if (target) {
        const host = document.createElement("div");
        host.dataset.csdnTableFilter = "";
        const shadow = host.attachShadow({ mode: "open" });
        const source = trigger.getRootNode() as ShadowRoot;
        if (source.adoptedStyleSheets?.length) shadow.adoptedStyleSheets = [...source.adoptedStyleSheets];
        else source.querySelectorAll("style").forEach(style => shadow.append(style.cloneNode(true)));
        host.style.display = "contents";
        target.append(host);
        shadow.append(panel);
        controller.signal.addEventListener("abort", () => {
          // 关闭时先归还节点，后续模板更新仍由原表头管理。
          trigger.after(panel);
          host.remove();
        }, { once: true });
      }
    }
    panel.showPopover?.();
    const place = () => placePanel(panel, trigger.getBoundingClientRect(), this.options.column.filterPlacement || "bottom", 7);
    place();
    const capture = { capture: true, signal: controller.signal };
    const outside = (e: Event) => {
      const path = e.composedPath();
      if (!path.includes(trigger) && !path.includes(panel)) this.close();
    };
    document.addEventListener("pointerdown", outside, capture);
    document.addEventListener("click", outside, capture);
    document.addEventListener("focusin", outside, capture);
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        this.close(true);
      }
    }, capture);
    // 表格滚动发生在 Shadow DOM 内，滚动筛选选项时则保留浮层。
    trigger.getRootNode().addEventListener("scroll", outside, capture);
    window.addEventListener("scroll", outside, capture);
    window.addEventListener("resize", place, { signal: controller.signal });
    panel.querySelector<HTMLElement>("input:enabled, button:enabled")?.focus({ preventScroll: true });
  };

  private commit(values: unknown[]) {
    this.close(true);
    this.options.apply(values);
  }

  private view() {
    const { column, selected, icon } = this.options;
    const label = this.owner.t("table.filter", "筛选") + (column.label ?? column.title ?? key(column) ?? "");
    const draft = this.opened?.draft;
    const multiple = column.filterMultiple !== false;
    return html`<button type="button" class="filter-trigger ${selected.length ? "is-active" : ""}"
      aria-label=${label} aria-haspopup="dialog" aria-expanded=${!!draft}
      @click=${this.toggle}>${icon(!!draft)}</button>
      ${draft ? html`<div popover="manual" part="filter-panel" role="dialog" aria-label=${label}
        class="popup filter-panel ${column.filterClassName ?? ""}" @click=${stop} @contextmenu=${stop}>
        <div class="filter-options">
          ${multiple ? nothing : html`<button type="button" class="item filter-reset ${draft.size ? "" : "selected"}"
            @click=${() => this.commit([])}>${this.owner.t("table.clearFilter", "全部")}</button>`}
          ${column.filters.map((option: Row) => {
            const value = option.value;
            const text = option.text ?? option.label ?? value;
            const checked = draft.has(value);
            return multiple
              ? html`<label class="item filter-option"><input type="checkbox"
                  .checked=${checked} ?disabled=${option.disabled}
                  @change=${(e: Event) => {
                    if ((e.currentTarget as HTMLInputElement).checked) draft.add(value);
                    else draft.delete(value);
                    this.setValue(this.view());
                  }}>${text}</label>`
              : html`<button type="button" class="item filter-option ${checked ? "selected" : ""}"
                  aria-pressed=${checked} ?disabled=${option.disabled}
                  @click=${() => this.commit([value])}>${text}</button>`;
          })}
        </div>
        ${multiple ? html`<div class="filter-actions">
          <button type="button" class="filter-apply" ?disabled=${!draft.size}
            @click=${() => this.commit([...draft])}>${this.owner.t("table.confirmFilter", "筛选")}</button>
          <button type="button" class="filter-reset" @click=${() => this.commit([])}>${this.owner.t("table.resetFilter", "重置")}</button>
        </div>` : nothing}
      </div>` : nothing}`;
  }
}
const filterCell = directive(FilterCell);

export class TableFilter {
  readonly t: (key: string, fallback: string) => string;
  constructor(t: TableFilter["t"]) { this.t = t; }
  active?: FilterCell;
  disconnect() { this.active?.close(); }
  render(column: Row, selected: unknown[], icon: FilterOptions["icon"], apply: FilterOptions["apply"], appendTo: string): TemplateResult {
    return html`${filterCell(this, { column, selected, icon, apply, appendTo })}`;
  }
}
