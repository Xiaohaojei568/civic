import { renderIcon } from "../../icons/lit";
import { toRaw } from "@vue/reactivity";
import { CvElement, html, define, type Row, nothing } from "../../utils/CvElement";
import css from "./Table.css?inline";
class Table extends CvElement {
  protected styles = this.css(css);
  protected virtual = false;
  private start = 0;
  private key = "";
  private desc = false;
  private chosen = new Set<Row>();
  get selection() {
    return this.getSelectionRows();
  }
  set selection(rows: Row[]) {
    // Vue 的选中项可能是 Proxy，统一还原到当前数据源中的行对象。
    const byRaw = new Map(this.data.map((row) => [toRaw(row), row]));
    this.chosen = new Set(rows.map((row) => byRaw.get(toRaw(row)) ?? row));
    this.refresh();
  }
  private observer = new MutationObserver(() => this.refresh());
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["prop", "label", "sortable", "type", "width"],
    });
  }
  disconnectedCallback() {
    this.observer.disconnect();
    super.disconnectedCallback();
  }
  clearSelection() {
    this.chosen.clear();
    this.refresh();
    this.emit("selection-change", []);
  }
  getSelectionRows() {
    return [...this.chosen];
  }
  private toggle(row: Row) {
    if (this.chosen.has(row)) this.chosen.delete(row);
    else this.chosen.add(row);
    this.refresh();
    this.emit("selection-change", this.getSelectionRows());
  }
  scrollToRow(index: number) {
    const wrap = this.shadowRoot?.querySelector(".scroll");
    if (wrap) wrap.scrollTop = Math.max(0, index) * Math.max(24, this.num("row-height", 42));
  }
  sort(key: string, order = "ascending") {
    this.desc = order === "descending";
    this.key = key;
    this.refresh();
    this.emit("sort-change", { prop: key, order });
  }
  private current?: Row;
  protected view() {
    const term = this.str("filter-text").trim().toLowerCase();
    const data = term
      ? this.data.filter((row) =>
          Object.values(row).some((value) => String(value).toLowerCase().includes(term)),
        )
      : this.data;
    let cols: Row[] = this.columns.length
      ? this.columns
      : Array.from(this.querySelectorAll("cv-table-column")).map((c) => ({
          prop: c.getAttribute("prop"),
          label: c.getAttribute("label"),
          sortable: c.hasAttribute("sortable"),
          type: c.getAttribute("type"),
          width: c.getAttribute("width"),
        }));
    if (!cols.length && data.length)
      cols = Object.keys(data[0]).map((prop) => ({ prop, label: prop }));
    const rows = this.key
      ? [...data].sort(
          (a, b) =>
            String(a[this.key]).localeCompare(String(b[this.key]), "zh-CN", { numeric: true }) *
            (this.desc ? -1 : 1),
        )
      : data;
    const h = Math.max(24, this.num("row-height", 42)),
      height = this.num("height", 310),
      start = this.virtual ? Math.min(this.start, Math.max(0, rows.length - 1)) : 0,
      end = this.virtual ? Math.min(rows.length, start + Math.ceil(height / h) + 6) : rows.length;
    const allSelected = !!rows.length && rows.every((r) => this.chosen.has(r));
    const someSelected = !allSelected && rows.some((row) => this.chosen.has(row));
    const space = (n: number) =>
      n > 0
        ? html`<tr aria-hidden="true">
            <td style="height:${n * h}px;padding:0;border:0" colspan=${cols.length}></td>
          </tr>`
        : null;
    return html`<div
      class="scroll"
      part="wrap"
      style="max-height:${
        this.virtual || this.hasAttribute("height") ? height + "px" : "none"
      };--row-height:${h}px"
      @scroll=${(e: Event) => {
        if (this.virtual) {
          this.start = Math.max(0, Math.floor((e.currentTarget as HTMLElement).scrollTop / h) - 3);
          this.refresh();
        }
      }}
    >
      <table aria-rowcount=${rows.length}>
        <thead>
          <tr>
            ${cols.map((c) => {
              const key = c.prop ?? c.dataKey ?? c.key;
              return html`<th style="width:${Number(c.width) ? c.width + "px" : c.width || "auto"}">
                ${
                  c.type === "selection"
                    ? html`<input
                      aria-label="全选"
                      type="checkbox"
                      .checked=${allSelected}
                      .indeterminate=${someSelected}
                      ?disabled=${!rows.length || this.disabled}
                      @change=${(e: Event) => {
                        for (const row of rows)
                          (e.target as HTMLInputElement).checked
                            ? this.chosen.add(row)
                            : this.chosen.delete(row);
                        this.emit("selection-change", this.getSelectionRows());
                        this.refresh();
                      }}
                    />`
                    : c.sortable
                      ? html`<button
                        @click=${() =>
                          this.sort(
                            key,
                            this.key === key && !this.desc ? "descending" : "ascending",
                          )}
                      >
                        ${c.label ?? c.title ?? key}
                        ${renderIcon(
                          this.key === key ? (this.desc ? "arrow-down" : "arrow-up") : "sort",
                        )}
                      </button>`
                      : (c.label ?? c.title ?? key)
                }
              </th>`;
            })}
          </tr>
        </thead>
        <tbody>
          ${space(start)}
          ${rows.slice(start, end).map(
            (row, i) =>
              html`<tr
                aria-rowindex=${i + start + 1}
                class=${this.chosen.has(row) || (this.has("highlight-current-row") && this.current === row) ? "chosen" : ""}
                @click=${() => {
                  if (this.has("highlight-current-row")) {
                    this.current = row;
                    this.refresh();
                  }
                  this.emit("row-click", row);
                }}
              >
                ${cols.map((c) => {
                  const val = row[c.prop ?? c.dataKey ?? c.key];
                  return html`<td title=${this.has("show-overflow-tooltip") && val != null ? String(val) : nothing}>
                    ${
                      c.type === "index"
                        ? start + i + 1
                        : c.type === "selection"
                          ? html`<input
                            type="checkbox"
                            aria-label="选择第 ${start + i + 1} 行"
                            .checked=${this.chosen.has(row)}
                            ?disabled=${this.disabled}
                            @change=${() => this.toggle(row)}
                          />`
                          : c.formatter
                            ? c.formatter(row, c, val, start + i)
                            : val
                    }
                  </td>`;
                })}
              </tr>`,
          )}${space(rows.length - end)}
          ${
            !rows.length
              ? html`<tr>
                <td colspan=${cols.length || 1} class="muted">
                  ${this.str("empty-text", "暂无数据")}
                </td>
              </tr>`
              : null
          }
        </tbody>
      </table>
    </div>`;
  }
}
define(
  "table",
  Table,
  "filter-text show-overflow-tooltip highlight-current-row row-height empty-text stripe border",
);
define(
  "table-v2",
  class extends Table {
    protected virtual = true;
  },
  "filter-text show-overflow-tooltip highlight-current-row row-height empty-text",
);
class Pagination extends CvElement {
  protected styles = this.css(
    `:host{display:inline-block}.row{gap:6px}.btn{padding:0 10px;min-width:var(--height)}cv-select{width:118px}`,
  );
  get currentPage() {
    return Number(this.value || this.num("current-page", 1));
  }
  set currentPage(n: number) {
    this.value = n;
  }
  get pageSize() {
    return this.num("page-size", 10);
  }
  set pageSize(n: number) {
    this.setAttribute("page-size", String(n));
  }
  protected changed(key: string, value: string | null) {
    if (key === "current-page") this.value = Number(value ?? 1);
  }
  protected view() {
    const total = this.num("total", 0),
      count = Math.max(1, this.num("page-count", Math.ceil(total / Math.max(this.pageSize, 1))));
    if (this.has("hide-on-single-page") && count <= 1) return html``;
    const limit = Math.max(5, Math.min(21, Math.floor(this.num("pager-count", 7) / 2) * 2 + 1));
    const page = Math.max(1, Math.min(count, this.currentPage));
    const go = (n: number) => {
      if (n < 1 || n > count || this.disabled) return;
      this.commit(n);
      this.emit("current-change", n);
    };
    const pages = new Set([1, count]);
    for (
      let i = Math.max(2, Math.min(count - limit + 2, page - Math.floor((limit - 2) / 2)));
      i <= Math.min(count - 1, Math.max(limit - 1, page + Math.floor((limit - 2) / 2)));
      i++
    )
      pages.add(i);
    return html`<div class="row ${this.size}">
      ${this.str("layout", "prev,pager,next")
        .split(",")
        .map((k) => {
          switch (k.trim()) {
            case "total":
              return "共 " + total + " 条";
            case "sizes":
              return html`<cv-select aria-label="每页条数" ?disabled=${this.disabled}
                .options=${this.read("page-sizes", [10, 20, 50, 100]).map((s: number) => ({ value: s, label: s + " 条/页" }))}
                .value=${this.pageSize}
                @change=${(e: CustomEvent<number>) => {
                  e.stopPropagation();
                  this.pageSize = e.detail;
                  this.emit("size-change", this.pageSize);
                  go(1);
                }}></cv-select>`;
            case "prev":
            case "next": {
              const prev = k.trim() === "prev";
              return html`<button
                class="btn"
                aria-label=${prev ? "上一页" : "下一页"}
                ?disabled=${this.disabled || (prev ? page === 1 : page === count)}
                @click=${() => go(page + (prev ? -1 : 1))}
              >
                ${renderIcon(prev ? "arrow-left" : "arrow-right")}
              </button>`;
            }
            case "pager":
              return [...pages]
                .sort((a, b) => a - b)
                .map(
                  (n, i, arr) =>
                    html`${n - arr[i - 1] > 1 ? "…" : null}<button
                        class="btn ${n === page ? "primary" : ""}"
                        ?disabled=${this.disabled}
                        @click=${() => go(n)}
                      >
                        ${n}
                      </button>`,
                );
            case "jumper":
              return html`<input
                aria-label="跳转页"
                style="width:72px"
                type="number"
                min="1"
                max=${count}
                .value=${String(page)}
                @change=${(e: Event) => go(+(e.target as HTMLInputElement).value)}
              />`;
          }
        })}
    </div>`;
  }
}
define(
  "pagination",
  Pagination,
  "pager-count hide-on-single-page total page-size current-page page-count page-sizes layout",
);

declare global {
  interface HTMLElementTagNameMap {
    "cv-table": Table;
    "cv-table-v2": Table;
    "cv-pagination": Pagination;
  }
}
