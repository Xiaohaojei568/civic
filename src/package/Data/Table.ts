import { Directive, directive, type ElementPart } from "lit-html/directive.js";
import { repeat } from "lit-html/directives/repeat.js";
import { renderIcon } from "../../icons/lit";
import { treeSelection } from "../../utils/treeSelection";
import { getColumnSlots } from "../../utils/columnSlots";
import { TableFilter } from "./TableFilter";
import { TableTooltip } from "./TableTooltip";
import { toRaw } from "@vue/reactivity";
import { CsdnElement, html, define, type Row, nothing } from "../../utils/CsdnElement";
import css from "./Table.css?inline";
type RowContext = { row: Row; rowIndex: number };
type CellContext = RowContext & { column: Row; columnIndex: number };
const columnSlots = Symbol("columnSlots");
const flexibleHosts = new WeakMap<HTMLElement, { count: number; width: string }>();
function overflowOption(column: Element) {
  const option = column.getAttribute("show-overflow-tooltip");
  if (option == null) return undefined;
  if (option.startsWith("{")) {
    try { return JSON.parse(option); } catch { return false; }
  }
  return option !== "false";
}
type Column = Row & { [columnSlots]?: ReturnType<typeof getColumnSlots> };
type HeaderCell = { column: Column; columnIndex: number; colspan: number; rowspan: number };
type HeaderRow = { row: Row[]; rowIndex: number };
type HeaderContext = HeaderRow & { column: Row; columnIndex: number };
type VirtualHeader = HeaderRow & { columns: Row[]; headerIndex: number };
type VirtualRow = RowContext & { rowData: Row; rowKey: unknown; columns: Row[] };
type ColumnContext = { column: Row; columnIndex: number };
type VirtualCell = VirtualRow & ColumnContext & { cellData: unknown };
type Getter<C, V> = V | ((context: C) => V);
type RowHandlers = Record<string, (context: VirtualRow & { event: Event }) => void>;
function resolve<C, V>(value: Getter<C, V>, ctx: C): V {
  return typeof value === "function" ? (value as (ctx: C) => V)(ctx) : value;
}
function classNames(...items: unknown[]): string {
  return items.map(item => Array.isArray(item) ? classNames(...item) :
    item && typeof item === "object" ? Object.keys(item).filter(key => (item as Row)[key]).join(" ") :
    typeof item === "string" ? item : "").filter(Boolean).join(" ");
}
// 虚拟滚动会复用 tr/td。每次只保留当前行声明的附加属性和事件，内置事件仍由模板管理。
const extraProps = directive(class extends Directive {
  private attributes = new Set<string>();
  private listeners = new Map<string, ((e: Event) => void)[]>();
  render(_props?: Row, _handlers?: RowHandlers, _ctx?: VirtualRow) { return nothing; }
  update(part: ElementPart, [props, handlers, ctx]: [Row?, RowHandlers?, VirtualRow?]) {
    const el = part.element;
    if (!handlers && !this.attributes.size && !this.listeners.size && !Object.keys(props ?? {}).length) return nothing;
    const attrs = new Set<string>(), events = new Map<string, ((e: Event) => void)[]>();
    const listen = (key: string, fn: (e: Event) => void) => {
      const type = key.replace(/^on[A-Z]/, s => s[2]).toLowerCase();
      if (!/^[a-z][a-z0-9-]*$/.test(type)) return;
      if (!events.has(type)) events.set(type, []);
      events.get(type)!.push(fn);
    };
    for (const [key, value] of Object.entries(props ?? {})) {
      if (el.localName === "td" && key === "title") continue;
      if (typeof value === "function" && /^on[A-Z]/.test(key)) {
        listen(key, value as (event: Event) => void);
      } else if (/^(?:id|role|title|tabindex|tabIndex|scope|dir|lang|data-[\w-]+|aria-[\w-]+)$/.test(key) &&
          !["aria-rowindex", "aria-sort", "data-even"].includes(key) && value != null) {
        const attr = key.toLowerCase();
        attrs.add(attr);
        el.setAttribute(attr, String(value));
      }
    }
    if (ctx && handlers) for (const [key, handler] of Object.entries(handlers)) {
      if (typeof handler === "function") listen(key, event => handler({ ...ctx, event }));
    }
    for (const key of this.attributes) if (!attrs.has(key)) el.removeAttribute(key);
    for (const key of this.listeners.keys()) if (!events.has(key)) el.removeEventListener(key, this);
    for (const key of events.keys()) if (!this.listeners.has(key)) el.addEventListener(key, this);
    this.listeners = events;
    this.attributes = attrs;
    return nothing;
  }
  handleEvent(event: Event) {
    this.listeners.get(event.type)?.forEach(listener => listener(event));
  }
});
type LoadRows = (
  row: Row,
  treeNode: { level: number; expanded: boolean; loading: boolean; loaded: boolean },
  resolve: (children: Row[]) => void,
) => void | Row[] | Promise<void | Row[]>;
type Style = Record<string, string | number>;
type ViewRows = {
  rows: Row[];
  levels: Map<Row, number>;
  enabled: Row[];
  selectable: Set<Row>;
  byKey: Map<unknown, Row>;
  expandable: Set<Row>;
  all: Row[];
};
const collator = new Intl.Collator("zh-CN", { numeric: true });
const field = (row: Row, key: string) =>
  key && !(key in row) && key.includes(".") ? key.split(".").reduce((o, k) => o?.[k], row) : row[key];
const prop = (c: Row) => String(c.prop ?? c.property ?? c.dataKey ?? c.key ?? "");
const filterKey = (c: Row) => c.columnKey ?? prop(c);
const length = (n: unknown) => !n ? "auto" : Number(n) ? n + "px" : String(n);
const cssText = (style?: Style | string) => typeof style === "string" ? style :
  Object.entries(style ?? {}).map(([key, val]) => key.replace(/[A-Z]/g, ch => "-" + ch.toLowerCase()) + ":" + val).join(";");

// 树状数组只保存实测高度相对估算值的差额。定位与更新均为 O(log n)，固定行高无需分配数组。
class RowOffsets {
  private deltas?: Float64Array;
  readonly rows: Row[];
  readonly estimate: number;
  constructor(rows: Row[], estimate: number, dynamic: boolean) {
    this.rows = rows;
    this.estimate = estimate;
    if (dynamic) this.deltas = new Float64Array(rows.length + 1);
  }
  top(index: number) {
    let y = index * this.estimate;
    if (this.deltas) for (let i = index; i > 0; i -= i & -i) y += this.deltas[i];
    return y;
  }
  index(y: number) {
    const last = Math.max(0, this.rows.length - 1);
    if (!this.deltas) return Math.min(last, Math.max(0, Math.floor(y / this.estimate)));
    let at = 0, delta = 0;
    for (let bit = 2 ** Math.floor(Math.log2(last || 1)); bit; bit >>= 1) {
      const next = at + bit;
      if (next <= last && next * this.estimate + delta + this.deltas[next] <= y) {
        at = next;
        delta += this.deltas[next];
      }
    }
    return at;
  }
  measure(index: number, height: number) {
    if (!this.deltas || !height || index < 0 || index >= this.rows.length) return false;
    const change = height - (this.top(index + 1) - this.top(index));
    if (Math.abs(change) < .01) return false;
    for (let i = index + 1; i < this.deltas.length; i += i & -i) this.deltas[i] += change;
    return true;
  }
}
type ScrollStrategy = "auto" | "start" | "center" | "end" | "smart";
type RowRange = { rowCacheStart: number; rowStartIndex: number; rowStopIndex: number; rowCacheEnd: number };

class Table extends CsdnElement {
  protected styles = this.css(css);
  protected virtual = false;
  private offsets?: RowOffsets;
  private lastRange?: RowRange;
  private pendingRange?: RowRange;
  private resizeObserver?: ResizeObserver;
  private observed = new Set<Element>();
  private scheduled = false;
  private lastWidth = 0;
  private alignRow?: { index: number; strategy: ScrollStrategy; top: number };
  private scrollEnd?: number;
  private key = "";
  private desc = false;
  get sortState(): Record<string, "asc" | "desc" | null> | undefined {
    const state = this.read("sort-state", undefined);
    return this.virtual && state && typeof state === "object" ? state : undefined;
  }
  set sortState(value: Table["sortState"]) { this.write("sort-state", value); }
  get fit() { return this.str("fit") !== "false"; }
  set fit(value: boolean) { this.setAttribute("fit", String(value !== false)); }
  get footerHeight() { return this.virtual ? Math.max(0, this.num("footer-height", 0)) : 0; }
  set footerHeight(value: number) { this.setAttribute("footer-height", String(value)); }
  get hScrollbarSize() { return Math.max(0, this.num("h-scrollbar-size", 6)); }
  set hScrollbarSize(value: number) { this.setAttribute("h-scrollbar-size", String(value)); }
  get vScrollbarSize() { return Math.max(0, this.num("v-scrollbar-size", 6)); }
  set vScrollbarSize(value: number) { this.setAttribute("v-scrollbar-size", String(value)); }
  private sortKey(column: Row) {
    return this.virtual && column.key != null ? String(column.key) : prop(column);
  }
  private sortDirection(column: Row) {
    const key = this.sortKey(column);
    const state = this.sortState;
    if (state) return state[key] === "desc" ? "descending" : state[key] === "asc" ? "ascending" : null;
    return this.key && this.key === key ? (this.desc ? "descending" : "ascending") : null;
  }
  private chosen = new Set<Row>();
  private partial = new Set<Row>();
  private expanded = new Set<unknown>();
  private closed = new Set<unknown>();
  private snapshot?: ViewRows;
  private filters = new Map<string, unknown[]>();
  private filterPanel = new TableFilter((key, fallback) => this.t(key, fallback));
  private tooltip = new TableTooltip();
  private flexParent?: HTMLElement;
  private syncParent(next?: HTMLElement) {
    if (next === this.flexParent) return;
    const previous = this.flexParent;
    if (previous) {
      const state = flexibleHosts.get(previous)!;
      if (--state.count === 0) {
        if (previous.style.minWidth === "0px") previous.style.minWidth = state.width;
        flexibleHosts.delete(previous);
      }
    }
    if (next) {
      const state = flexibleHosts.get(next) ?? { count: 0, width: next.style.minWidth };
      state.count++;
      flexibleHosts.set(next, state);
      next.style.minWidth = "0px";
    }
    this.flexParent = next;
  }
  private lazyChildren = new WeakMap<Row, Row[]>();
  private pending = new WeakMap<Row, symbol>();
  private resized = new Map<string, number>();
  private reserved = new Map<unknown, Row>();
  get headerClass(): Getter<VirtualHeader, string> { return this.read("header-class"); }
  set headerClass(value: Table["headerClass"]) { this.write("header-class", value); }
  get headerProps(): Getter<VirtualHeader, Row> { return this.read("header-props", {}); }
  set headerProps(value: Table["headerProps"]) { this.write("header-props", value); }
  get headerCellProps(): Getter<VirtualHeader & ColumnContext, Row> { return this.read("header-cell-props", {}); }
  set headerCellProps(value: Table["headerCellProps"]) { this.write("header-cell-props", value); }
  get rowClass(): Getter<VirtualRow, string> { return this.read("row-class"); }
  set rowClass(value: Table["rowClass"]) { this.write("row-class", value); }
  get rowProps(): Getter<VirtualRow, Row> { return this.read("row-props", {}); }
  set rowProps(value: Table["rowProps"]) { this.write("row-props", value); }
  get cellProps(): Getter<VirtualCell, Row> { return this.read("cell-props", {}); }
  set cellProps(value: Table["cellProps"]) { this.write("cell-props", value); }
  get rowEventHandlers(): RowHandlers | undefined { return this.read("row-event-handlers", undefined); }
  set rowEventHandlers(value: RowHandlers | undefined) { this.write("row-event-handlers", value); }
  get dataGetter(): ((context: VirtualRow & ColumnContext & { dataKey: string }) => unknown) | undefined {
    return this.read("data-getter", undefined);
  }
  set dataGetter(value: Table["dataGetter"]) { this.write("data-getter", value); }
  get fixedData(): Row[] {
    const rows = this.read("fixed-data", []);
    return Array.isArray(rows) ? rows : [];
  }
  set fixedData(value: Row[]) { this.write("fixed-data", Array.isArray(value) ? value : []); }
  get load(): LoadRows | undefined { return this.read("load") || undefined; }
  set load(fn: LoadRows | undefined) { this.write("load", fn); }
  get headerRowClassName(): ((context: HeaderRow) => string) | undefined { return this.read("headerRowClassName") || undefined; }
  set headerRowClassName(fn: Table["headerRowClassName"]) { this.write("headerRowClassName", fn); }
  get headerRowStyle(): ((context: HeaderRow) => Style) | undefined { return this.read("headerRowStyle") || undefined; }
  set headerRowStyle(fn: Table["headerRowStyle"]) { this.write("headerRowStyle", fn); }
  get headerCellClassName(): ((context: HeaderContext) => string) | undefined { return this.read("headerCellClassName") || undefined; }
  set headerCellClassName(fn: Table["headerCellClassName"]) { this.write("headerCellClassName", fn); }
  get headerCellStyle(): ((context: HeaderContext) => Style) | undefined { return this.read("headerCellStyle") || undefined; }
  set headerCellStyle(fn: Table["headerCellStyle"]) { this.write("headerCellStyle", fn); }
  get rowClassName(): ((context: RowContext) => string) | undefined { return this.read("rowClassName") || undefined; }
  set rowClassName(fn: Table["rowClassName"]) { this.write("rowClassName", fn); }
  get rowStyle(): ((context: RowContext) => Style) | undefined { return this.read("rowStyle") || undefined; }
  set rowStyle(fn: Table["rowStyle"]) { this.write("rowStyle", fn); }
  get cellClassName(): ((context: CellContext) => string) | undefined { return this.read("cellClassName") || undefined; }
  set cellClassName(fn: Table["cellClassName"]) { this.write("cellClassName", fn); }
  get cellStyle(): ((context: CellContext) => Style) | undefined { return this.read("cellStyle") || undefined; }
  set cellStyle(fn: Table["cellStyle"]) { this.write("cellStyle", fn); }
  get rowExpandable(): ((row: Row, index: number) => boolean) | undefined { return this.read("rowExpandable") || undefined; }
  set rowExpandable(fn: Table["rowExpandable"]) { this.write("rowExpandable", fn); }
  get summaryMethod(): ((context: { columns: Row[]; data: Row[] }) => unknown[]) | undefined { return this.read("summaryMethod") || undefined; }
  set summaryMethod(fn: Table["summaryMethod"]) { this.write("summaryMethod", fn); }
  get spanMethod(): ((context: CellContext) => [number, number] | { rowspan: number; colspan: number }) | undefined { return this.read("spanMethod") || undefined; }
  set spanMethod(fn: Table["spanMethod"]) { this.write("spanMethod", fn); }
  get tooltipFormatter(): ((context: { row: Row; column: Row; cellValue: unknown }) => string) | undefined { return this.read("tooltipFormatter") || undefined; }
  set tooltipFormatter(fn: Table["tooltipFormatter"]) { this.write("tooltipFormatter", fn); }
  get rowKey(): string | ((row: Row) => unknown) { return this.read("row-key", "id"); }
  set rowKey(value: string | ((row: Row) => unknown)) { this.write("row-key", value ?? "id"); }
  private get childKey() { return this.read("tree-props", {}).children ?? "children"; }
  private childrenOf(row: Row): Row[] {
    const children = this.lazyChildren.get(toRaw(row)) ?? row[this.childKey];
    return Array.isArray(children) ? children : [];
  }
  private canLoad(row: Row) {
    return this.has("lazy") && typeof this.load === "function" && !this.lazyChildren.has(toRaw(row)) &&
      !this.childrenOf(row).length && !!row[this.read("tree-props", {}).hasChildren ?? "hasChildren"];
  }
  private loadChildren(row: Row, level: number) {
    const raw = toRaw(row), key = this.rowId(row);
    if (!this.canLoad(row) || this.pending.has(raw) || !this.load) return;
    const token = Symbol();
    this.pending.set(raw, token);
    this.refresh();
    // 重新加载数据、重复回调或手动替换子行后，丢弃旧请求的结果。
    const finish = (children?: Row[], error?: unknown) => {
      if (this.pending.get(raw) !== token) return;
      this.pending.delete(raw);
      const current = this.inspect().byKey.get(key);
      if (!current || toRaw(current) !== raw) return;
      if (!Array.isArray(children)) {
        this.closed.add(key);
        this.expanded.delete(key);
        this.doLayout();
        this.emit("load-error", { row, error });
        return;
      }
      this.replaceLazyChildren(current, children);
    };
    try {
      const result = this.load(row, { level, expanded: true, loading: true, loaded: false }, children => finish(children));
      if (Array.isArray(result)) finish(result);
      else if (result) void result.then(rows => { if (rows) finish(rows); }, error => finish(undefined, error));
    } catch (error) {
      finish(undefined, error);
    }
  }
  private replaceLazyChildren(row: Row, children: Row[]) {
    this.pending.delete(toRaw(row));
    this.lazyChildren.set(toRaw(row), children);
    this.snapshot = undefined;
    if (this.chosen.size) this.selection = this.getSelectionRows();
    else this.refresh();
  }
  private rowId(row: Row) {
    const key = this.rowKey;
    return (typeof key === "function" ? key(row) : field(row, key)) ?? toRaw(row);
  }
  private isExpanded(row: Row) {
    const key = this.rowId(row);
    return this.expanded.has(key) || (!this.closed.has(key) && (this.has("default-expand-all") ||
      this.read("expand-row-keys", this.read("expanded-row-keys", this.read("default-expanded-row-keys", []))).includes(key)));
  }
  get columns(): Row[] { return this.columnDefs(); }
  set columns(value: Row[]) { super.columns = value; }
  private columnTree(): Row[] {
    const array = (node: Element, key: string) => {
      const raw = node.getAttribute(key);
      if (!raw) return;
      try {
        const list = JSON.parse(raw);
        return Array.isArray(list) ? list : undefined;
      } catch { return; }
    };
    const fromDOM = (parent: Element): Row[] => Array.from(parent.children)
      .filter(c => c.localName === "csdn-table-column").map(c => ({
        [columnSlots]: getColumnSlots(c),
        children: fromDOM(c), resizable: c.getAttribute("resizable") !== "false",
        prop: c.getAttribute("prop") ?? c.getAttribute("property"), label: c.getAttribute("label"),
        sortable: c.getAttribute("sortable") === "custom" ? "custom" : c.hasAttribute("sortable") && c.getAttribute("sortable") !== "false",
        type: c.getAttribute("type"), width: c.getAttribute("width"), minWidth: c.getAttribute("min-width"),
        align: c.getAttribute("align"), headerAlign: c.getAttribute("header-align"),
        className: c.getAttribute("class-name"), labelClassName: c.getAttribute("label-class-name"),
        fixed: c.hasAttribute("fixed") ? c.getAttribute("fixed") || "left" : undefined,
        showOverflowTooltip: overflowOption(c), columnKey: c.getAttribute("column-key"),
        sortBy: (c as Row).sortBy ?? array(c, "sort-by") ?? c.getAttribute("sort-by"),
        sortOrders: array(c, "sort-orders"), sortMethod: (c as Row).sortMethod,
        index: (c as Row).index ?? (c.hasAttribute("index") ? Number(c.getAttribute("index")) : undefined),
        reserveSelection: c.hasAttribute("reserve-selection") && c.getAttribute("reserve-selection") !== "false",
        selectable: (c as Row).selectable, filterMethod: (c as Row).filterMethod,
        filters: array(c, "filters"), filteredValue: array(c, "filtered-value"),
        filterMultiple: c.getAttribute("filter-multiple") !== "false",
        filterPlacement: c.getAttribute("filter-placement"), filterClassName: c.getAttribute("filter-class-name"),
        formatter: (c as Row).formatter, tooltipFormatter: (c as Row).tooltipFormatter,
        cellRenderer: (c as Row).cellRenderer, renderHeader: (c as Row).renderHeader,
        renderExpand: (c as Row).renderExpand, renderFilterIcon: (c as Row).renderFilterIcon,
    }));
    const cols = super.columns.length ? super.columns : fromDOM(this);
    return cols.length ? cols :
      Object.keys(this.data[0] ?? {}).filter(k => k !== this.childKey).map(prop => ({ prop, label: prop }));
  }
  private columnDefs() { return this.headerLayout().cols; }
  private columnId(col: Row, index: number) { return filterKey(col) || col.type + "-" + index; }
  private headerLayout() {
    const cols: Column[] = [], headers: HeaderCell[][] = [];
    const visit = (column: Row, depth: number, fixed?: string | boolean) => {
      if (column.hidden) return;
      const columnIndex = cols.length;
      const side = column.fixed ?? fixed;
      const group = column.children?.length;
      if (group) {
        for (const child of column.children) visit(child, depth + 1, side);
        if (cols.length === columnIndex) return;
      }
      const width = this.resized.get(this.columnId(column, columnIndex));
      const c = side !== column.fixed || width ? { ...column, fixed: side, width: width ?? column.width } : column;
      if (!group) cols.push(c);
      (headers[depth] ??= []).push({ column: c, columnIndex, colspan: cols.length - columnIndex, rowspan: 1 });
    };
    const tree = this.columnTree();
    const order = (column: Row) => column.fixed === "right" ? 2 : column.fixed ? 0 : 1;
    const ordered = this.virtual ? [...tree].sort((a, b) => order(a) - order(b)) : tree;
    for (const column of ordered) visit(column, 0);
    headers.forEach((cells, depth) => {
      for (const cell of cells) if (!cell.column.children?.length) cell.rowspan = headers.length - depth;
    });
    return { cols, headers };
  }
  // 建立行索引和可见范围。虚拟表格滚动时复用索引，不再逐行重新查找位置。
  private inspect(): ViewRows {
    if (this.snapshot) return this.snapshot;
    const cols = this.columnDefs();
    const sortColumn = cols.find(c => this.sortKey(c) === this.key);
    const choose = cols.find(c => c.type === "selection")?.selectable;
    const filters = cols.filter(c => this.filterValues(c).length);
    const term = this.str("filter-text").trim().toLowerCase();
    const compare = (a: Row, b: Row) => {
      const sign = this.desc ? -1 : 1;
      if (sortColumn?.sortMethod) return sign * sortColumn.sortMethod(a, b);
      const keys = sortColumn?.sortBy ?? (sortColumn ? prop(sortColumn) : this.key);
      for (const key of Array.isArray(keys) ? keys : [keys]) {
        const read = (row: Row) => typeof key === "function" ? key(row) : field(row, key);
        const x = read(a), y = read(b);
        const diff = typeof x === "number" && typeof y === "number" ? x - y : collator.compare(String(x ?? ""), String(y ?? ""));
        if (diff) return sign * diff;
      }
      return 0;
    };
    const rows: Row[] = [], all: Row[] = [], enabled: Row[] = [];
    const levels = new Map<Row, number>(), byKey = new Map<unknown, Row>();
    const expandable = new Set<Row>(), selectable = new Set<Row>();
    const nested = new Map<Row, Row[]>(), hasDetail = cols.some(c => c.type === "expand");
    const visit = (source: Row[], matchParent = false): Row[] => {
      const kept: Row[] = [];
      for (const row of source) {
        const index = all.length;
        all.push(row);
        byKey.set(this.rowId(row), row);
        if (!choose || choose(row, index)) selectable.add(row);
        const matches = (matchParent || !term || Object.keys(row).some(k =>
          k !== this.childKey && String(row[k]).toLowerCase().includes(term))) &&
          filters.every(c => this.filterValues(c).some(value => c.filterMethod
            ? c.filterMethod(value, row, c) : value === field(row, prop(c))));
        const children = this.childrenOf(row);
        const subtree = children.length ? visit(children, matches) : undefined;
        if ((children.length || hasDetail || this.canLoad(row)) && (!this.rowExpandable || this.rowExpandable(row, index))) expandable.add(row);
        if (subtree?.length) nested.set(row, subtree);
        if (matches || subtree?.length) kept.push(row);
        if (matches && selectable.has(row)) enabled.push(row);
      }
      if (this.key && !this.sortState && sortColumn?.sortable !== "custom") kept.sort(compare);
      return kept;
    };
    const visible = (row: Row, depth: number) => {
      levels.set(row, depth);
      rows.push(row);
      if (!expandable.has(row)) return;
      const open = this.isExpanded(row);
      if (open && this.canLoad(row) && !this.pending.has(toRaw(row))) {
        queueMicrotask(() => {
          if (this.isConnected && this.resolveRow(row) === row && this.isExpanded(row)) this.loadChildren(row, depth);
        });
      }
      if (open || term || filters.length) nested.get(row)?.forEach(r => visible(r, depth + 1));
    };
    visit(this.data).forEach(row => visible(row, 0));
    return this.snapshot = { rows, levels, enabled, selectable, byKey, expandable, all };
  }
  private filterValues(column: Row): unknown[] {
    return this.filters.get(filterKey(column)) ?? column.filteredValue ?? [];
  }
  private resolveRow(row: Row) { return this.inspect().byKey.get(this.rowId(row)); }
  private selectable(row: Row) { return this.inspect().selectable.has(row); }
  private reconcile(change?: {id: Row; checked: boolean}, ignoreSelectable = false) {
    const { checked, half } = treeSelection(this.data, row => row, this.chosen,
      !!this.read("tree-props", {}).checkStrictly, change, row => this.childrenOf(row),
      row => !ignoreSelectable && !this.selectable(row));
    this.chosen = checked as Set<Row>;
    this.partial = half as Set<Row>;
    this.refresh();
  }
  protected changed(name: string) {
    this.snapshot = undefined;
    this.tooltip.close();
    if (name === "flexible" && this.isConnected)
      this.syncParent(this.has("flexible") ? this.parentElement ?? undefined : undefined);
    if (name === "default-sort" || name === "sort-by") {
      const sort = this.read(name, {});
      this.key = String(sort.prop ?? sort.key ?? "");
      this.desc = ["descending", "desc"].includes(sort.order);
    }
    if (name === "expand-row-keys" || name === "expanded-row-keys") {
      this.closed.clear();
      this.expanded.clear();
    }
    if (name === "filter-text") {
      this.setScrollTop(0);
    }
    if (["data", "columns", "row-key", "tree-props"].includes(name)) {
      if (this.chosen.size || this.partial.size || this.reserved.size) this.selection = this.getSelectionRows();
      if (this.current) this.current = this.resolveRow(this.current);
    }
    if (name === "current-row-key" || (name === "data" && this.hasAttribute("current-row-key"))) {
      this.current = this.inspect().all.find(r => String(this.rowId(r)) === this.str("current-row-key"));
    }
  }
  getHalfSelectionRows() { return [...this.partial]; }
  toggleRowSelection(row: Row, selected?: boolean, ignoreSelectable = true) {
    const target = this.resolveRow(row);
    if (!target || (!ignoreSelectable && !this.selectable(target))) return;
    this.reconcile({ id: target, checked: selected ?? !this.chosen.has(target) }, ignoreSelectable);
    this.emit("selection-change", this.getSelectionRows());
  }
  toggleAllSelection() {
    const rows = this.inspect().enabled;
    const select = this.str("select-on-indeterminate") === "false"
      ? !rows.some(r => this.chosen.has(r)) : !rows.every(r => this.chosen.has(r));
    if (!select && !this.read("tree-props", {}).checkStrictly)
      for (const row of this.chosen) if (this.childrenOf(row).length) this.chosen.delete(row);
    for (const row of rows) select ? this.chosen.add(row) : this.chosen.delete(row);
    this.reconcile();
    this.emit("selection-change", this.getSelectionRows());
    this.emit("select-all", this.getSelectionRows());
  }
  toggleRowExpansion(row: Row, expanded = !this.isExpanded(row)) {
    const target = this.resolveRow(row);
    if (!target || !this.inspect().expandable.has(target)) return;
    const key = this.rowId(row);
    if (expanded) { this.expanded.add(key); this.closed.delete(key); }
    else { this.expanded.delete(key); this.closed.add(key); }
    this.doLayout();
    if (expanded) this.loadChildren(target, this.inspect().levels.get(target) ?? 0);
    const detail = !this.virtual && this.columnDefs().some(c => c.type === "expand");
    const expandedRows = detail ? this.inspect().rows.filter(r =>
      this.inspect().expandable.has(r) && this.isExpanded(r)) : undefined;
    this.emit("expand-change", { row: target, expanded, expandedRows });
    if (this.virtual) {
      this.emit("row-expand", { rowData: target, rowKey: key, expanded });
      this.emit("expanded-rows-change", this.inspect().all.filter(r => this.inspect().expandable.has(r) && this.isExpanded(r)).map(r => this.rowId(r)));
    }
  }
  updateKeyChildren(key: string | number, children: Row[]) {
    const row = this.inspect().byKey.get(key);
    if (!row) return;
    if (this.has("lazy")) { this.replaceLazyChildren(row, children); return; }
    const prop = this.childKey;
    const replace = (rows: Row[]): Row[] => rows.map(row => this.rowId(row) === key
      ? { ...row, [prop]: children } : this.childrenOf(row).length ? { ...row, [prop]: replace(row[prop]) } : row);
    this.data = replace(this.data);
  }
  setCurrentRow(row?: Row | null) {
    const old = this.current;
    this.current = row ? this.resolveRow(row) : undefined;
    if (old !== this.current) this.emit("current-change", { currentRow: this.current, oldCurrentRow: old });
    this.refresh();
  }
  clearSort() { this.key = ""; this.desc = false; this.doLayout(); }
  clearFilter(keys?: string[]) {
    this.filterPanel.disconnect();
    if (!keys?.length) this.removeAttribute("filter-text");
    for (const c of this.columnDefs()) {
      if (!keys?.length || keys.includes(filterKey(c))) this.filters.set(filterKey(c), []);
    }
    this.setScrollTop(0);
    this.doLayout();
  }
  doLayout() { this.snapshot = undefined; this.refresh(); }
  private get wrap() { return this.shadowRoot?.querySelector<HTMLElement>(".scroll"); }
  scrollTo(options?: (ScrollToOptions & { scrollTop?: number; scrollLeft?: number }) | number, y?: number) {
    if (!this.wrap) return;
    const pos = typeof options === "number" ? { left: options, top: y ?? 0 } : {
      top: options?.top ?? options?.scrollTop, left: options?.left ?? options?.scrollLeft, behavior: options?.behavior,
    };
    if (this.wrap.scrollTo && pos.behavior === "smooth") this.wrap.scrollTo(pos);
    else {
      if (pos.top != null) this.setScrollTop(pos.top);
      if (pos.left != null) this.setScrollLeft(pos.left);
    }
  }
  setScrollTop(top: number) {
    const wrap = this.wrap;
    if (!wrap || !Number.isFinite(top)) return;
    this.alignRow = undefined;
    const limit = this.virtual && this.offsets ? this.offsets.top(this.offsets.rows.length) - this.viewportSpace() : Infinity;
    wrap.scrollTop = Math.max(0, Math.min(limit, top));
    if (this.virtual) this.syncScroll();
  }
  setScrollLeft(left: number) { if (this.wrap && Number.isFinite(left)) this.wrap.scrollLeft = left; }
  scrollToLeft(left: number) { this.setScrollLeft(left); }
  scrollToTop(top: number) { this.setScrollTop(top); }
  get selection() {
    return this.getSelectionRows();
  }
  set selection(rows: Row[]) {
    // Vue 的选中项可能是 Proxy，统一还原到当前数据源中的行对象。
    const { byKey } = this.inspect();
    const reserve = this.columnDefs().some(c => c.type === "selection" && c.reserveSelection);
    this.reserved.clear();
    this.chosen = new Set();
    for (const row of rows) {
      const key = this.rowId(row);
      const current = byKey.get(key);
      if (current) this.chosen.add(current);
      else if (reserve) this.reserved.set(key, row);
    }
    this.reconcile();
  }
  private observer = new MutationObserver(records => {
    // 只在声明列发生变化时重排，忽略框架插入的传送锚点和普通插槽内容。
    if (records.some(record => record.type === "attributes"
      ? (record.target as Element).localName === "csdn-table-column"
      : [...record.addedNodes, ...record.removedNodes].some(node => node.nodeName === "CSDN-TABLE-COLUMN")))
      this.doLayout();
  });
  connectedCallback() {
    super.connectedCallback();
    if (this.has("flexible")) this.syncParent(this.parentElement ?? undefined);
    this.observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["reserve-selection", "resizable", "filters", "filtered-value", "filter-multiple", "filter-placement", "filter-class-name", "sort-orders", "prop", "property", "label", "sortable", "type", "width", "fixed", "min-width", "align", "header-align", "class-name", "label-class-name", "sort-by", "show-overflow-tooltip", "index", "column-key"],
    });
  }
  disconnectedCallback() {
    this.syncParent();
    this.tooltip.close();
    window.clearTimeout(this.scrollEnd);
    this.scrollEnd = undefined;
    this.filterPanel.disconnect();
    this.observer.disconnect();
    this.resizeObserver?.disconnect();
    this.observed.clear();
    this.pendingRange = this.lastRange = this.offsets = this.alignRow = undefined;
    this.lastWidth = 0;
    this.pending = new WeakMap();
    this.snapshot = undefined;
    super.disconnectedCallback();
  }
  clearSelection() {
    this.chosen.clear();
    this.reserved.clear();
    this.partial.clear();
    this.refresh();
    this.emit("selection-change", []);
  }
  getSelectionRows() {
    return [...this.chosen, ...this.reserved.values()];
  }
  get estimatedRowHeight() { return this.num("estimated-row-height", 0); }
  set estimatedRowHeight(value: number) {
    if (value > 0 && Number.isFinite(value)) this.setAttribute("estimated-row-height", String(value));
    else this.removeAttribute("estimated-row-height");
  }
  private get dynamicHeight() { return this.virtual && this.estimatedRowHeight > 0; }
  private positions(rows: Row[]) {
    if (this.offsets?.rows !== rows) {
      const estimate = this.dynamicHeight ? Math.max(24, this.estimatedRowHeight) : this.rowHeight;
      this.offsets = new RowOffsets(rows, estimate, this.dynamicHeight);
      this.alignRow = undefined;
    }
    return this.offsets;
  }
  private get viewportHeight() {
    return Math.max(1, Math.min(this.num("height", this.num("max-height", 310)), this.num("max-height", Infinity)));
  }
  private viewportSpace() {
    const wrap = this.wrap;
    const header = this.str("show-header") === "false" ? 0 :
      wrap?.querySelector("thead")?.offsetHeight || this.num("header-height", this.rowHeight);
    const footer = wrap?.querySelector("tfoot")?.offsetHeight || 0;
    const pinned = this.virtual && this.fixedData.length
      ? wrap?.querySelector<HTMLElement>("tbody.pinned")?.offsetHeight || this.fixedData.length * this.rowHeight : 0;
    return Math.max(1, (wrap?.clientHeight || this.viewportHeight) - header - footer - pinned - this.footerHeight);
  }
  private range(positions: RowOffsets): RowRange {
    const cache = Math.max(0, Math.floor(this.num("cache", 3)));
    const height = this.viewportSpace();
    const count = positions.rows.length;
    const y = Math.max(0, Math.min(this.wrap?.scrollTop || 0, positions.top(count) - height));
    const first = positions.index(y);
    const last = count ? positions.index(y + height - .01) : -1;
    return { rowCacheStart: Math.max(0, first - cache), rowStartIndex: first,
      rowStopIndex: last, rowCacheEnd: Math.min(count - 1, last + cache) };
  }
  private syncScroll() {
    if (!this.offsets) return;
    const prev = this.lastRange;
    const next = this.range(this.offsets);
    if (prev && next.rowCacheStart === prev.rowCacheStart && next.rowCacheEnd === prev.rowCacheEnd &&
        next.rowStartIndex === prev.rowStartIndex && next.rowStopIndex === prev.rowStopIndex) return;
    this.refresh();
  }
  private alignedTop(positions: RowOffsets, index: number, strategy: ScrollStrategy) {
    const start = positions.top(index), end = positions.top(index + 1);
    const y = this.wrap?.scrollTop ?? 0, space = this.viewportSpace();
    const total = positions.top(positions.rows.length);
    if (strategy === "smart") strategy = start > y + 2 * space || end < y - space ? "center" : "auto";
    const target = strategy === "auto" ? start < y ? start : end > y + space ? Math.min(start, end - space) : y :
      strategy === "center" ? (start + end - space) / 2 : strategy === "end" ? end - space : start;
    return Math.max(0, Math.min(total - space, target));
  }
  scrollToRow(index: number, strategy: ScrollStrategy = "start") {
    if (!this.wrap || !Number.isFinite(index)) return;
    const { rows } = this.inspect();
    if (!rows.length) return;
    index = Math.max(0, Math.min(rows.length - 1, Math.floor(index)));
    const pos = this.positions(rows);
    this.setScrollTop(this.alignedTop(pos, index, strategy));
    if (this.dynamicHeight) {
      this.alignRow = { index, strategy, top: this.wrap.scrollTop };
      this.scheduleMeasurement();
    }
  }
  private scheduleMeasurement() {
    if (this.scheduled) return;
    this.scheduled = true;
    queueMicrotask(() => {
      this.scheduled = false;
      const wrap = this.wrap;
      if (!this.isConnected || !wrap) return;
      const items = this.dynamicHeight
        ? Array.from(wrap.querySelectorAll<HTMLElement>("tbody tr[aria-rowindex],tbody .detail")) : [];
      if (typeof ResizeObserver !== "undefined") {
        this.resizeObserver ??= new ResizeObserver(() => this.scheduleMeasurement());
        const observed = new Set<Element>([wrap, ...items]);
        const header = wrap.querySelector("thead");
        if (header) observed.add(header);
        const pinned = wrap.querySelector<HTMLElement>("tbody.pinned");
        if (pinned) {
          observed.add(pinned);
          if (header?.offsetHeight) pinned.style.top = header.offsetHeight + "px";
        }
        for (const node of this.observed) if (!observed.has(node)) this.resizeObserver.unobserve(node);
        for (const node of observed) if (!this.observed.has(node)) this.resizeObserver.observe(node);
        this.observed = observed;
      }
      // 表格铺满容器时，浏览器会分配剩余列宽，固定列偏移需采用实际宽度。
      const columns = Array.from(wrap.querySelectorAll<HTMLElement>("col"));
      const widths = columns.map(col => col.getBoundingClientRect().width);
      let left = 0, right = 0;
      for (let i = 0; i < columns.length; i++) {
        const last = columns.length - 1 - i;
        if (widths[i] && columns[i].dataset.fixed === "left") {
          wrap.style.setProperty("--left-" + i, left + "px");
          left += widths[i];
        }
        if (widths[last] && columns[last].dataset.fixed === "right") {
          wrap.style.setProperty("--right-" + last, right + "px");
          right += widths[last];
        }
      }
      if (!this.virtual || !this.offsets) return;
      const { clientWidth, scrollTop } = wrap;
      const widthChanged = !!(clientWidth && this.lastWidth && clientWidth !== this.lastWidth && this.dynamicHeight);
      const oldAnchor = this.offsets.index(scrollTop);
      const oldTop = this.offsets.top(oldAnchor);
      if (widthChanged) {
        this.offsets = undefined;
        this.positions(this.inspect().rows);
      }
      this.lastWidth = clientWidth;
      const pos = this.positions(this.inspect().rows);
      let changed = widthChanged;
      for (const row of items) {
        if (!row.hasAttribute("aria-rowindex")) continue;
        const detail = row.nextElementSibling;
        const size = (el: HTMLElement) => el.getBoundingClientRect().height || el.offsetHeight;
        const value = size(row) + (detail?.matches(".detail") ? size(detail as HTMLElement) : 0);
        if (pos.measure(Number(row.getAttribute("aria-rowindex")) - 1, value)) changed = true;
      }
      if (changed) {
        // 保持首个可见行的位置，避免上方缓冲行换行时内容跳动。
        const target = this.alignRow;
        const top = target && Math.abs(target.top - scrollTop) < 1
          ? this.alignedTop(pos, target.index, target.strategy) : scrollTop + pos.top(oldAnchor) - oldTop;
        this.alignRow = undefined;
        this.refresh();
        wrap.scrollTop = Math.max(0, Math.min(top, pos.top(pos.rows.length) - this.viewportSpace()));
        this.syncScroll();
      } else this.syncScroll();
    });
  }
  sort(key: string, order: string | null = "ascending") {
    const desc = order === "descending" || order === "desc";
    const column = this.columnDefs().find(c => this.sortKey(c) === String(key));
    if (!this.sortState) {
      this.desc = desc;
      this.key = order ? String(key) : "";
      this.doLayout();
    }
    this.emit("sort-change", { prop: key, order, column });
    if (this.virtual) this.emit("column-sort", { key: column?.key ?? key, order: !order ? null : desc ? "desc" : "asc", column });
  }
  private get rowHeight() {
    return Math.max(24, this.num("row-height", this.size === "small" ? 34 : this.size === "large" ? 50 : 42));
  }
  private current?: Row;
  private filterControl(column: Column, columnIndex: number) {
    if (!column.filters?.length) return nothing;
    const key = filterKey(column);
    const selected = this.filterValues(column);
    return this.filterPanel.render(column, selected, filterOpened => {
      const scope = { column, columnIndex, $index: columnIndex, filterOpened, filteredValue: selected };
      return this.scopedSlot("filter-icon", scope, column.renderFilterIcon?.(scope) ?? renderIcon("filter"),
        column[columnSlots]?.["filter-icon"]);
    }, next => {
      this.filters.set(key, next);
      this.setScrollTop(0);
      this.doLayout();
      this.emit("filter-change", { [key]: next });
    }, this.str("append-filter-panel-to"));
  }
  private summary(columns: Row[], data: Row[], styles: string[]) {
    if (!this.has("show-summary")) return nothing;
    const values = this.summaryMethod?.({ columns, data }) ?? columns.map((column, index) => {
      if (!index) return this.str("sum-text", this.t("table.sumText", "合计"));
      const numbers = data.map(row => field(row, prop(column))).filter(n => n != null && n !== "")
        .map(Number).filter(Number.isFinite);
      if (!numbers.length) return "";
      return Number(numbers.reduce((a,b) => a+b, 0).toPrecision(14));
    });
    return html`<tfoot><tr>${columns.map((col, i) =>
      html`<td class=${col.fixed ? "fixed" : nothing} style="${styles[i]}text-align:${col.align ?? "left"}">${values[i]}</td>`)}
    </tr></tfoot>`;
  }
  private grip(column: Row, index: number, count: number) {
    const resizable = this.has("border") && column.resizable !== false && !column.children?.length &&
      (index < count - 1 || this.str("allow-drag-last-column") !== "false");
    if (!resizable) return nothing;
    const minimum = Math.max(30, parseFloat(column.minWidth) || 30);
    const maximum = Math.max(minimum, parseFloat(column.maxWidth) || Infinity);
    const id = this.columnId(column, index);
    const size = (el: HTMLElement) => el.parentElement?.offsetWidth || parseFloat(column.width) || 100;
    const resize = (width: number) => {
      const next = Math.round(Math.min(maximum, Math.max(minimum, width)));
      this.resized.set(id, next);
      this.offsets = undefined;
      this.refresh();
      return next;
    };
    const done = (oldWidth: number, newWidth: number, event: Event) => {
      if (newWidth !== oldWidth) this.emit("header-dragend", { newWidth, oldWidth, column, event });
    };
    return html`<span class="resize" role="separator" aria-orientation="vertical"
      aria-label=${this.t("table.resize", "调整列宽") + " " + (column.label ?? column.title ?? prop(column))}
      aria-valuemin=${minimum} aria-valuenow=${parseFloat(column.width) || 100}
      tabindex=${this.disabled ? -1 : 0}
      @click=${(e: Event) => e.stopPropagation()}
      @keydown=${(e: KeyboardEvent) => {
        if (this.disabled || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
        e.preventDefault();
        const width = size(e.currentTarget as HTMLElement);
        done(width, resize(width + (e.key === "ArrowLeft" ? -8 : 8)), e);
      }}
      @pointerdown=${(event: PointerEvent) => {
        if (this.disabled || event.button !== 0) return;
        event.preventDefault();
        const grip = event.currentTarget as HTMLElement;
        const oldWidth = size(grip);
        let width = oldWidth;
        grip.setPointerCapture(event.pointerId);
        grip.onpointermove = e => { width = resize(oldWidth + e.clientX - event.clientX); };
        grip.onlostpointercapture = e => {
          grip.onpointermove = null;
          grip.onlostpointercapture = null;
          done(oldWidth, width, e);
        };
      }}
    ></span>`;
  }
  private columnStyles(cols: Row[]) {
    const widths = cols.map(c => {
      const value = c.width ?? c.minWidth ?? (c.fixed ? 140 : undefined);
      if (!/^\d+(?:\.\d+)?(?:px)?$/.test(value)) return value;
      const min = parseFloat(c.minWidth) || 0, max = parseFloat(c.maxWidth) || Infinity;
      return Math.max(min, Math.min(parseFloat(value), max));
    });
    const pixels = widths.map(w => typeof w === "number" ? w : 0);
    // 只剩一列可伸缩时，表格最小宽度已包含该列的 min-width。
    // 留给浏览器分配剩余空间，避免将指定了 width 的日期列、操作列一起拉宽。
    const stretch = this.virtual ? !this.has("fixed") : this.fit;
    const flexible = stretch && !this.virtual && pixels.every(Boolean)
      ? cols.filter(c => !c.fixed && c.width == null) : [];
    let left = 0, right = cols.reduce((sum, c, i) => sum + (c.fixed === "right" ? pixels[i] : 0), 0);
    const styles = cols.map((c, index) => {
      if (flexible.length === 1 && c === flexible[0]) return "width:auto;";
      const width = "width:" + length(widths[index]) + ";";
      if (!c.fixed) return width;
      const side = c.fixed === "right" ? "right" : "left";
      if (side === "right") right -= pixels[index];
      const offset = side === "right" ? right : left;
      if (side === "left") left += pixels[index];
      return width + side + ":var(--" + side + "-" + index + "," + offset + "px);";
    });
    const minWidth = pixels.reduce((a, b) => a + b, 0);
    const width = stretch ? "100%" : pixels.every(Boolean) ? length(minWidth) : "auto";
    return { styles, minWidth, width };
  }
  protected view() {
    const { rows, levels: depth, enabled, expandable } = this.inspect();
    const { cols, headers } = this.headerLayout();
    const leading = cols.find(c => c.type === "expand") ?? cols.find(c => prop(c) === this.str("expand-column-key", "-"))
      ?? cols.find(c => !["selection", "index"].includes(c.type));
    const h = this.rowHeight, height = this.viewportHeight;
    const positions = this.virtual ? this.positions(rows) : undefined;
    const range = positions && this.range(positions);
    const start = range?.rowCacheStart ?? 0, end = range ? range.rowCacheEnd + 1 : rows.length;
    const prev = this.lastRange;
    this.lastRange = range;
    if (range && (!prev || prev.rowCacheStart !== start || prev.rowCacheEnd !== end - 1 ||
        prev.rowStartIndex !== range.rowStartIndex || prev.rowStopIndex !== range.rowStopIndex)) {
      if (!this.pendingRange) queueMicrotask(() => {
        const current = this.pendingRange;
        this.pendingRange = undefined;
        if (this.isConnected && current) this.emit("rows-rendered", { ...current });
      });
      this.pendingRange = range;
    }
    if (this.virtual || cols.some(c => c.fixed)) this.scheduleMeasurement();
    const { styles, minWidth, width } = this.columnStyles(cols);
    const allSelected = !!enabled.length && this.chosen.size >= enabled.length && enabled.every(r => this.chosen.has(r));
    const someSelected = !allSelected && !!this.chosen.size && enabled.some(row => this.chosen.has(row));
    const space = (n: number) =>
      n > 0
        ? html`<tr aria-hidden="true">
            <td style="height:${n}px;padding:0;border:0" colspan=${cols.length}></td>
          </tr>`
        : null;
    const pinned = this.virtual ? this.fixedData : [];
    const preserve = !this.virtual && this.has("preserve-expanded-content") && leading?.type === "expand";
    const renderRow = (row: Row, rowIndex: number) => {
      const ctx = { row, rowIndex, rowData: row, columns: cols, rowKey: this.rowId(row) };
      const fixed = rowIndex < 0;
      const attrs = this.virtual ? resolve(this.rowProps, ctx) ?? {} : {};
      const active = this.chosen.has(row) || (this.has("highlight-current-row") && this.current === row);
      const canExpand = !fixed && expandable.has(row);
      const expanded = canExpand && this.isExpanded(row);
      const cellScope = (column: Row, columnIndex: number) => {
        const context = { ...ctx, column, columnIndex };
        const getter = this.virtual ? column.dataGetter ?? this.dataGetter : undefined;
        const cellData = typeof getter === "function" ? getter({ ...context, dataKey: prop(column) }) : field(row, prop(column));
        return { ...context, cellData, $index: rowIndex, expanded, expandable: canExpand,
          depth: depth.get(row) ?? 0, isScrolling: this.scrollEnd !== undefined };
      };
      const detail = canExpand && leading?.type === "expand" && !this.childrenOf(row).length && (expanded || preserve);
      const detailScope = detail && { ...ctx, $index: rowIndex, column: leading, columnIndex: cols.indexOf(leading),
        cellData: field(row, prop(leading)), expanded, expandable: canExpand };
      const rowEvent = (name: string, event: Event) => {
        const cell = (event.currentTarget as HTMLTableRowElement).cells;
        const index = Array.from(cell).findIndex(td => event.composedPath().includes(td));
        const column = cols[Number(cell[index]?.dataset.col)];
        if (name === "row-click") {
          if (!fixed) this.setCurrentRow(row);
          // 原生事件的 detail 仍是行对象，额外保留命中列和原始鼠标事件供 Vue 调用。
          this.dispatchEvent(Object.assign(new CustomEvent(name, {
            detail: row, bubbles: true, composed: true, cancelable: true,
          }), { column, sourceEvent: event }));
        } else this.emit(name, { row, column, event });
      };
      return html`<tr
        ?data-even=${rowIndex % 2 === 1}
        aria-rowindex=${fixed ? nothing : rowIndex + 1}
        class=${classNames(active && "chosen", this.rowClassName?.(ctx) ?? this.str("row-class-name"),
          this.virtual && resolve(this.rowClass, ctx), attrs.class, attrs.className)}
        ${this.virtual ? extraProps(attrs, this.rowEventHandlers, ctx) : nothing}
        style=${[cssText(this.rowStyle?.(ctx) ?? this.read("row-style")), cssText(attrs.style)].filter(Boolean).join(";")}
        @click=${(event: Event) => rowEvent("row-click", event)}
        @dblclick=${(event: Event) => rowEvent("row-dblclick", event)}
        @contextmenu=${(event: Event) => rowEvent("row-contextmenu", event)}
      >
        ${this.virtual && this.hasScope("row") ? html`<td colspan=${cols.length} class="custom-line">
          <div>${this.scopedSlot("row", { ...ctx, cells: cols.map(cellScope), depth: depth.get(row) ?? 0,
            isScrolling: this.scrollEnd !== undefined, style: { height: h + "px", ...attrs.style } }, nothing)}</div>
        </td>` : cols.map((c, columnIndex) => {
          const context = { ...ctx, column: c, columnIndex };
          const scope = cellScope(c, columnIndex);
          const val = scope.cellData;
          const cell = this.virtual ? resolve(this.cellProps, { ...context, cellData: val }) ?? {} : {};
          const span = this.spanMethod?.(context);
          const [rs, cs] = Array.isArray(span) ? span : [span?.rowspan ?? 1, span?.colspan ?? 1];
          if (!rs || !cs) return nothing;
          const tooltip = c.showOverflowTooltip ?? this.has("show-overflow-tooltip");
          const signal = (name: string, event: Event) => this.emit(name, { ...context, cell: event.currentTarget, event });
          return html`<td data-col=${columnIndex} title=${cell.title ?? nothing} ?data-overflow=${tooltip} rowspan=${rs} colspan=${cs}
            class=${classNames(c.fixed && "fixed", c.className ?? c.class, this.cellClassName?.(context) ?? this.str("cell-class-name"), cell.class, cell.className)}
            ${this.virtual ? extraProps(cell) : nothing}
            style=${styles[columnIndex] + "text-align:" + (c.align ?? "left") + ";" + cssText(c.style) +
              ";" + cssText(this.cellStyle?.(context) ?? this.read("cell-style")) + ";" + cssText(cell.style)}
            @click=${(e: Event) => signal("cell-click", e)}
            @dblclick=${(e: Event) => signal("cell-dblclick", e)}
            @contextmenu=${(e: Event) => signal("cell-contextmenu", e)}
            @mouseenter=${(e: Event) => {
              signal("cell-mouse-enter", e);
              if (!tooltip || cell.title != null) return;
              const td = e.currentTarget as HTMLElement;
              this.tooltip.show(td, {
                effect: this.str("tooltip-effect", "dark"), ...this.read("tooltip-options", {}),
                ...(typeof tooltip === "object" ? tooltip : this.read("show-overflow-tooltip", {})),
              }, () => (c.tooltipFormatter ?? this.tooltipFormatter)?.({ row, column: c, cellValue: val }) ??
                (td.textContent?.trim() || String(val ?? "")));
            }}
            @mouseleave=${(e: Event) => { this.tooltip.hide(); signal("cell-mouse-leave", e); }}>
            ${!fixed && c === leading && (expandable.size || c.type === "expand") ? html`<span style="padding-left:${depth.get(row)! * this.num("indent-size", this.num("indent", 16))}px"></span>
              ${canExpand || c[columnSlots]?.expand || c.renderExpand ? html`<button class="disclosure" aria-label=${this.t("table.expand", "展开或折叠子行")} ?disabled=${!canExpand}
                aria-expanded=${expanded} aria-busy=${this.pending.has(toRaw(row))} @click=${(e: Event) => {
                  e.stopPropagation();
                  this.toggleRowExpansion(row);
                }}>${this.scopedSlot("expand-icon", scope,
                  c.renderExpand?.(scope) ?? renderIcon(this.pending.has(toRaw(row)) ? "loading" : expanded ? "arrow-down" : "arrow-right"),
                  c[columnSlots]?.expand)}</button>` : nothing}` : nothing}
            ${
              fixed && ["index", "selection"].includes(c.type) ? nothing : c.type === "index"
                ? (typeof c.index === "function" ? c.index(rowIndex) : rowIndex + (c.index ?? 1))
                : c.type === "selection"
                  ? html`<input
                    type="checkbox"
                    aria-label=${this.t("table.row", "选择第 {row} 行", { row: rowIndex + 1 })}
                    .checked=${this.chosen.has(row)}
                    .indeterminate=${this.partial.has(row)}
                    ?disabled=${this.disabled || !this.selectable(row)}
                    @click=${(e: Event) => e.stopPropagation()}
                    @change=${() => {
                      this.toggleRowSelection(row, undefined, false);
                      this.emit("select", { selection: this.getSelectionRows(), row });
                    }}
                  />`
                  : c.type === "expand" ? nothing
                  : html`<slot name=${"cell-" + (typeof this.rowId(row) === "object" ? rowIndex : this.rowId(row)) + "-" + prop(c)}>
                      ${this.scopedSlot("cell", scope, c[columnSlots]?.default || this.hasScope("cell") ? nothing
                        : c.cellRenderer ? c.cellRenderer(scope)
                        : c.formatter ? c.formatter(row, c, val, rowIndex) : val, c[columnSlots]?.default)}</slot>`
            }
          </td>`;
        })}
      </tr>${detailScope ? html`<tr class="detail" ?hidden=${!expanded}><td colspan=${cols.length}>
        ${this.scopedSlot("expand", detailScope,
          leading.cellRenderer?.(detailScope) ?? leading.renderExpanded?.(detailScope) ?? leading.formatter?.(row, leading, detailScope.cellData, rowIndex)
          ?? html`<slot name=${"expand-" + this.rowId(row)}></slot>`, leading[columnSlots]?.default)}
      </td></tr>` : nothing}`;
    };
    return html`<div
      class="scroll"
      ?data-dynamic=${this.dynamicHeight}
      part="wrap"
      tabindex=${this.str("scrollbar-tabindex") || nothing}
      style="max-height:${
        this.virtual || this.hasAttribute("height") || this.hasAttribute("max-height") ? height + "px" : "none"
      };--row-height:${h}px;--header-height:${this.num("header-height", h)}px;width:${length(this.str("width"))};max-width:100%;
      --footer-height:${this.footerHeight}px;--scrollbar-x:${this.hScrollbarSize}px;--scrollbar-y:${this.vScrollbarSize}px"
      @scroll=${(e: Event) => {
        const wrap = e.currentTarget as HTMLElement;
        this.tooltip.close();
        this.emit("scroll", { scrollTop: wrap.scrollTop, scrollLeft: wrap.scrollLeft });
        if (this.virtual) {
          if (this.hasScope("row") || this.hasScope("cell")) {
            const started = this.scrollEnd === undefined;
            window.clearTimeout(this.scrollEnd);
            this.scrollEnd = window.setTimeout(() => {
              this.scrollEnd = undefined;
              this.refresh();
            }, 150);
            if (started) this.refresh();
          }
          this.syncScroll();
          if (wrap.scrollHeight && wrap.scrollTop + wrap.clientHeight >= wrap.scrollHeight - 1)
            this.emit("end-reached", Math.max(0, wrap.scrollHeight - wrap.clientHeight - wrap.scrollTop));
        }
      }}
    >
      <table aria-rowcount=${rows.length} style="width:${width};min-width:${minWidth}px;table-layout:${this.str("table-layout", "fixed")}">
        <colgroup>${cols.map((_c, i) => html`<col style=${styles[i]} data-fixed=${_c.fixed ? _c.fixed === "right" ? "right" : "left" : nothing}>`)}</colgroup>
        <thead ?hidden=${this.str("show-header") === "false"}>
          ${headers.map((cells, rowIndex) => {
            const row = cells.map(cell => cell.column);
            const ctx = { row, rowIndex, columns: cols, headerIndex: rowIndex };
            const head = this.virtual ? resolve(this.headerProps, ctx) ?? {} : {};
            return html`<tr class=${classNames(this.headerRowClassName?.(ctx) ?? this.str("header-row-class-name"),
                this.virtual && resolve(this.headerClass, ctx), head.class, head.className)}
              style=${[cssText(this.headerRowStyle?.(ctx) ?? this.read("header-row-style")), cssText(head.style)].filter(Boolean).join(";")}
              ${this.virtual ? extraProps(head) : nothing}>
            ${this.virtual && this.hasScope("header") ? html`<th colspan=${cols.length} class="custom-line">
              <div>${this.scopedSlot("header", { ...ctx,
                cells: cells.map(({ column, columnIndex }) => ({ ...ctx, column, columnIndex, $index: columnIndex })),
              }, nothing)}</div>
            </th>` : cells.map(({ column: c, columnIndex, colspan, rowspan }) => {
              const context = { ...ctx, column: c, columnIndex };
              const headCell = this.virtual ? resolve(this.headerCellProps, context) ?? {} : {};
              const headerStyle = this.headerCellStyle?.(context) ?? this.read("header-cell-style");
              const headerClass = this.headerCellClassName?.(context) ?? this.str("header-cell-class-name");
              const pos = c.fixed === "right" ? columnIndex + colspan - 1 : columnIndex;
              const direction = this.sortDirection(c);
              const base = colspan > 1 ? styles[pos].slice(styles[pos].indexOf(";") + 1) : styles[pos];
              const key = prop(c);
              const scope = { column: c, columnIndex, $index: columnIndex, columns: cols };
              const caption = c[columnSlots]?.header || this.hasScope("header-cell") ? nothing : c.renderHeader?.(scope) ??
                c.headerCellRenderer?.({ column: c, columnIndex, columns: cols }) ?? c.label ?? c.title ?? key;
              const title = html`<slot name=${"header-" + key}>${this.scopedSlot(
                this.virtual ? "header-cell" : "header", scope, caption, c[columnSlots]?.header)}</slot>`;
              return html`<th rowspan=${rowspan} colspan=${colspan}
                style=${base + "top:calc(var(--header-height) * " + rowIndex + ");text-align:" +
                  (c.headerAlign ?? c.align ?? (colspan > 1 ? "center" : "left")) + ";" + cssText(headerStyle) + ";" + cssText(headCell.style)}
                class=${classNames(headerClass, c.labelClassName ?? c.headerClass, c.fixed && "fixed", headCell.class, headCell.className)}
                ${this.virtual ? extraProps(headCell) : nothing}
                aria-sort=${c.sortable ? direction ?? "none" : nothing}
                @click=${(event: Event) => this.emit("header-click", { column: c, event })}
                @contextmenu=${(event: Event) => this.emit("header-contextmenu", { column: c, event })}>
                ${
                  c.type === "selection"
                    ? html`<input
                      aria-label=${this.t("table.selectAll", "全选")}
                      type="checkbox"
                      .checked=${allSelected}
                      .indeterminate=${someSelected}
                      ?disabled=${!enabled.length || this.disabled}
                      @change=${() => this.toggleAllSelection()}
                    />`
                    : c.sortable
                      ? html`<button
                        @click=${() => {
                          const orders = c.sortOrders?.length ? c.sortOrders : ["ascending", "descending", null];
                          const next = direction ? orders.indexOf(direction) + 1 : 0;
                          this.sort(this.sortKey(c), orders[next % orders.length]);
                        }}
                      >
                        ${title}
                        ${renderIcon(
                          direction ? (direction === "descending" ? "arrow-down" : "arrow-up") : "sort",
                        )}
                      </button>`
                      : title
                }${this.filterControl(c, columnIndex)}${this.grip(c, columnIndex, cols.length)}
              </th>`;
            })}
          </tr>`;
          })}
        </thead>
        ${pinned.length ? html`<tbody class="pinned" style="top:${this.str("show-header") === "false" ? 0 : headers.length * this.num("header-height", h)}px">
          ${pinned.map((row, i) => renderRow(row, -1 - i))}
        </tbody>` : nothing}
        <tbody>
          ${space(positions?.top(start) ?? 0)}
          ${preserve ? repeat(rows, row => this.rowId(row), renderRow) :
            rows.slice(start, end).map((row, i) => renderRow(row, start + i))}
          ${space(positions ? positions.top(rows.length) - positions.top(end) : 0)}
          ${
            !rows.length
              ? html`<tr>
                <td colspan=${cols.length || 1} class="muted">
                  <slot name="empty">${this.str("empty-text", this.t("table.emptyText", "暂无数据"))}</slot>
                </td>
              </tr>`
              : null
          }
        </tbody>
        ${this.summary(cols, rows, styles)}
      </table>
      <slot name="append"></slot>
      ${this.footerHeight ? html`<div class="footer" part="footer"><slot name="footer"></slot></div>` : html`<slot name="footer"></slot>`}
      <slot name="overlay"></slot>
    </div>`;
  }
}
const tableAttributes = "lazy allow-drag-last-column max-height show-header cache expanded-row-keys default-expanded-row-keys header-height expand-column-key sort-by default-sort current-row-key row-key tree-props select-on-indeterminate default-expand-all expand-row-keys indent indent-size filter-text show-overflow-tooltip highlight-current-row row-height empty-text stripe border show-summary sum-text table-layout scrollbar-always-on scrollbar-tabindex row-class-name cell-class-name header-row-class-name header-cell-class-name row-style cell-style header-row-style header-cell-style";
define(
  "table",
  Table,
  tableAttributes + " fit preserve-expanded-content tooltip-options tooltip-effect append-filter-panel-to flexible native-scrollbar",
);
define(
  "table-v2",
  class extends Table {
    protected virtual = true;
  },
  tableAttributes + " tooltip-options tooltip-effect append-filter-panel-to flexible estimated-row-height header-class header-props header-cell-props row-class row-props row-event-handlers cell-props data-getter fixed-data fixed footer-height h-scrollbar-size v-scrollbar-size sort-state",
);
class Pagination extends CsdnElement {
  get appendSizeTo(): string | Element { return this.read("append-size-to"); }
  set appendSizeTo(value: string | Element | undefined) { this.write("append-size-to", value ?? ""); }
  get teleported() { return this.str("teleported") !== "false"; }
  set teleported(value: boolean) { this.setAttribute("teleported", String(value !== false)); }
  protected styles = this.css(`
    :host{display:inline-block;max-width:100%}
    nav{gap:5px;max-width:100%;font-variant-numeric:tabular-nums}
    .btn{padding:0 8px;min-width:var(--height);border:0;box-shadow:none}
    .plain .btn:not(:hover){background:transparent}
    .plain .btn[aria-current="page"]{background:transparent;color:var(--accent-ink);font-weight:600}
    .background .btn:not(.primary){background:var(--csdn-fill-color-light)}
    .jump,.total{color:var(--muted);white-space:nowrap;font-size:13px}
    .jump{display:inline-flex;align-items:center;gap:6px}
    .jump input{width:66px;text-align:center}
    .gap{flex:1}
    csdn-select{width:118px;max-width:100%}
    .skip{font-size:18px}
    .small{--height:var(--csdn-component-size-small);font-size:12px}
    .large{--height:var(--csdn-component-size-large)}
    :host([layout*="->"]){width:100%}
  `);
  private get pages() {
    const total = Math.max(0, this.num("total", 0));
    return Math.max(1, Math.floor(this.num("page-count", Math.ceil(total / this.pageSize))));
  }
  private page(value: number) {
    return Math.max(1, Math.min(this.pages, Math.trunc(Number(value)) || 1));
  }
  get currentPage() {
    return this.page(this.value || this.num("current-page", this.num("default-current-page", 1)));
  }
  set currentPage(n: number) {
    // 允许框架先传页码，稍后再传入 total 或 page-size。
    this.value = Math.max(1, Math.trunc(Number(n)) || 1);
  }
  get pageSize() {
    return Math.max(1, Math.trunc(this.num("page-size", this.num("default-page-size", 10))));
  }
  set pageSize(n: number) {
    if (Number.isFinite(Number(n))) this.setAttribute("page-size", String(Math.max(1, Math.trunc(n))));
  }
  protected changed(key: string, value: string | null) {
    if (key === "current-page") this.currentPage = Number(value ?? this.num("default-current-page", 1));
    if (key === "append-size-to" || key === "teleported") this.shadowRoot?.querySelector("csdn-select")?.handleClose();
  }
  private go(value: number, source?: "prev" | "next") {
    const next = this.page(value);
    if (this.disabled || this.has("readonly") || next === this.currentPage) return;
    this.commit(next, false);
    this.emit("update:current-page", next);
    this.emit("current-change", next);
    if (source) this.emit(source + "-click", next);
    this.emit("change", next);
  }
  private resizePage(e: CustomEvent<number>) {
    e.stopPropagation();
    const size = Number(e.detail);
    if (this.disabled || size === this.pageSize || !Number.isFinite(size) || size < 1) return;
    const old = this.currentPage;
    this.pageSize = size;
    const next = this.page(old);
    this.emit("update:page-size", this.pageSize);
    this.emit("size-change", this.pageSize);
    if (old !== next) {
      this.commit(next, false);
      this.emit("update:current-page", next);
      this.emit("current-change", next);
    }
    this.emit("change", next);
  }
  private pager(page: number, count: number, background: boolean) {
    const limit = Math.max(5, Math.min(21, Math.floor(this.num("pager-count", 7) / 2) * 2 + 1));
    const middle = limit - 2;
    const first = Math.max(2, Math.min(count - middle, page - Math.floor(middle / 2)));
    const last = Math.min(count - 1, first + middle - 1);
    const button = (n: number) => html`<button
      class=${background && n === page ? "btn primary" : "btn"} aria-current=${n === page ? "page" : nothing}
      aria-label=${this.t("pagination.page", "第 {page} 页", { page: n })} ?disabled=${this.disabled} @click=${() => this.go(n)}>${n}</button>`;
    const skip = (forward: boolean) => {
      const text = forward ? this.t("pagination.jumpNext", "向后跳转 {count} 页", { count: middle })
        : this.t("pagination.jumpPrev", "向前跳转 {count} 页", { count: middle });
      return html`<button class="btn skip" aria-label=${text} title=${text} ?disabled=${this.disabled}
        @click=${() => this.go(page + (forward ? middle : -middle))}>…</button>`;
    };
    return html`${button(1)}${first > 2 ? skip(false) : nothing}
      ${Array.from({length: Math.max(0, last - first + 1)}, (_, i) => button(first + i))}
      ${last < count - 1 ? skip(true) : nothing}${count > 1 ? button(count) : nothing}`;
  }
  private jump(e: Event) {
    e.stopPropagation();
    const input = e.target as HTMLInputElement;
    if (input.value !== "") this.go(input.valueAsNumber);
    input.value = String(this.currentPage);
  }
  protected view() {
    const count = this.pages, page = this.currentPage;
    if (this.has("hide-on-single-page") && count <= 1) return html``;
    const size = this.has("small") ? "small" : this.size;
    const background = this.has("background");
    const parts = this.str("layout", "prev,pager,next,jumper,->,total").split(",").map(k => k.trim());
    return html`<nav class="row ${size} ${background ? "background" : "plain"}" aria-label=${this.str("label", this.t("pagination.label", "分页"))}>
      ${parts.map(key => {
        switch (key) {
          case "total":
            return html`<span class="total">${this.t("pagination.total", "共 {total} 条", { total: Math.max(0, this.num("total", 0)) })}</span>`;
          case "sizes": {
            const values = this.read("page-sizes", [10, 20, 30, 40, 50, 100]);
            const sizes = Array.isArray(values) ? values.map(Number).filter(n => Number.isInteger(n) && n > 0) : [];
            return html`<csdn-select aria-label=${this.t("pagination.pageSize", "每页条数")} size=${size} ?disabled=${this.disabled}
              teleported=${String(this.teleported)} .appendTo=${this.appendSizeTo}
              popper-class=${this.str("popper-class")} .popperStyle=${this.read("popper-style")}
              .options=${sizes.map(s => ({ value: s, label: s + " " + this.t("pagination.pagesize", "条/页") }))} .value=${this.pageSize}
              @input=${(e: Event) => e.stopPropagation()}
              @update:modelValue=${(e: Event) => e.stopPropagation()}
              @change=${(e: CustomEvent<number>) => this.resizePage(e)}></csdn-select>`;
          }
          case "prev":
          case "next": {
            const prev = key === "prev";
            const text = this.str(key + "-text");
            const icon = this.str(key + "-icon", prev ? "arrow-left" : "arrow-right");
            return html`<button class="btn" aria-label=${text || (prev ? this.t("pagination.prev", "上一页") : this.t("pagination.next", "下一页"))}
              ?disabled=${this.disabled || (prev ? page === 1 : page === count)}
              @click=${() => this.go(page + (prev ? -1 : 1), key)}>${text || renderIcon(icon)}</button>`;
          }
          case "pager":
            return this.pager(page, count, background);
          case "jumper":
            return html`<label class="jump">${this.t("pagination.goto", "前往")}<input aria-label=${this.t("pagination.gotoLabel", "跳转页")} type="number" min="1" max=${count}
              ?disabled=${this.disabled} .value=${String(page)}
              @input=${(e: Event) => e.stopPropagation()}
              @change=${(e: Event) => this.jump(e)}
              @keydown=${(e: KeyboardEvent) => {
                if (e.key === "Enter") { e.preventDefault(); this.jump(e); }
              }} />${this.t("pagination.pageClassifier", "页")}</label>`;
          case "->": return html`<span class="gap"></span>`;
          case "slot": return html`<slot></slot>`;
          default: return nothing;
        }
      })}
    </nav>`;
  }
}
define(
  "pagination",
  Pagination,
  "pager-count hide-on-single-page total page-size default-page-size current-page default-current-page " +
  "page-count page-sizes layout background prev-text next-text prev-icon next-icon popper-class popper-style small append-size-to teleported",
);

declare global {
  interface HTMLElementTagNameMap {
    "csdn-table": Table;
    "csdn-table-v2": Table;
    "csdn-pagination": Pagination;
  }
}
