import { PopupElement } from "../../utils/PopupElement";
import { placePanel } from "../../utils/position";
import { TreeRequests, treeNodes, nodePresentation, type TreeRenderer, type TreeTarget, type TreeLoader, type TreeNode } from "../../utils/treeNodes";
import { treeSelection } from "../../utils/treeSelection";
import { renderIcon } from "../../icons/lit";
import { live } from "lit-html/directives/live.js";
import { html as staticHtml, literal } from "lit-html/static.js";
import { styleMap } from "lit-html/directives/style-map.js";
import { html, nothing, define, options, type Option, type Row } from "../../utils/CsdnElement";
import css from "./Fields.css?inline";
const optionSlot = Symbol("optionSlot");
type SlottedOption = Option & { [optionSlot]?: string };
let nextList = 0;
export class Select extends PopupElement {
  protected styles = this.css(css);
  private created: Option[] = [];
  private cache = new Map<unknown, Option>();
  private request = 0;
  private timer?: number;
  private fetching = false;
  private results?: Option[];
  private listId = "csdn-options-" + ++nextList;
  private rawItems = new WeakMap<Option, Row>();
  private composing?: HTMLInputElement;
  private completed?: string;
  private openingFromMouse = false;
  private restoringFocus = false;
  private cancelSearch() {
    window.clearTimeout(this.timer);
    this.request++;
    this.fetching = false;
  }
  private requests = new TreeRequests();
  private loader?: TreeLoader;
  private rootLoaded = false;
  get load() { return this.loader; }
  set load(value: TreeLoader | undefined) {
    if (this.loader === value) return;
    this.loader = value;
    this.requests.clear();
    this.rootLoaded = false;
    this.loadRoot();
    this.refresh();
  }
  private get lazyLoad(): TreeLoader | undefined {
    if (this.localName === "csdn-cascader" && this.props.lazy) return this.props.lazyLoad;
    return this.has("lazy") && this.localName === "csdn-tree-select" ? this.load : undefined;
  }
  private lazy(node: Option) {
    if (!this.lazyLoad || Array.isArray(node.children)) return false;
    const leaf = this.localName === "csdn-cascader" ? this.props.leaf ?? "leaf" : this.props.isLeaf ?? "isLeaf";
    return !(typeof leaf === "function" ? leaf(node) : (node as Row)[leaf]);
  }
  private loadRoot() {
    queueMicrotask(() => {
      const load = this.lazyLoad;
      if (!this.isConnected || !load || this.rootLoaded || this.options.length || this.data.length) return;
      this.requests.run(load, undefined, rows => {
        if (this.options.length || this.data.length) return;
        this.rootLoaded = true;
        if (this.localName === "csdn-cascader") this.options = rows;
        else this.data = rows;
      }, reason => { this.emit("load-error", { reason }); this.refresh(); });
      this.refresh();
    });
  }
  private loadBranch(item: Option) {
    const load = this.lazyLoad;
    if (!load || !this.lazy(item)) return;
    const node = this.getNode(item.value);
    if (!node) return;
    this.requests.run(load, node, children => {
      if (this.getNode(item.value)?.data !== node.data) return;
      const trail = this.trail.map(option => option.value);
      this.updateKeyChildren(item.value, children);
      this.restoreTrail(trail);
      this.refresh();
    }, reason => {
      this.expanded.delete(item.value);
      this.folded.add(item.value);
      this.trail = this.trail.filter(option => option.value !== item.value);
      this.emit("load-error", { data: node.data, reason });
      this.refresh();
    });
  }
  private restoreTrail(path: unknown[]) {
    this.trail = [];
    let children = this.source;
    for (const id of path) {
      const node = children.find(item => this.equal(item.value, id));
      if (!node?.children?.length) break;
      this.trail.push(node);
      children = node.children;
    }
  }
  get cacheData(): Row[] { return this.read("cache-data", []); }
  set cacheData(rows: Row[]) { this.write("cache-data", Array.isArray(rows) ? rows : []); }
  get renderContent(): TreeRenderer | undefined { return this.read("render-content", undefined); }
  set renderContent(value: TreeRenderer | undefined) {
    this.write("render-content", typeof value === "function" ? value : undefined);
  }
  private cachedNodes() {
    const labels = new Map<unknown, string>();
    const collect = (rows: Row[]) => {
      for (const row of rows) {
        labels.set(this.identity(this.nodeId(row)), this.label(row));
        const children = row[this.props.children ?? "children"];
        if (Array.isArray(children)) collect(children);
      }
    };
    if (this.localName === "csdn-tree-select" && Array.isArray(this.cacheData)) collect(this.cacheData);
    return labels;
  }
  get props(): Row { return this.read("props", {}); }
  set props(value: Row) { this.write("props", value ?? {}); }
  private get multiple() { return this.has("multiple") || (this.localName === "csdn-cascader" && !!this.props.multiple); }
  private get strict() { return this.has("check-strictly") || !!this.props.checkStrictly; }
  private get emitPath() { return this.localName === "csdn-cascader" && this.props.emitPath !== false; }
  private pathLabel(path: string[]) {
    return this.has("show-last-level") || this.str("show-all-levels") === "false"
      ? path.at(-1)! : path.join(this.str("separator", " / "));
  }
  private label(node: Row) {
    const prop = this.props.label ?? (this.localName === "csdn-autocomplete" ? this.str("value-key", this.fetchSuggestions ? "value" : "label") : "label");
    return String((typeof prop === "function" ? prop(node) : node[prop]) ?? node.label ?? node.name ?? this.nodeId(node));
  }
  private isDisabled(node: Row) {
    const prop = this.props.disabled ?? "disabled";
    return !!(typeof prop === "function" ? prop(node) : node[prop]);
  }
  get activated() { return this.opened; }
  get highlightedIndex() { return this.cursor; }
  get loading() { return this.fetching || this.has("loading"); }
  get suggestions() { return this.results ?? this.filtered; }
  get popperRef() { return this.panel; }
  get tooltip() { return this.panel; }
  get dropdownVisible() { return this.opened; }
  get contentRef() { return this.panel; }
  get cascaderPanelRef() { return this; }
  get treeRef() { return this; }
  get selectRef() { return this; }
  get presentText() {
    const labels = this.selectedLabel;
    return Array.isArray(labels) ? labels.join("、") : labels;
  }
  getData(query: string) {
    this.query = query;
    this.start = 0;
    this.search(query, true);
    this.refresh();
  }
  highlight(index: number) {
    if (this.loading || !this.opened || !this.filtered.length) return;
    const count = this.filtered.length;
    const loop = this.str("loop-navigation") !== "false";
    this.cursor = index < 0 ? (loop ? count - 1 : -1) : index >= count ? (loop ? 0 : count - 1) : index;
    this.refresh();
    this.panel?.querySelectorAll(".item")[this.cursor]?.scrollIntoView?.({ block: "nearest" });
  }
  handleSelect(item: Row) { this.pick(this.convert([item])[0]); }
  handleKeyEnter(event?: KeyboardEvent) {
    if (this.composing || event?.isComposing || this.disabled || this.has("readonly")) return;
    event?.preventDefault();
    if (this.localName === "csdn-autocomplete") {
      const item = this.loading ? undefined : this.filtered[this.cursor];
      if (item) return this.pick(item);
      const query = String(this.value ?? "");
      if (this.has("select-when-unmatched")) this.emit("select", { value: this.value });
      this.query = query;
      if (!this.opened) this.show();
      this.search(query);
      return;
    }
    if (this.loading) return;
    const item = this.filtered[this.cursor] ?? this.filtered.find(o => !o.disabled);
    if (item) this.pick(item);
    else if (this.has("select-when-unmatched")) {
      this.emit("select", { value: this.query, label: this.query });
      this.hide();
    }
  }
  togglePopperVisible(visible = !this.opened) { this.popupVisible = visible; }
  get valueOnClear(): unknown { return this.read("value-on-clear", ""); }
  set valueOnClear(value: unknown) { this.write("value-on-clear", value); }
  get emptyValues(): unknown[] { return this.read("empty-values", []); }
  set emptyValues(values: unknown[]) { this.write("empty-values", values ?? []); }
  get popperStyle(): string | Record<string, string> { return this.read("popper-style"); }
  set popperStyle(style: string | Record<string, string>) { this.write("popper-style", style ?? ""); }
  clearCheckedNodes() {
    if (this.disabled || this.has("readonly")) return;
    this.trail = [];
    this.currentKey = null;
    const value = this.valueOnClear;
    const kept = this.multiple && this.isSelect && Array.isArray(this.value)
      ? this.value.filter(key => (this.flat.find(o => this.equal(o.value, key)) ?? this.cache.get(this.identity(key)))?.disabled)
      : [];
    this.commit(this.multiple || this.treeMulti || this.emitPath ? kept : typeof value === "function" ? value() : value);
    if (this.isSelect) this.hide();
    this.emit("clear");
  }
  private get isSelect() {
    return this.localName === "csdn-select" || this.localName === "csdn-select-v2";
  }
  filter(query: string) { this.getData(query); }
  private currentKey?: string | number | null;
  private nodeId(node: Row) {
    return node[this.str("node-key", this.props.value ?? "value")] ?? node.value ?? node.id ?? node.label;
  }
  private indexNodes() {
    return treeNodes(this.options.length ? this.options : this.data, row => this.nodeId(row),
      this.props.children ?? "children", this.treeState(), row => this.isOpen(this.nodeId(row)),
      rows => {
        const selected = this.treeMulti ? this.getCheckedKeys(!this.strict) : [];
        if (this.options.length) this.options = rows;
        else this.data = rows;
        if (this.localName !== "csdn-tree-select") return;
        if (this.treeMulti) {
          this.value = selected;
          this.value = this.getCheckedKeys();
        } else if (!this.getNode(this.value)) this.value = "";
        if (this.currentKey !== undefined && !this.getCurrentNode()) this.currentKey = null;
      }, row => this.label(row), row => this.isDisabled(row));
  }
  getNode(target: TreeTarget) {
    const node = this.indexNodes().find(target);
    if (node && this.lazyLoad && node.isLeaf && this.lazy(this.convert([node.data])[0])) node.isLeaf = false;
    return node;
  }
  getHalfCheckedNodes() {
    return [...this.indexNodes().nodes.values()].filter(n => n.indeterminate).map(n => n.data);
  }
  setCheckedNodes(nodes: Row[], leafOnly = false) {
    this.setCheckedKeys(nodes.map(node => this.nodeId(node)), leafOnly);
  }
  updateKeyChildren(key: TreeTarget, children: Row[]) {
    this.indexNodes().change(key, "children", children);
  }
  remove(target?: TreeTarget) {
    if (target === undefined) super.remove();
    else this.indexNodes().change(target, "remove");
  }
  append(data: Row, parent?: TreeTarget): void;
  append(...nodes: (Node | string)[]): void;
  append(...args: any[]) {
    const [data, parent] = args;
    if (!data || typeof data !== "object" || data instanceof Node) return super.append(...args);
    const index = this.indexNodes();
    if (parent == null) index.appendRoot(data);
    else index.change(parent, "append", [data]);
  }
  insertBefore<T extends Node>(node: T, child: Node | null): T;
  insertBefore(data: Row, target: TreeTarget): void;
  insertBefore(data: Row | Node, target: TreeTarget | Node | null) {
    if (data instanceof Node) return super.insertBefore(data, target as Node | null);
    if (target !== null) this.indexNodes().change(target as TreeTarget, "before", [data]);
  }
  insertAfter(data: Row, target: TreeTarget) {
    this.indexNodes().change(target, "after", [data]);
  }
  getCurrentKey() { return this.currentKey === undefined ? (this.treeMulti ? null : this.value) : this.currentKey; }
  getCurrentNode() { return this.getNode(this.getCurrentKey())?.data ?? null; }
  setCurrentKey(key: string | number | null) {
    const node = key == null ? null : this.getNode(key);
    this.currentKey = node?.key ?? null;
    if (node) for (const id of node.pathValues.slice(0, -1)) {
      this.expanded.add(id);
      this.folded.delete(id);
    }
    if (!this.treeMulti) this.value = this.currentKey;
    this.refresh();
    this.emit("current-change", node?.data ?? null);
  }
  setCurrentNode(node: Row | null) { this.setCurrentKey(node && this.nodeId(node)); }
  setChecked(target: TreeTarget, checked: boolean, deep = !this.strict) {
    const node = this.getNode(target);
    if (node) this.value = [...this.treeState({ id: node.key, checked, deep }).checked];
  }
  getCheckedNodes(leafOnly = false, includeHalfChecked = false) {
    const nodes = this.indexNodes().all;
    if (this.localName === "csdn-cascader") {
      const paths = this.multiple && Array.isArray(this.value) ? this.value : [this.value];
      return nodes.filter(n => (!leafOnly || n.isLeaf) && paths.some((path: unknown) =>
        this.equal(path, this.emitPath ? n.pathValues : n.key))).map(n => ({...n, value: n.key, checked: true}));
    }
    return nodes.filter(n => (!leafOnly || n.isLeaf) &&
      (n.checked || (includeHalfChecked && n.indeterminate))).map(n => n.data);
  }
  fetchSuggestions?: unknown[] | ((
    query: string,
    done: (rows: unknown[]) => void,
  ) => void | unknown[] | Promise<unknown[] | void>);
  remoteMethod?: (query: string) => unknown;
  filterMethod?: ((query: string) => unknown) | ((option: Option, query: string) => boolean);
  filterNodeMethod?: (query: string, data: Row, node: TreeNode) => boolean;
  filterOption?: false | ((query: string, option: Option) => boolean);
  checkIsWhole?: (pattern: string, prefix: string) => boolean;
  beforeFilter?: (query: string) => boolean | void | Promise<unknown>;
  get input() {
    return this.panel?.querySelector<HTMLInputElement>(":scope > input") ??
      this.shadowRoot?.querySelector<HTMLInputElement | HTMLTextAreaElement>(".editable input,.editable textarea");
  }
  get inputRef() {
    return this.input;
  }
  get selectedLabel() {
    const cached = this.cachedNodes();
    const selected = (value: unknown) =>
      this.flat.find((o) => this.equal(o.value, value))?.label ??
      cached.get(this.identity(value)) ?? this.cache.get(this.identity(value))?.label ??
      "";
    return this.multiple || this.treeMulti
      ? Array.isArray(this.value)
        ? this.value.map(selected)
        : []
      : selected(this.value);
  }
  focus(opts?: FocusOptions) {
    this.shadowRoot?.querySelector<HTMLElement>("input,textarea,.field")?.focus(opts);
  }
  private restoreFocus() {
    this.restoringFocus = true;
    try { this.focus({ preventScroll: true }); }
    finally { this.restoringFocus = false; }
  }
  blur() {
    this.shadowRoot?.activeElement instanceof HTMLElement && this.shadowRoot.activeElement.blur();
    this.hide();
  }
  close() {
    this.hide();
  }
  getHalfCheckedKeys() {
    return [...this.treeState().half];
  }
  getCheckedKeys(leafOnly = false): unknown[] {
    if (leafOnly) return this.getCheckedNodes(true).map(row => this.nodeId(row));
    return [...this.treeState().checked];
  }
  setCheckedKeys(values: any[], leafOnly = false) {
    this.value = values;
    if (leafOnly) this.value = this.getCheckedKeys(true);
  }
  private identity(value: any) {
    return value !== null && typeof value === "object" && !Array.isArray(value)
      ? (value[this.str("value-key", "value")] ?? value)
      : value;
  }
  private equal(a: unknown, b: unknown): boolean {
    const first = this.identity(a),
      second = this.identity(b);
    return (
      first === second ||
      (typeof first !== "object" &&
        typeof second !== "object" &&
        String(first) === String(second)) ||
      (Array.isArray(first) &&
        Array.isArray(second) &&
        first.length === second.length &&
        first.every((part, i) => this.equal(part, second[i])))
    );
  }
  private get searchable() {
    if (this.localName === "csdn-time-select") return this.str("editable") !== "false";
    return this.has("filterable") && !this.editable;
  }
  private convert(rows: any[]): Option[] {
    const map = this.props;
    const converted = options(
      rows.map((row) => {
        if (row === null || typeof row !== "object") return row;
        const group = this.localName === "csdn-select" || this.localName === "csdn-select-v2";
        const children = (group ? row[map.options ?? "options"] : null) ?? row[map.children ?? "children"];
        return {
          ...row,
          label: this.label(row),
          value: row[this.str("node-key", map.value ?? "value")] ?? row.value,
          disabled: this.isDisabled(row),
          children: Array.isArray(children) ? this.convert(children) : undefined,
        };
      }),
    );
    if (this.localName === "csdn-autocomplete" || this.localName === "csdn-select-v2") {
      converted.forEach((item, index) => {
        const raw = rows[index];
        if (raw && typeof raw === "object") this.rawItems.set(item, raw);
      });
    }
    return converted;
  }
  private search(query: string, immediate = false) {
    this.cancelSearch();
    const seq = this.request;
    const fetch = this.fetchSuggestions,
      remote = this.has("remote") && !this.filterMethod ? this.remoteMethod : undefined;
    if (!fetch && !remote) {
      if (this.localName !== "csdn-cascader" && typeof this.filterMethod === "function") (this.filterMethod as ((query: string) => unknown) | undefined)?.(query);
      return;
    }
    // 同一轮仅接受一次返回，避免回调与 Promise 同时返回或迟到的失败覆盖当前结果。
    let settled = false;
    const active = () => !settled && seq === this.request && this.isConnected;
    const finish = (rows?: unknown[]) => {
      if (!active()) return;
      if (Array.isArray(rows)) {
        this.results = this.convert(rows);
        this.nodes = this.leaves = undefined;
        this.rowSizes.clear();
        this.start = 0;
      }
      settled = true;
      this.fetching = false;
      this.cursor = this.has("highlight-first-item") || this.has("default-first-option") ? this.filtered.findIndex(o => !o.disabled) : -1;
      if (this.localName === "csdn-autocomplete" && !rows?.length && this.opened &&
          !this.querySelector("[slot=empty]") && ![...this.projected.values()].some(node => node.slot === "empty")) {
        this.hide();
        return;
      }
      this.refresh();
    };
    if (Array.isArray(fetch)) return finish(fetch);
    const request = async () => {
      if (!active()) return;
      this.fetching = true;
      this.refresh();
      try {
        if (fetch) {
          const result = await fetch(query, finish);
          if (Array.isArray(result)) finish(result);
        } else {
          const result = await remote?.(query);
          finish(Array.isArray(result) ? result : undefined);
        }
      } catch (error) {
        if (active()) {
          finish([]);
          this.emit("search-error", error);
        }
      }
    };
    if (immediate || this.num("debounce", 300) <= 0) void request();
    else this.timer = window.setTimeout(request, this.num("debounce", 300));
  }
  private scrollPositions = new WeakMap<HTMLElement, { x: number; y: number }>();
  private panelScroll = (event: Event) => {
    const el = event.currentTarget as HTMLElement;
    this.emit("popup-scroll", { scrollTop: el.scrollTop, scrollLeft: el.scrollLeft });
    const { x, y } = this.scrollPositions.get(el) ?? { x: 0, y: 0 };
    if (el.scrollTop > y && el.scrollTop + el.clientHeight >= el.scrollHeight - 1) this.emit("end-reached", "bottom");
    if (el.scrollTop < y && el.scrollTop <= 1) this.emit("end-reached", "top");
    if (el.scrollLeft > x && el.scrollLeft + el.clientWidth >= el.scrollWidth - 1) this.emit("end-reached", "right");
    if (el.scrollLeft < x && el.scrollLeft <= 1) this.emit("end-reached", "left");
    this.scrollPositions.set(el, { x: el.scrollLeft, y: el.scrollTop });
  };
  private query = "";
  private cursor = -1;
  private start = 0;
  private columnStarts: number[] = [];
  private rowSizes = new Map<Option, number>();
  private monitor?: ResizeObserver;
  private get dynamicRows() { return this.num("estimated-option-height", 0) > 0; }
  private get itemHeight() {
    return Math.max(1, this.dynamicRows
      ? this.num("estimated-option-height", 34)
      : this.num("item-height", 34));
  }
  private get viewport() { return Math.max(1, this.num("height", 274)); }
  private offsets(items: Option[]) {
    const step = this.itemHeight;
    if (!this.dynamicRows) return {
      top: (index: number) => step * index,
      index: (top: number) => Math.floor(top / step),
    };
    const offsets = [0];
    for (const item of items) offsets.push(offsets.at(-1)! + (this.rowSizes.get(item) ?? step));
    return {
      top: (index: number) => offsets[index] ?? 0,
      index(top: number) {
        let left = 0, right = items.length;
        while (left < right) {
          const mid = (left + right + 1) >>> 1;
          if (offsets[mid] > top) right = mid - 1;
          else left = mid;
        }
        return left;
      },
    };
  }
  private watchRows(items: Option[]) {
    if (!this.dynamicRows || typeof ResizeObserver === "undefined") return;
    queueMicrotask(() => {
      if (!this.isConnected || !this.opened) return;
      this.monitor?.disconnect();
      this.monitor = new ResizeObserver(entries => {
        let changed = false;
        for (const { target } of entries) {
          const row = target as HTMLElement;
          const item = items[Number(row.dataset.index)];
          if (!item || !row.offsetHeight || this.rowSizes.get(item) === row.offsetHeight) continue;
          this.rowSizes.set(item, row.offsetHeight);
          changed = true;
        }
        if (changed) this.refresh();
      });
      this.panel?.querySelectorAll(".virtual [data-index]").forEach(node => this.monitor!.observe(node));
    });
  }
  private virtualList(items: Option[], row: (item: Option, index: number) => ReturnType<typeof html>) {
    const { top, index } = this.offsets(items);
    const height = this.viewport;
    const first = Math.min(this.start, Math.max(0, index(top(items.length) - height)));
    const last = Math.min(items.length, index(top(first) + height) + 5);
    this.watchRows(items);
    return html`<div class="virtual" style="height:${Math.min(height, top(items.length))}px"
      @scroll=${(e: Event) => {
        this.panelScroll(e);
        this.start = Math.max(0, index((e.target as HTMLElement).scrollTop) - 2);
        this.refresh();
      }}>
      <div style="height:${top(items.length)}px;padding-top:${top(first)}px">
        ${items.slice(first, last).map((item, i) => row(item, first + i))}
      </div>
    </div>`;
  }
  private trail: Option[] = [];
  private expanded = new Set<any>();
  private folded = new Set<any>();
  private isOpen(id: unknown) {
    return !!this.query || this.expanded.has(id) || (!this.folded.has(id) &&
      (this.has("default-expand-all") || this.read("default-expanded-keys", []).includes(id)));
  }
  private groups = new WeakSet<Option>();
  private nodes?: Option[];
  private leaves?: Option[];
  private optionChanged = (event: Event) => {
    event.stopPropagation();
    this.nodes = this.leaves = undefined;
    this.refresh();
  };
  private observer = new MutationObserver(() => {
    this.nodes = undefined;
    this.leaves = undefined;
    this.refresh();
    if (this.opened) this.projectOptions();
  });
  // 面板挂到外部容器后，其插槽只会接收新宿主的子节点。保留锚点和真实选项以便无损归位。
  private projected = new Map<Comment, HTMLElement>();
  private projectOptions() {
    const root = this.panel?.getRootNode();
    if (!root || root === this.shadowRoot || !("host" in root)) return;
    const host = (root as ShadowRoot).host;
    for (const option of this.querySelectorAll<HTMLElement>(":scope > :is(csdn-option[slot^='option-'],[slot=header],[slot=footer],[slot=loading],[slot=empty])")) {
      const anchor = document.createComment("csdn-panel-slot");
      this.projected.set(anchor, option);
      option.replaceWith(anchor);
      host.append(option);
      option.addEventListener("csdn-option-change", this.optionChanged);
      this.observer.observe(option, { childList: true, subtree: true, characterData: true, attributeFilter: ["label", "disabled", "value"] });
    }
  }
  private restoreOptions() {
    if (!this.projected.size) return;
    for (const [anchor, option] of this.projected) {
      option.removeEventListener("csdn-option-change", this.optionChanged);
      if (option.parentNode) anchor.replaceWith(option);
      else anchor.remove();
    }
    this.projected.clear();
    this.observer.disconnect();
    this.watchOptions();
    this.nodes = this.leaves = undefined;
  }
  private get source() {
    if (!this.nodes) {
      const nodes = this.isSelect && (this.projected.size || this.querySelector("csdn-option,option"))
        ? Array.from(this.childNodes, child => child.nodeType === 8 ? this.projected.get(child as Comment) : child)
            .filter((node): node is HTMLElement => node instanceof HTMLElement && node.matches("csdn-option,option") && !!node.parentNode)
        : [];
      const items = nodes.length ? nodes.map((node, i): SlottedOption => {
        const value = (node as HTMLElement & { value?: unknown }).value ?? node.getAttribute("value") ?? node.textContent;
        const item: SlottedOption = { value,
          label: node.getAttribute("label") ?? (node.textContent?.trim() || String(value ?? "")),
          disabled: node.hasAttribute("disabled") && (node.localName === "option" || node.getAttribute("disabled") !== "false") };
        if (node.localName === "csdn-option" && node.childElementCount) {
          const slot = "option-" + i;
          if (node.slot !== slot) node.slot = slot;
          item[optionSlot] = slot;
        }
        return item;
      }) : this.localName === "csdn-time-select" || this.querySelector("csdn-option,option")
        ? this.items : this.convert(this.options.length ? this.options : this.data);
      this.nodes = this.results ?? items;
    }
    return this.nodes;
  }
  protected changed(key: string, value: string | null) {
    super.changed(key, value);
    if (key === "remote" && !this.has("remote")) {
      this.cancelSearch();
      this.results = this.leaves = this.nodes = undefined;
      this.cursor = -1;
    }
    if (key === "lazy" || key === "props") this.loadRoot();
    if (
      [
        "props", "node-key", "separator", "show-all-levels", "show-last-level", "check-strictly",
        "value-key",
        "data",
        "options",
        "multiple",
        "format",
        "start",
        "end",
        "step",
        "min-time",
        "max-time",
        "include-end-time",
      ].includes(key)
    ) {
      this.nodes = undefined;
      this.leaves = undefined;
      this.results = undefined;
      this.trail = [];
      this.rowSizes.clear();
      this.columnStarts = [];
      if (this.opened && (key === "options" || key === "data") &&
          (this.has("default-first-option") || this.has("highlight-first-item"))) {
        this.cursor = this.filtered.findIndex(item => !item.disabled);
      }
    }
  }
  private trigger = "";
  get mentionPrefix() { return this.trigger; }
  private mentionAt(text: string, caret: number, whole = false) {
    const raw = this.read("prefix", "@");
    const triggers = Array.isArray(raw) ? raw : [raw];
    const before = text.slice(0, caret);
    const split = this.str("split", " ");
    for (let i = before.length - 1; i >= 0; i--) {
      const prefix = before[i];
      if (triggers.includes(prefix)) return { prefix, start: i, pattern: before.slice(i + 1) };
      if (/[\r\n]/.test(prefix) || (!whole && prefix === split)) break;
    }
    return null;
  }
  private deleteMention(event: KeyboardEvent) {
    const input = this.input;
    if (!input || input.readOnly || input.disabled || input.selectionStart !== input.selectionEnd) return;
    const text = input.value;
    const end = input.selectionStart ?? text.length;
    const split = this.str("split", " ");
    const pos = split && text.slice(0, end).endsWith(split) ? end - split.length : end;
    const token = this.mentionAt(text, pos, true);
    if (!token?.pattern) return;
    const { prefix, pattern, start } = token;
    const match = this.checkIsWhole
      ? this.checkIsWhole(pattern, prefix)
      : this.has("whole") && this.flat.some(o => String(o.value) === pattern || o.label === pattern);
    if (!match) return;
    event.preventDefault();
    this.commit(text.slice(0, start) + text.slice(end));
    input.setSelectionRange(start, start);
    this.hide();
    this.emit("whole-remove", { pattern, prefix });
  }
  private pickMention(item: Option) {
    const input = this.input;
    if (!input) return;
    const text = input.value;
    const start = input.selectionStart ?? text.length;
    const token = this.mentionAt(text, start);
    if (!token) return;
    const split = this.str("split", " ");
    const tail = text.slice(input.selectionEnd ?? start);
    const head = text.slice(0, token.start + 1) + String(item.value ?? item.label) + split;
    this.commit(head + (tail.startsWith(split) ? tail.slice(split.length) : tail));
    input.setSelectionRange(head.length, head.length);
    this.emit("select", { ...item, prefix: token.prefix });
    this.hide();
  }
  private get editable() {
    return ["csdn-mention", "csdn-autocomplete"].includes(this.localName);
  }
  private get flat() {
    if (this.leaves) return this.leaves;
    const result: Option[] = [];
    const visit = (nodes: Option[], labels: string[], ids: any[]) =>
      nodes.forEach((o) => {
        const path = [...labels, o.label],
          values = [...ids, o.value];
        if (o.children?.length || this.lazy(o)) {
          if (this.localName === "csdn-select" || this.localName === "csdn-select-v2") {
            const group = { ...o, value: Symbol(o.label), disabled: true };
            this.groups.add(group);
            result.push(group);
            visit(o.disabled ? o.children!.map(child => ({ ...child, disabled: true })) : o.children!, [], []);
            return;
          }
          if (this.localName === "csdn-tree-select" || (this.localName === "csdn-cascader" && this.strict))
            result.push({ ...o, label: this.pathLabel(path), value: this.emitPath ? values : o.value });
          if (o.children) visit(o.children, path, values);
        } else if (!labels.length && !this.emitPath) result.push(o);
        else
          result.push({
            ...o,
            label: this.pathLabel(path),
            value: this.emitPath ? values : o.value,
          });
      });
    visit(this.source, [], []);
    for (const item of this.created)
      if (!result.some((o) => this.equal(o.value, item.value))) result.push(item);
    this.leaves = result;
    return result;
  }
  protected hide() {
    this.restoreOptions();
    this.hideTagHint();
    this.cancelSearch();
    this.composing = undefined;
    this.completed = undefined;
    this.openingFromMouse = false;
    if (this.results) {
      this.results = undefined;
      this.nodes = this.leaves = undefined;
    }
    clearTimeout(this.hoverTimer);
    this.monitor?.disconnect();
    this.rowSizes.clear();
    this.columnStarts = [];
    this.query = "";
    this.cursor = -1;
    this.start = 0;
    super.hide();
  }
  protected show() {
    if (this.opened || this.disabled || this.has("readonly")) return;
    this.hideTagHint();
    this.trail = [];
    if (this.localName === "csdn-cascader") {
      this.restoreTrail(this.getCheckedNodes()[0]?.pathValues ?? []);
    }
    if (this.localName === "csdn-tree-select") {
      const keys = this.treeMulti && Array.isArray(this.value) ? this.value : [this.value];
      const index = this.indexNodes();
      for (const key of keys) {
        if (key == null) continue;
        for (const id of index.find(key)?.pathValues.slice(0, -1) ?? [])
          if (!this.folded.has(id)) this.expanded.add(id);
      }
    }
    this.loadRoot();
    if (this.isSelect) {
      const value = this.multiple && Array.isArray(this.value) ? this.value.at(-1) : this.value;
      this.cursor = this.has("default-first-option") && this.searchable
        ? this.filtered.findIndex(item => !item.disabled)
        : this.filtered.findIndex(item => !item.disabled && this.equal(item.value, value));
    }
    super.show();
    if (!this.opened) return;
    this.projectOptions();
    if (this.searchable && (this.has("remote") || (this.isSelect && this.filterMethod)) && !this.query && !this.fetching)
      this.search("", true);
    if (!this.editable)
      this.panel?.querySelector<HTMLInputElement>(":scope > input[placeholder]")?.focus();
    const scroller = this.panel?.querySelector<HTMLElement>(".virtual");
    if (scroller) {
      const index = this.cursor;
      if (index > 0) {
        this.start = Math.max(0, index - 2);
        scroller.scrollTop = this.offsets(this.filtered).top(this.start);
        this.refresh();
      }
    }
    const width = this.str("fit-input-width", this.localName === "csdn-select-v2" ? "true" : "false");
    if (this.panel && width !== "false") {
      const px = Number(width);
      this.panel.style.width = px > 0 ? px + "px" : "var(--anchor-width)";
      this.panel.style.minWidth = "0";
    }
    const active = this.panel?.querySelector<HTMLElement>(".item.focus") ?? this.panel?.querySelector<HTMLElement>(".item.selected");
    if (active && this.panel) this.panel.scrollTop = active.offsetTop - this.panel.clientHeight / 2;
  }
  connectedCallback() {
    super.connectedCallback();
    if (this.isSelect) this.addEventListener("csdn-option-change", this.optionChanged, { signal: this.signal });
    this.loadRoot();
    this.watchOptions();
  }
  private watchOptions() {
    this.observer.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["label", "disabled", "value"],
    });
  }
  disconnectedCallback() {
    this.hideTagHint();
    this.restoreOptions();
    clearTimeout(this.hoverTimer);
    this.monitor?.disconnect();
    this.requests.clear();
    this.cancelSearch();
    this.composing = undefined;
    this.completed = undefined;
    this.query = "";
    this.results = this.nodes = this.leaves = undefined;
    this.cursor = -1;
    this.start = 0;
    this.observer.disconnect();
    super.disconnectedCallback();
  }
  private hoverTimer?: number;
  private cascadeQuery(text: string) {
    clearTimeout(this.timer);
    const request = ++this.request;
    const apply = () => {
      if (request !== this.request || !this.opened) return;
      this.query = text;
      this.cursor = -1;
      this.refresh();
    };
    if (!this.beforeFilter && (!text || !this.hasAttribute("debounce"))) return apply();
    const filter = async () => {
      try {
        if (await this.beforeFilter?.(text) !== false) apply();
      } catch {
        // 业务校验未通过时保留上一次筛选结果。
      }
    };
    const delay = this.num("debounce", 300);
    if (delay <= 0) void filter();
    else this.timer = window.setTimeout(filter, delay);
  }
  private cascade() {
    const columns = [this.source, ...this.trail.map(node => node.children ?? [])];
    const choice = (chain: Option[]) => {
      const node = chain.at(-1)!;
      return { ...node, value: this.emitPath ? chain.map(item => item.value) : node.value,
        label: this.pathLabel(chain.map(item => item.label)) };
    };
    const choices = (chain: Option[]): Option[] => {
      const node = chain.at(-1)!;
      if (node.disabled || (!this.strict && this.lazy(node))) return [];
      if (this.strict || !node.children?.length) return [choice(chain)];
      return node.children.flatMap(child => choices([...chain, child]));
    };
    const values = this.multiple ? (Array.isArray(this.value) ? this.value : []) : [this.value];
    const selected = (item: Option) => values.some((value: unknown) => this.equal(item.value, value));
    const virtual = this.has("virtual-scroll");
    const height = Math.max(1, this.num("height", 204));
    const step = Math.max(1, this.num("item-size", 34));
    const count = Math.ceil(height / step) + 4;
    return html`<div class="cascade">
      ${columns.map((column, depth) => {
        const start = virtual ? Math.min(this.columnStarts[depth] ?? 0, Math.max(0, column.length - count)) : 0;
        const slice = virtual ? column.slice(start, start + count) : column;
        return html`<div style=${virtual ? "max-height:" + height + "px;--step:" + step + "px" : nothing}
          @scroll=${(event: Event) => {
            this.panelScroll(event);
            if (!virtual) return;
            this.columnStarts[depth] = Math.max(0, Math.floor((event.target as HTMLElement).scrollTop / step) - 2);
            this.refresh();
          }}>
        ${start ? html`<div style="height:${start * step}px"></div>` : nothing}
        ${slice.map(node => {
          const parent = !!node.children?.length || this.lazy(node);
          const chain = [...this.trail.slice(0, depth), node];
          const targets = this.multiple ? choices(chain) : [choice(chain)];
          const count = targets.filter(selected).length;
          const checked = !!targets.length && count === targets.length;
          const toggle = () => {
            if (!this.multiple || targets.length === 1) {
              if (targets.length) this.pick(targets[0]);
              return;
            }
            const next = checked
              ? values.filter((v: unknown) => !targets.some(item => this.equal(v, item.value)))
              : [...values, ...targets.filter(item => !selected(item)).map(item => item.value)];
            this.commit(next);
          };
          const expand = () => {
            if (node.disabled || !parent || this.trail[depth]?.value === node.value) return;
            this.columnStarts.length = depth + 1;
            this.trail = chain;
            this.panel?.querySelectorAll<HTMLElement>(".cascade > div").forEach((col, i) => {
              if (i > depth) col.scrollTop = 0;
            });
            this.loadBranch(node);
            this.refresh();
            this.emit("expand-change", chain.map(item => item.value));
          };
          return html`<div class="cascade-item"
            @mouseenter=${() => {
              if (this.props.expandTrigger !== "hover") return;
              clearTimeout(this.hoverTimer);
              if (this.props.hoverThreshold > 0) this.hoverTimer = window.setTimeout(expand, this.props.hoverThreshold);
              else expand();
            }} @mouseleave=${() => clearTimeout(this.hoverTimer)}>
            ${(this.multiple || this.strict) && this.props.showPrefix !== false ? html`<input
              type=${this.multiple ? "checkbox" : "radio"}
              aria-label=${node.label} .checked=${checked}
              .indeterminate=${!!count && !checked} ?disabled=${node.disabled || !targets.length}
              @input=${(e: Event) => e.stopPropagation()}
              @change=${(e: Event) => { e.stopPropagation(); toggle(); }} />` : nothing}
            <button
              aria-expanded=${parent ? this.trail[depth]?.value === node.value : nothing}
              class="item ${this.trail[depth]?.value === node.value || checked ? "selected" : ""}"
              ?disabled=${node.disabled}
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => {
                if (parent) expand();
                if ((!parent && (this.props.checkOnClickLeaf !== false || !(this.multiple || this.strict))) || (this.props.checkOnClickNode && (this.multiple || this.strict))) toggle();
              }}
            >
              ${this.scopedSlot("default", { data: node, node: {
                ...node, level: depth + 1, checked, isLeaf: !parent, isDisabled: !!node.disabled,
                pathValues: chain.map(item => item.value), pathLabels: chain.map(item => item.label),
              } }, node.label)}${this.requests.pending(node.value) ? renderIcon("loading") : parent ? renderIcon("arrow-right") : ""}
            </button>
          </div>`;
        })}
        ${virtual ? html`<div style="height:${(column.length - start - slice.length) * step}px"></div>` : nothing}
      </div>`;
      })}
    </div>`;
  }
  private get treeMulti() {
    return (
      this.localName === "csdn-tree-select" && (this.multiple || this.has("show-checkbox"))
    );
  }
  private treeState(change?: { id: unknown; checked: boolean; deep?: boolean }) {
    const state = treeSelection(
      this.source,
      (node) => node.value ?? node.id ?? node.label ?? node.name,
      Array.isArray(this.value) ? this.value : [],
      this.strict,
      change,
    );
    if (Array.isArray(this.value) && this.cacheData?.length) {
      const cached = this.cachedNodes();
      for (const id of this.value) if (!(change && !change.checked && this.equal(change.id, id)) && cached.has(this.identity(id)) &&
        !this.flat.some(node => this.equal(node.value, id))) state.checked.add(id);
    }
    return state;
  }
  private tree(
    nodes: Option[],
    state: ReturnType<typeof treeSelection> | undefined,
    depth = 0,
    index = this.renderContent || this.props.class || this.hasScope("default") || this.filterNodeMethod ? this.indexNodes() : undefined,
    matches?: Set<unknown>,
  ): ReturnType<typeof html> {
    return html`${nodes
      .filter((node) => !matches || matches.has(node.value))
      .map((node) => {
        const open = this.isOpen(node.value);
        const checked = state?.checked.has(node.value);
        const partial = state?.half.has(node.value);
        const context = index?.find(node.value);
        if (context) context.isLeaf = !node.children?.length && !this.lazy(node);
        const presentation = nodePresentation(this, context, this.props.class, this.renderContent);
        const current = this.getCurrentKey() === node.value;
        const leaf = !node.children?.length && !this.lazy(node);
        if (open && !this.query && this.lazy(node) && !this.requests.pending(node.value)) {
          queueMicrotask(() => {
            if (this.opened && this.isConnected && this.isOpen(node.value) &&
              !this.requests.pending(node.value) && this.flat.some(item => this.equal(item.value, node.value) && this.lazy(item)))
              this.loadBranch(node);
          });
        }
        const expand = () => {
          if (open) { this.expanded.delete(node.value); this.folded.add(node.value); }
          else {
            if (this.has("accordion")) for (const sibling of nodes) {
              this.expanded.delete(sibling.value);
              this.folded.add(sibling.value);
            }
            this.expanded.add(node.value);
            this.folded.delete(node.value);
            this.loadBranch(node);
          }
          this.emit(open ? "node-collapse" : "node-expand", node);
          this.refresh();
        };
        return html`<div class="tree-item ${current && this.has("highlight-current") ? "active" : ""} ${presentation.classes}"
          part=${current ? "node current" : "node"} role="treeitem"
          aria-checked=${state ? partial ? "mixed" : !!checked : nothing} aria-selected=${current}
          aria-expanded=${leaf ? nothing : open} aria-level=${depth+1} aria-label=${node.label}
          data-depth=${depth} style="padding-left:${depth * this.num("indent", 14)}px">
          ${
            node.children?.length || this.lazy(node)
              ? html`<button
                aria-label=${open ? this.t("tree.collapse", "收起") : this.t("tree.expand", "展开")}
                aria-expanded=${open}
                @mousedown=${(e: Event) => e.preventDefault()}
                @click=${expand}
              >
                ${this.requests.pending(node.value) ? renderIcon("loading") : renderIcon(open ? "arrow-down" : "arrow-right")}
              </button>`
              : html`<span>·</span>`
          }
          ${
            state
              ? html`<input type="checkbox" part="checkbox" aria-label=${node.label}
             .checked=${!!checked} .indeterminate=${!!partial} ?disabled=${node.disabled || this.disabled}
             @input=${(e: Event) => e.stopPropagation()}
             @change=${(e: Event) => {
               e.stopPropagation();
               this.pick(node);
             }} />`
              : nothing
          }
          <button
            part="label" class="item ${checked || this.value === node.value ? "selected" : ""}"
            @mousedown=${(e: Event) => e.preventDefault()}
            ?disabled=${node.disabled}
            @click=${() => {
              const toggle = this.has("check-on-click-node") || (leaf && this.str("check-on-click-leaf") !== "false");
              if (!state || toggle) this.pick(node);
              else {
                this.currentKey = node.value;
                this.emit("node-click", node);
                this.emit("current-change", node);
                this.refresh();
              }
              if (state && !leaf && this.str("expand-on-click-node") !== "false") expand();
            }}
          >
            ${presentation.content ?? this.scopedSlot("default", { data: context?.data ?? node, node: context, store: this }, node.label)}
          </button>
        </div>
        ${open && node.children ? this.tree(node.children, state, depth + 1, index, matches) : nothing}`;
      })}`;
  }
  private pick(item: Option) {
    if (item.disabled || this.has("loading") || this.fetching || this.disabled || this.has("readonly")) return;
    if (this.localName === "csdn-mention") return this.pickMention(item);
    const v = this.value,
      arr = Array.isArray(v) ? v : [];
    const key = item.value;
    const exists = arr.some((x) => this.equal(x, key));
    if (
      !exists &&
      this.multiple &&
      !this.treeMulti &&
      this.num("multiple-limit", 0) > 0 &&
      arr.length >= this.num("multiple-limit", 0)
    )
      return;
    if (
      this.has("allow-create") &&
      !this.flat.includes(item) &&
      !this.flat.some((o) => this.equal(o.value, key))
    ) {
      this.created.push(item);
      this.leaves = undefined;
    }
    if (!this.editable) this.cache.set(this.identity(key), item);
    const next = this.treeMulti
      ? [...this.treeState({ id: key, checked: !this.treeState().checked.has(key) }).checked]
        : this.localName === "csdn-autocomplete"
          ? item.label
          : this.multiple
            ? exists
              ? arr.filter((x) => !this.equal(x, key))
              : [...arr, key]
            : key;
    if ((this.str("reserve-keyword") === "false" || this.created.includes(item)) && this.multiple) {
      this.query = "";
      this.cursor = -1;
    }
    this.currentKey = key;
    if (this.hintEvents) this.hideTagHint();
    this.commit(next);
    if (this.localName === "csdn-tree-select") {
      this.emit("node-click", item);
      this.emit("current-change", item);
      if (this.treeMulti) {
        this.emit("check-change", this.getCheckedKeys());
        this.emit("check", {data:item, checkedKeys:this.getCheckedKeys(), halfCheckedKeys:this.getHalfCheckedKeys(), checkedNodes:this.getCheckedNodes(), halfCheckedNodes:this.getHalfCheckedNodes()});
      }
    }
    if (exists && this.multiple) this.emit("remove-tag", key);
    this.emit("select", this.localName === "csdn-autocomplete" ? this.rawItems.get(item) ?? item : item);
    if (!this.multiple && !this.treeMulti) {
      const returnFocus = this.opened && !this.editable;
      this.hide();
      // 外部面板收起时，浏览器会同时移除正在聚焦的搜索框。
      if (returnFocus && this.isConnected && !this.opened) this.restoreFocus();
    }
  }
  private tagScope(tags: Option[]) {
    // 自定义标签需要全部已选项，包含被折叠的项和不在当前搜索结果中的项。
    const items = this.flat;
    return {
      data: tags.map(item => ({
        ...item, index: items.indexOf(item), currentLabel: item.label, isDisabled: !!item.disabled,
      })),
      selectDisabled: this.disabled,
      deleteTag: (event: MouseEvent, tag: Option) => {
        event.stopPropagation();
        // 回调可能在异步确认之后执行，不能把已经移除的标签重新选中。
        if (!this.multiple || !Array.isArray(this.value) || !this.value.some(v => this.equal(v, tag.value))) return;
        this.pick(this.flat.find(item => this.equal(tag.value, item.value)) ?? tag);
      },
    };
  }
  private cascadeTags(selections: Option[], labels: (string | undefined)[]) {
    const data = selections.map((item, key) => ({
      key, node: item, text: item.label, closable: !this.disabled && !item.disabled, hitState: false,
    }));
    return {
      labels, value: this.value, data,
      deleteTag: ({ node }: { node: Option }) => {
        if (!Array.isArray(this.value) || !this.value.some(value => this.equal(value, node.value))) return;
        this.pick(node);
      },
    };
  }
  private hintEvents?: AbortController;
  private hintTimer?: number;
  private hideTagHint = () => {
    window.clearTimeout(this.hintTimer);
    this.hintEvents?.abort();
    this.hintEvents = undefined;
    const hint = this.shadowRoot?.querySelector<HTMLElement>(".tag-hint");
    if (!hint || hint.hidden) return;
    if (hint.isConnected) hint.hidePopover?.();
    hint.hidden = true;
  };
  private showTagHint = (event: Event) => {
    if (this.opened) return;
    const anchor = event.currentTarget as HTMLElement;
    const hint = anchor.querySelector<HTMLElement>(".tag-hint");
    if (!hint) return;
    window.clearTimeout(this.hintTimer);
    if (!hint.hidden) return;
    this.hintEvents?.abort();
    const { signal } = this.hintEvents = new AbortController();
    hint.hidden = false;
    hint.showPopover?.();
    const place = () => {
      if (!hint.isConnected) return this.hideTagHint();
      placePanel(hint, anchor.getBoundingClientRect(), "bottom", 6);
    };
    place();
    window.addEventListener("resize", place, { signal });
    document.addEventListener("scroll", place, { capture: true, signal });
  };
  private tagContent(tags: Option[], maxTags: number) {
    if (this.hasScope("tag")) return this.scopedSlot("tag", this.tagScope(tags), nothing);
    const visible = this.has("collapse-tags") ? tags.slice(0, maxTags) : tags;
    const pill = (item: Option) => html`
      <span class="pill" data-type=${this.str("tag-type", "info")} data-effect=${this.str("tag-effect", "light")}>
        ${this.hasScope("label")
          ? this.scopedSlot("label", { label: item.label, value: item.value, index: this.flat.indexOf(item) }, item.label)
          : item.label}
        ${item.disabled || this.disabled ? nothing : html`<button type="button"
          aria-label=${this.t("select.removeTag", "移除{label}", { label: item.label })}
          @mousedown=${(e: Event) => e.preventDefault()}
          @click=${(e: Event) => { e.stopPropagation(); this.pick(item); }}>${renderIcon("close")}</button>`}
      </span>
    `;
    const remaining = tags.length - visible.length;
    const hint = this.has("collapse-tags-tooltip");
    return html`${visible.map(pill)}${remaining ? html`
      <span class="pill collapsed" tabindex=${hint ? 0 : nothing}
        @focus=${this.showTagHint} @mouseenter=${this.showTagHint}
        @focusout=${(event: FocusEvent) => {
          if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) this.hideTagHint();
        }}
        @mouseleave=${() => { this.hintTimer = window.setTimeout(this.hideTagHint, 120); }}>
        +${remaining}
        ${hint ? html`<span hidden popover="manual" role="tooltip" class="tag-hint"
          @mouseenter=${() => window.clearTimeout(this.hintTimer)}
          @click=${(e: Event) => e.stopPropagation()}>
          ${tags.slice(visible.length).map(pill)}
        </span>` : nothing}
      </span>` : nothing}`;
  }
  private get filtered() {
    const items = this.flat;
    if (this.localName === "csdn-cascader" && typeof this.filterMethod === "function" && this.query)
      return items.filter(item => (this.filterMethod as (option: Option, query: string) => boolean)(item, this.query));
    if (this.localName === "csdn-tree-select" && this.query && !this.has("remote") && !this.filterMethod) {
      const shown = new Set<unknown>();
      const query = this.query.toLowerCase();
      for (const node of this.indexNodes().all) {
        const match = this.filterNodeMethod
          ? this.filterNodeMethod(this.query, node.data, node)
          : node.label.toLowerCase().includes(query);
        if (match) for (const id of node.pathValues) shown.add(id);
      }
      return items.filter(item => shown.has(item.value));
    }
    if (this.filterOption === false || this.str("filter-option") === "false") return items;
    if (!this.query || this.has("remote") || this.fetchSuggestions || this.filterMethod) return items;
    const pattern = this.query.toLowerCase();
    const result: Option[] = [];
    let group: Option | undefined;
    for (const option of items) {
      if (this.groups.has(option)) {
        group = option;
        continue;
      }
      if (this.filterOption ? this.filterOption(this.query, option) : option.label.toLowerCase().includes(pattern)) {
        if (group) result.push(group);
        group = undefined;
        result.push(option);
      }
    }
    return result;
  }
  private navigateHierarchy(event: KeyboardEvent) {
    const root = this.panel;
    if (!root) return;
    const target = event.target as HTMLElement;
    if (target.tagName === "INPUT" && (target as HTMLInputElement).type !== "checkbox" &&
        ["ArrowLeft", "ArrowRight", "Home", "End", " "].includes(event.key)) return;
    const cascader = this.localName === "csdn-cascader";
    const row = target.closest<HTMLElement>(".tree-item,.cascade-item");
    const container = cascader ? row?.parentElement ?? root.querySelector(".cascade > div") : root;
    if (!container) return;
    const options = Array.from(container.querySelectorAll<HTMLButtonElement>(".item:not(:disabled)"));
    const current = row?.querySelector<HTMLButtonElement>(".item");
    const index = current ? options.indexOf(current) : -1;
    const toggle = row?.querySelector<HTMLButtonElement>("button[aria-expanded]");
    let next: HTMLElement | null | undefined;
    switch (event.key) {
      case "ArrowDown": next = options[index + 1] ?? options[0]; break;
      case "ArrowUp": next = options[index - 1] ?? options.at(-1); break;
      case "Home": next = options[0]; break;
      case "End": next = options.at(-1); break;
      case "ArrowRight":
        if (!current) next = options[0];
        else if (cascader) {
          if (current.hasAttribute("aria-expanded")) {
            current.click();
            next = container.nextElementSibling?.querySelector(".item:not(:disabled)");
          }
        } else if (toggle?.getAttribute("aria-expanded") === "false") toggle.click();
        else if (toggle) next = options[index + 1];
        break;
      case "ArrowLeft":
        if (cascader) next = container.previousElementSibling?.querySelector(".item.selected");
        else if (toggle?.getAttribute("aria-expanded") === "true") toggle.click();
        else if (row) {
          const level = Number(row.dataset.depth);
          next = options.slice(0, index).reverse().find(option => Number(option.parentElement?.dataset.depth) < level);
        }
        break;
      case "Enter": (current ?? options[0])?.click(); break;
      case " ": (row?.querySelector<HTMLElement>("input") ?? current)?.click(); break;
      default: return;
    }
    event.preventDefault();
    if (!this.opened) this.restoreFocus();
    else next?.focus();
  }
  protected view() {
    const timeSelect = this.localName === "csdn-time-select";
    const autocomplete = this.localName === "csdn-autocomplete";
    const items = this.flat,
      v = this.value,
      treeState = this.treeMulti ? this.treeState() : undefined,
      multi = this.multiple || this.treeMulti,
      virtual = this.localName === "csdn-select-v2";
    const selected = (x: Option) =>
      treeState
        ? treeState.checked.has(x.value)
        : multi
          ? Array.isArray(v) && v.some((y) => this.equal(y, x.value))
          : this.equal(x.value, v);
    const selections = items.filter(selected);
    if (this.isSelect) {
      const kept = new Set(selections.map(item => this.identity(item.value)));
      if (multi && Array.isArray(v)) for (const value of v) kept.add(this.identity(value));
      else kept.add(this.identity(v));
      for (const key of this.cache.keys()) if (!kept.has(key)) this.cache.delete(key);
      for (const item of selections) this.cache.set(this.identity(item.value), item);
    }
    const selectedLabels = selections
      .map((o) => (this.has("show-last-level") ? o.label.split(" / ").at(-1) : o.label));
    if (this.treeMulti && Array.isArray(v) && this.cacheData?.length) {
      const cached = this.cachedNodes();
      for (const id of v) {
        const text = cached.get(this.identity(id));
        if (text && !items.some(item => this.equal(id, item.value))) selectedLabels.push(text);
      }
    }
    if (!this.treeMulti && !selectedLabels.length && v !== "" && v != null) {
      const cached = this.selectedLabel;
      if (Array.isArray(cached)) selectedLabels.push(...cached.filter(Boolean));
      else if (cached) selectedLabels.push(cached);
    }
    if (this.localName === "csdn-cascader" && this.multiple && !this.strict && this.str("show-checked-strategy") === "parent") {
      const collect = (nodes: Option[], path: Option[]): { labels: string[]; full: boolean } => {
        const labels: string[] = [];
        let full = true;
        for (const item of nodes) {
          if (item.disabled) continue;
          const chain = [...path, item];
          const sub = item.children?.length ? collect(item.children, chain) : undefined;
          const value = this.emitPath ? chain.map(o => o.value) : item.value;
          if (sub ? sub.full && sub.labels.length : selected({ ...item, value }))
            labels.push(this.pathLabel(chain.map(o => o.label)));
          else {
            full = false;
            if (sub) labels.push(...sub.labels);
          }
        }
        return { labels, full };
      };
      selectedLabels.splice(0, selectedLabels.length, ...collect(this.source, []).labels);
    }
    const maxTags = Math.max(1, this.num("max-collapse-tags", 1));
    const labels = !multi && this.emptyValues.includes(v) ? "" :
      this.has("collapse-tags") && selectedLabels.length > maxTags
        ? selectedLabels.slice(0, maxTags).join("、") + " +" + (selectedLabels.length - maxTags)
        : selectedLabels.join("、");
    const cachedTree = this.treeMulti ? this.cachedNodes() : undefined;
    const tags = this.multiple && this.localName !== "csdn-cascader" && Array.isArray(v)
      ? v.map(value => selections.find(option => this.equal(option.value, value)) ??
          (this.isSelect ? this.cache.get(this.identity(value)) : undefined) ??
          { value, label: cachedTree?.get(this.identity(value)) ?? String(value), disabled: false }) : [];
    const busy = this.has("loading") || this.fetching || this.requests.pending();
    let filtered = this.filtered;
    if (
      this.has("allow-create") &&
      this.searchable &&
      this.query.trim() &&
      !items.some((o) => o.label === this.query)
    )
      filtered = [{ label: this.query, value: this.query }, ...filtered];
    const limit = this.num("multiple-limit", 0);
    const blocked = (o: Option) =>
      o.disabled || (limit > 0 && multi && Array.isArray(v) && v.length >= limit && !selected(o));
    const hierarchy = this.localName === "csdn-tree-select" || (!this.query && this.localName === "csdn-cascader");
    const key = (e: KeyboardEvent) => {
      if (this.composing || e.isComposing || e.keyCode === 229) {
        e.stopPropagation();
        return;
      }
      if (this.disabled || this.has("readonly") || (e.target as HTMLElement).closest?.(".pill,[slot=header],[slot=footer]")) return;
      const command = e.key || e.code;
      const enter = command === "Enter" || command === "NumpadEnter";
      if (command === "Tab" && this.opened) { this.hide(); return; }
      if ((enter || command === " ") && !this.opened && !this.editable) {
        e.preventDefault();
        this.show();
        return;
      }
      if (this.localName === "csdn-mention" && e.key === "Backspace") return this.deleteMention(e);
      if (e.key === "Backspace" && !this.query && tags.length) {
        const last = tags.slice().reverse().find(item => !item.disabled);
        if (last) { e.preventDefault(); this.pick(last); }
        return;
      }
      if (command === "Escape") {
        if (!this.opened) return;
        e.stopPropagation();
        e.preventDefault();
        if ((this.isSelect || this.localName === "csdn-tree-select") && this.query) {
          this.query = "";
          this.start = 0;
          this.cursor = -1;
          this.search("");
          this.refresh();
          return;
        }
        this.hide();
        if (!this.editable) this.restoreFocus();
        return;
      }
      if (enter && autocomplete) return this.handleKeyEnter(e);
      if (busy && (enter || command === "ArrowDown" || command === "ArrowUp")) {
        e.preventDefault();
        return;
      }
      if (hierarchy && this.opened) return this.navigateHierarchy(e);
      if (enter && this.opened) {
        e.preventDefault();
        const opt =
          (!this.isSelect || this.has("allow-create")) &&
          (this.cursor < 0 || (this.cursor === 0 && filtered[0] && blocked(filtered[0])))
            ? filtered.find((item) => !blocked(item))
            : filtered[this.cursor];
        if (opt && !blocked(opt)) this.pick(opt);
        else if (!opt && this.has("select-when-unmatched")) {
          this.emit("select", { value: this.query, label: this.query });
          this.hide();
        }
      }
      const jump = ["Home", "End", "PageDown", "PageUp"].includes(command);
      if (jump && (!this.opened || (!this.isSelect && this.localName !== "csdn-autocomplete"))) return;
      if (jump || command === "ArrowDown" || command === "ArrowUp") {
        e.preventDefault();
        if (!this.opened) {
          this.show();
          if (this.isSelect) return;
        }
        const len = filtered.length;
        if (!len) return;
        let step = ["ArrowDown", "PageDown", "Home"].includes(command) ? 1 : -1;
        if (autocomplete && this.cursor < 0 && command === "ArrowUp" && this.str("loop-navigation") === "false") return;
        let i = this.cursor < 0 && step < 0 ? len : this.cursor;
        if (jump) {
          const next = command === "Home" ? 0 : command === "End" ? len - 1
            : Math.min(len - 1, Math.max(0, this.cursor + step * 10));
          if (next === 0 || next === len - 1) step = next === 0 ? 1 : -1;
          i = next - step;
        }
        for (let n = 0; n < len; n++) {
          i += step;
          if ((i < 0 || i >= len) && (jump || this.str("loop-navigation") === "false")) {
            if (autocomplete && i < 0 && !jump) this.cursor = -1;
            break;
          }
          i = (i + len) % len;
          if (!blocked(filtered[i])) {
            this.cursor = i;
            break;
          }
        }
        const scroller = this.panel?.querySelector(".virtual");
        if (scroller && this.cursor >= 0) {
          const { top, index } = this.offsets(filtered);
          if (top(this.cursor) < scroller.scrollTop) scroller.scrollTop = top(this.cursor);
          if (top(this.cursor + 1) > scroller.scrollTop + this.viewport)
            scroller.scrollTop = top(this.cursor + 1) - this.viewport;
          this.start = Math.max(0, index(scroller.scrollTop) - 2);
        }
        this.refresh();
        this.panel?.querySelector(".focus")?.scrollIntoView?.({ block: "nearest" });
      }
    };
    const update = (e: Event) => {
      e.stopPropagation();
      const input = e.target as HTMLInputElement;
      const text = input.value;
      if (this.composing || (e as InputEvent).isComposing || this.disabled || this.has("readonly")) return;
      if (this.completed === text && e.type === "input") {
        this.completed = undefined;
        return;
      }
      this.completed = undefined;
      const mention = this.localName === "csdn-mention";
      const token = mention ? this.mentionAt(text, input.selectionStart ?? text.length) : null;
      if (this.editable) this.commit(text, false);
      if (mention && !token) {
        this.hide();
        return;
      }
      if (this.localName === "csdn-autocomplete" && !text && this.str("trigger-on-focus") === "false") {
        this.hide();
        return;
      }
      if (this.localName === "csdn-cascader") return this.cascadeQuery(text);
      this.query = token?.pattern ?? text;
      if (autocomplete && !this.opened) this.show();
      this.search(this.query);
      if (token) { this.trigger = token.prefix; this.emit("search", this.query); }
      this.cursor = this.has("default-first-option") || this.has("highlight-first-item")
        ? this.filtered.findIndex(item => !item.disabled) : -1;
      this.start = 0;
      if (!autocomplete && !this.opened) this.show();
      this.refresh();
      const scroller = this.panel?.querySelector(".virtual");
      if (scroller) scroller.scrollTop = 0;
    };
    const beginComposition = (event: CompositionEvent) => {
      this.completed = undefined;
      this.composing = event.target as HTMLInputElement;
      this.cancelSearch();
    };
    const endComposition = (event: CompositionEvent) => {
      if (!this.composing || this.composing !== event.target) return;
      this.composing = undefined;
      update(event);
      // 部分浏览器会在 compositionend 后再派发一次包含相同文本的 input。
      this.completed = (event.target as HTMLInputElement).value;
    };
    const activeId = this.opened && !busy && this.cursor >= 0 && filtered[this.cursor]
      ? this.listId + "-" + this.cursor : nothing;
    const toggle = () => {
      if (!this.opened) this.show();
      else if (!this.openingFromMouse) this.hide();
      this.openingFromMouse = false;
    };
    const down = () => { this.openingFromMouse = this.has("automatic-dropdown") && !this.opened; };
    const focusField = () => {
      if (!this.restoringFocus && this.has("automatic-dropdown")) this.show();
    };
    const multiline = this.localName === "csdn-mention" && this.str("type") === "textarea";
    const inputTag = multiline ? literal`textarea` : literal`input`;
    const hint = this.str(
      "placeholder",
      this.editable ? this.t("autocomplete.placeholder", "请输入")
        : timeSelect ? this.t("timeSelect.placeholder", "选择时间") : this.t("select.placeholder", "请选择"),
    );
    const rowSlot = virtual || this.localName === "csdn-autocomplete" ? "default" :
      this.localName === "csdn-mention" ? "label" : "suggestion-item";
    const row = (o: SlottedOption, i: number) =>
      html`<button
        data-index=${i}
        id=${this.listId + "-" + i}
        style=${virtual ? this.dynamicRows ? "height:auto;white-space:normal;overflow-wrap:anywhere" : "height:"+this.itemHeight+"px;min-height:0;overflow:hidden" : nothing}
        role="option"
        aria-selected=${selected(o)}
        class="item ${this.groups.has(o) ? "group" : ""} ${selected(o) ? "selected" : ""} ${i === this.cursor ? "focus" : ""}"
        ?disabled=${blocked(o)}
        @mousedown=${(e: Event) => e.preventDefault()}
        @mouseenter=${() => {
          if (!blocked(o) && this.cursor !== i) { this.cursor = i; this.refresh(); }
        }}
        @click=${() => this.pick(o)}
      >
        ${virtual && this.groups.has(o) ? o.label : this.scopedSlot(
          rowSlot, { ...o, item: this.rawItems.get(o) ?? o, index: i, selected: selected(o), disabled: !!blocked(o) },
          o[optionSlot] ? html`<slot style="display:block;flex:1" name=${o[optionSlot]}>${o.label}</slot>` : o.label,
        )}${selected(o) ? renderIcon("check") : ""}
      </button>`;
    return html`<div class="select ${this.size}" @keydown=${key}>
      ${
        this.editable
          ? staticHtml`<div class="editable">
            <slot name="prepend"></slot><slot name="prefix"></slot>
            <${inputTag}
            rows=${multiline ? this.str("rows", "2") : nothing}
            maxlength=${this.str("maxlength") || nothing}
            autocomplete=${this.str("autocomplete", "off")}
            placeholder=${hint}
            role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-expanded=${this.opened}
            aria-controls=${this.opened ? this.listId : nothing} aria-activedescendant=${activeId}
            aria-label=${this.str("aria-label", hint)}
            name=${this.str("name") || nothing} tabindex=${this.str("tabindex") || nothing}
            ?readonly=${this.has("readonly")}
            .value=${live(this.composing?.value ?? String(v ?? ""))}
            ?disabled=${this.disabled}
            @input=${update}
            @compositionstart=${beginComposition} @compositionend=${endComposition}
            @change=${(e: Event) => {
              e.stopPropagation();
              this.emit("change");
            }}
            @focus=${() => {
              if (
                this.localName === "csdn-autocomplete" &&
                this.str("trigger-on-focus") !== "false"
              ) {
                this.show();
                this.query = String(v ?? "");
                this.search(this.query);
              }
            }}
          ></${inputTag}>
          ${this.has("clearable") && v && !this.disabled && !this.has("readonly") ? html`
            <button aria-label=${this.t("select.clear", "清空")} @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => { this.clearCheckedNodes(); this.hide(); }}>
              ${renderIcon(this.str("clear-icon", "close"))}
            </button>` : nothing}
            <slot name="suffix"></slot><slot name="append"></slot>
          </div>`
          : html`<div class="row" style="flex-wrap:nowrap">
            ${tags.length || (this.multiple && this.localName !== "csdn-cascader" && this.hasScope("tag")) ? html`<div class="field tags" role="combobox"
              tabindex=${this.disabled ? "-1" : this.str("tabindex","0")}
              aria-disabled=${this.disabled} aria-expanded=${this.opened}
              aria-label=${this.str("aria-label",hint)}
              aria-controls=${this.opened ? this.listId : nothing} aria-activedescendant=${activeId}
              @focus=${focusField}
              @mousedown=${down} @click=${toggle}>
              <slot name="prefix"></slot>
              <span class="fill">
                <slot name="tag">${this.tagContent(tags, maxTags)}</slot>
              </span>
              ${renderIcon(this.str("suffix-icon","arrow-down"))}
            </div>` : html`<button
              class="field"
              role="combobox"
              aria-label=${this.str("aria-label") || nothing} name=${this.str("name") || nothing} tabindex=${this.str("tabindex") || nothing}
              @focus=${focusField}
              aria-expanded=${this.opened}
              aria-controls=${this.opened ? this.listId : nothing} aria-activedescendant=${activeId}
              ?disabled=${this.disabled}
              @mousedown=${down} @click=${toggle}
            >
              <slot name="prefix">${timeSelect ? renderIcon(this.str("prefix-icon", "clock")) : nothing}</slot><span title=${this.has("collapse-tags-tooltip") ? selectedLabels.join("、") : nothing} class="fill ${labels ? "" : "muted"}">${this.localName === "csdn-cascader" && this.multiple && labels
                ? html`<slot name="tag" @click=${(e: Event) => e.stopPropagation()}>${this.scopedSlot("tag",
                    this.cascadeTags(selections, selectedLabels), labels)}</slot>`
                : html`<slot name="label">${labels ? this.scopedSlot("label", { label: labels, value: v, index: items.indexOf(selections[0]) }, labels) : hint}</slot>`}</span>${this.has("remote") && !this.has("remote-show-suffix") ? nothing : renderIcon(
                this.str("suffix-icon", "arrow-down"),
              )}
            </button>`}
            ${
              (timeSelect ? this.str("clearable") !== "false" : this.has("clearable")) && (labels || tags.length)
                ? html`<button
                  aria-label=${this.t("select.clear", "清空")}
                  ?disabled=${this.disabled}
                  @click=${() => {
                    this.clearCheckedNodes();
                  }}
                >
                  ${renderIcon(this.str("clear-icon", "close"))}
                </button>`
                : null
            }
          </div>`
      }
      ${
        this.renderPanel
          ? html`<div class="popup ${this.str("popper-class")}" part="panel" popover="manual" @scroll=${this.panelScroll}
              id=${this.listId} role=${hierarchy ? nothing : "listbox"} aria-busy=${busy}
              @keydown=${(event: KeyboardEvent) => {
                if ((event.currentTarget as Element).getRootNode() !== this.shadowRoot) key(event);
              }}
              style=${typeof this.popperStyle === "string" ? this.popperStyle : styleMap(this.popperStyle)}><slot name="header"></slot>
            ${
              this.searchable
                ? html`<input autocomplete=${this.str("autocomplete","off")} placeholder=${this.t("select.search", "搜索")} .value=${live(this.composing?.value ?? this.query)}
                    aria-activedescendant=${activeId} @input=${update} @change=${(event: Event) => event.stopPropagation()}
                    @compositionstart=${beginComposition} @compositionend=${endComposition} />`
                : null
            }
            ${
              busy
                ? this.has("hide-loading")
                  ? nothing
                  : html`<div class="empty muted"><slot name="loading">${this.str("loading-text", this.t("select.loading", "加载中…"))}</slot></div>`
                : filtered.length === 0 && !(hierarchy && this.source.length && !this.query)
                  ? html`<div class="empty muted"><slot name="empty">${this.query
                      ? this.str("no-match-text", this.t("select.noMatch", "暂无匹配项"))
                      : this.str("no-data-text", this.t("select.noData", "暂无数据"))}</slot></div>`
                  : hierarchy
                    ? this.localName === "csdn-cascader"
                      ? this.cascade()
                      : html`<div role="tree" aria-multiselectable=${this.treeMulti}>${this.tree(this.source, treeState, 0, undefined,
                          this.query ? new Set(filtered.map(item => item.value)) : undefined)}</div>`
                    : virtual
                      ? this.virtualList(filtered, row)
                      : filtered.map(row)
            }<slot name="footer"></slot>
          </div>`
          : null
      }
    </div>`;
  }
}
for (const name of ["select", "select-v2", "autocomplete", "mention", "cascader", "tree-select"])
  define(
    name,
    class extends Select {},
    "cache-data highlight-current indent accordion expand-on-click-node check-on-click-node check-on-click-leaf append-to teleported effect popper-options fallback-placements tag-type tag-effect persistent item-height estimated-option-height scrollbar-always-on fit-input-width remote-show-suffix virtual-scroll item-size show-checked-strategy whole rows maxlength autocomplete filter-option lazy node-key default-expand-all default-expanded-keys separator show-all-levels trigger-on-focus select-when-unmatched highlight-first-item loop-navigation debounce hide-loading prefix filterable show-checkbox check-strictly clear-icon show-last-level collapse-tags max-collapse-tags collapse-tags-tooltip multiple-limit allow-create reserve-keyword remote default-first-option automatic-dropdown aria-label tabindex value-key props suffix-icon loading-text no-data-text no-match-text popper-class offset split",
  );

declare global {
  interface HTMLElementTagNameMap {
    "csdn-select": Select;
    "csdn-select-v2": Select;
    "csdn-autocomplete": Select;
    "csdn-mention": Select;
    "csdn-cascader": Select;
    "csdn-tree-select": Select;
  }
}
