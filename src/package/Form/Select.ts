import { PopupElement } from "../../utils/PopupElement";
import { TreeRequests, treeNodes, nodePresentation, type TreeRenderer, type TreeTarget, type TreeLoader } from "../../utils/treeNodes";
import { treeSelection } from "../../utils/treeSelection";
import { renderIcon } from "../../icons/lit";
import { live } from "lit-html/directives/live.js";
import { html as staticHtml, literal } from "lit-html/static.js";
import { styleMap } from "lit-html/directives/style-map.js";
import { html, nothing, define, options, type Option, type Row } from "../../utils/CvElement";
import css from "./Fields.css?inline";
export class Select extends PopupElement {
  protected styles = this.css(css);
  private created: Option[] = [];
  private cache = new Map<unknown, string>();
  private request = 0;
  private timer?: number;
  private fetching = false;
  private results?: Option[];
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
    if (this.localName === "cv-cascader" && this.props.lazy) return this.props.lazyLoad;
    return this.has("lazy") && this.localName === "cv-tree-select" ? this.load : undefined;
  }
  private lazy(node: Option) {
    if (!this.lazyLoad || Array.isArray(node.children)) return false;
    const leaf = this.localName === "cv-cascader" ? this.props.leaf ?? "leaf" : this.props.isLeaf ?? "isLeaf";
    return !(typeof leaf === "function" ? leaf(node) : (node as Row)[leaf]);
  }
  private loadRoot() {
    queueMicrotask(() => {
      const load = this.lazyLoad;
      if (!this.isConnected || !load || this.rootLoaded || this.options.length || this.data.length) return;
      this.requests.run(load, undefined, rows => {
        if (this.options.length || this.data.length) return;
        this.rootLoaded = true;
        if (this.localName === "cv-cascader") this.options = rows;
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
    if (this.localName === "cv-tree-select" && Array.isArray(this.cacheData)) collect(this.cacheData);
    return labels;
  }
  get props(): Row { return this.read("props", {}); }
  set props(value: Row) { this.write("props", value ?? {}); }
  private get multiple() { return this.has("multiple") || (this.localName === "cv-cascader" && !!this.props.multiple); }
  private get strict() { return this.has("check-strictly") || !!this.props.checkStrictly; }
  private get emitPath() { return this.localName === "cv-cascader" && this.props.emitPath !== false; }
  private pathLabel(path: string[]) {
    return this.has("show-last-level") || this.str("show-all-levels") === "false"
      ? path.at(-1)! : path.join(this.str("separator", " / "));
  }
  private label(node: Row) {
    const prop = this.props.label ?? (this.localName === "cv-autocomplete" ? this.str("value-key", "label") : "label");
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
    this.cursor = Math.min(Math.max(-1, index), this.filtered.length - 1);
    this.refresh();
    this.panel?.querySelectorAll(".item")[this.cursor]?.scrollIntoView?.({ block: "nearest" });
  }
  handleSelect(item: Row) { this.pick(this.convert([item])[0]); }
  handleKeyEnter(event?: KeyboardEvent) {
    event?.preventDefault();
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
    this.trail = [];
    this.currentKey = null;
    const value = this.valueOnClear;
    this.commit(this.multiple || this.treeMulti || this.emitPath ? [] : typeof value === "function" ? value() : value);
    this.emit("clear");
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
        if (this.localName !== "cv-tree-select") return;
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
    if (this.localName === "cv-cascader") {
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
  filterNodeMethod?: (query: string, node: Row) => boolean;
  filterOption?: false | ((query: string, option: Option) => boolean);
  checkIsWhole?: (pattern: string, prefix: string) => boolean;
  beforeFilter?: (query: string) => boolean | void | Promise<unknown>;
  get input() {
    return this.shadowRoot?.querySelector<HTMLInputElement | HTMLTextAreaElement>("input,textarea");
  }
  get inputRef() {
    return this.input;
  }
  get selectedLabel() {
    const cached = this.cachedNodes();
    const selected = (value: unknown) =>
      this.flat.find((o) => this.equal(o.value, value))?.label ??
      cached.get(this.identity(value)) ?? this.cache.get(this.identity(value)) ??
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
    if (this.localName === "cv-time-select") return this.str("editable") !== "false";
    return this.has("filterable") && !this.editable;
  }
  private convert(rows: any[]): Option[] {
    const map = this.props;
    return options(
      rows.map((row) => {
        if (row === null || typeof row !== "object") return row;
        const group = this.localName === "cv-select" || this.localName === "cv-select-v2";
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
  }
  private search(query: string, immediate = false) {
    clearTimeout(this.timer);
    const seq = ++this.request;
    const fetch = this.fetchSuggestions,
      remote = this.has("remote") ? this.remoteMethod : undefined;
    if (Array.isArray(fetch)) {
      this.results = this.convert(fetch);
      this.nodes = this.leaves = undefined;
      this.fetching = false;
      return;
    }
    if (!fetch && !remote) {
      if (this.localName !== "cv-cascader" && typeof this.filterMethod === "function") (this.filterMethod as ((query: string) => unknown) | undefined)?.(query);
      return;
    }
    this.fetching = true;
    this.refresh();
    const finish = (rows?: unknown[]) => {
      if (seq !== this.request || !this.isConnected) return;
      if (Array.isArray(rows)) {
        this.results = this.convert(rows);
        this.nodes = this.leaves = undefined;
      }
      this.fetching = false;
      this.cursor = this.has("highlight-first-item") || this.has("default-first-option") ? this.filtered.findIndex(o => !o.disabled) : -1;
      this.refresh();
    };
    const request = async () => {
        try {
          if (fetch) {
            const result = await fetch(query, finish);
            if (Array.isArray(result)) finish(result);
          } else {
            const result = await remote?.(query);
            finish(Array.isArray(result) ? result : undefined);
          }
        } catch (error) {
          if (seq === this.request) {
            finish([]);
            this.emit("search-error", error);
          }
        }
    };
    if (immediate) void request();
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
  private observer = new MutationObserver(() => {
    this.nodes = undefined;
    this.leaves = undefined;
    this.refresh();
  });
  private get source() {
    if (!this.nodes) {
      const items =
        this.localName === "cv-time-select" || this.querySelector("cv-option,option")
          ? this.items
          : this.convert(this.options.length ? this.options : this.data);
      this.nodes = this.results ?? items;
    }
    return this.nodes;
  }
  protected changed(key: string, value: string | null) {
    super.changed(key, value);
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
    }
  }
  private trigger = "";
  get mentionPrefix() { return this.trigger; }
  private mentionAt(text: string, caret: number) {
    const raw = this.read("prefix", "@");
    const triggers = Array.isArray(raw) ? raw : [raw];
    const before = text.slice(0, caret);
    const split = this.str("split", " ");
    for (let i = before.length - 1; i >= 0; i--) {
      const prefix = before[i];
      if (triggers.includes(prefix)) return { prefix, start: i, pattern: before.slice(i + 1) };
      if (prefix === split || /\s/.test(prefix)) break;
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
    const token = this.mentionAt(text, pos);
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
    return ["cv-mention", "cv-autocomplete"].includes(this.localName);
  }
  private get flat() {
    if (this.leaves) return this.leaves;
    const result: Option[] = [];
    const visit = (nodes: Option[], labels: string[], ids: any[]) =>
      nodes.forEach((o) => {
        const path = [...labels, o.label],
          values = [...ids, o.value];
        if (o.children?.length || this.lazy(o)) {
          if (this.localName === "cv-select" || this.localName === "cv-select-v2") {
            const group = { ...o, value: Symbol(o.label), disabled: true };
            this.groups.add(group);
            result.push(group);
            visit(o.disabled ? o.children!.map(child => ({ ...child, disabled: true })) : o.children!, [], []);
            return;
          }
          if (this.localName === "cv-tree-select" || (this.localName === "cv-cascader" && this.strict))
            result.push({ ...o, label: this.pathLabel(path), value: this.emitPath ? values : o.value });
          if (o.children) visit(o.children, path, values);
        } else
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
    clearTimeout(this.timer);
    this.request++;
    this.fetching = false;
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
    this.trail = [];
    if (this.localName === "cv-cascader") {
      this.restoreTrail(this.getCheckedNodes()[0]?.pathValues ?? []);
    }
    this.loadRoot();
    super.show();
    if (!this.editable)
      this.shadowRoot?.querySelector<HTMLInputElement>("input[placeholder]")?.focus();
    const scroller = this.panel?.querySelector<HTMLElement>(".virtual");
    if (scroller) {
      const index = this.filtered.findIndex(item => this.multiple && Array.isArray(this.value)
        ? this.value.some(value => this.equal(value, item.value)) : this.equal(this.value, item.value));
      if (index > 0) {
        this.start = Math.max(0, index - 2);
        scroller.scrollTop = this.offsets(this.filtered).top(this.start);
        this.refresh();
      }
    }
    const width = this.str("fit-input-width", this.localName === "cv-select-v2" ? "true" : "false");
    if (this.panel && width !== "false") {
      const px = Number(width);
      this.panel.style.width = px > 0 ? px + "px" : "var(--anchor-width)";
      this.panel.style.minWidth = "0";
    }
    const active = this.panel?.querySelector<HTMLElement>(".item.selected");
    if (active && this.panel) this.panel.scrollTop = active.offsetTop - this.panel.clientHeight / 2;
  }
  connectedCallback() {
    super.connectedCallback();
    this.loadRoot();
    this.observer.observe(this, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["label", "disabled", "value"],
    });
  }
  disconnectedCallback() {
    clearTimeout(this.hoverTimer);
    this.monitor?.disconnect();
    this.requests.clear();
    this.request++;
    clearTimeout(this.timer);
    this.fetching = false;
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
    if (!text || (!this.beforeFilter && !this.hasAttribute("debounce"))) return apply();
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
              ${node.label}${this.requests.pending(node.value) ? renderIcon("loading") : parent ? renderIcon("arrow-right") : ""}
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
      this.localName === "cv-tree-select" && (this.multiple || this.has("show-checkbox"))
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
      for (const id of this.value) if (cached.has(this.identity(id)) &&
        !this.flat.some(node => this.equal(node.value, id))) state.checked.add(id);
    }
    return state;
  }
  private tree(
    nodes: Option[],
    state: ReturnType<typeof treeSelection> | undefined,
    depth = 0,
    index = this.renderContent || this.props.class ? this.indexNodes() : undefined,
  ): ReturnType<typeof html> {
    const matches = (node: Option): boolean =>
      (typeof this.filterNodeMethod === "function" ? this.filterNodeMethod(this.query, node) : node.label.toLowerCase().includes(this.query.toLowerCase())) ||
      (!!node.children?.length && options(node.children).some(matches));
    return html`${nodes
      .filter((node) => !this.query || matches(node))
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
                aria-label=${open ? "收起" : "展开"}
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
            ${presentation.content ?? node.label}
          </button>
        </div>
        ${open && node.children ? this.tree(node.children, state, depth + 1, index) : nothing}`;
      })}`;
  }
  private pick(item: Option) {
    if (item.disabled || this.has("loading") || this.fetching || this.disabled || this.has("readonly")) return;
    if (this.localName === "cv-mention") return this.pickMention(item);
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
    this.cache.set(this.identity(key), item.label);
    const next = this.treeMulti
      ? [...this.treeState({ id: key, checked: !this.treeState().checked.has(key) }).checked]
        : this.localName === "cv-autocomplete"
          ? item.label
          : this.multiple
            ? exists
              ? arr.filter((x) => !this.equal(x, key))
              : [...arr, key]
            : key;
    if (this.str("reserve-keyword") === "false" && this.multiple) {
      this.query = "";
      this.cursor = -1;
    }
    this.currentKey = key;
    this.commit(next);
    if (this.localName === "cv-tree-select") {
      this.emit("node-click", item);
      this.emit("current-change", item);
      if (this.treeMulti) {
        this.emit("check-change", this.getCheckedKeys());
        this.emit("check", {data:item, checkedKeys:this.getCheckedKeys(), halfCheckedKeys:this.getHalfCheckedKeys(), checkedNodes:this.getCheckedNodes(), halfCheckedNodes:this.getHalfCheckedNodes()});
      }
    }
    if (exists && this.multiple) this.emit("remove-tag", key);
    this.emit("select", item);
    if (!this.multiple && !this.treeMulti) this.hide();
  }
  private get filtered() {
    const items = this.flat;
    if (this.localName === "cv-cascader" && typeof this.filterMethod === "function" && this.query)
      return items.filter(item => (this.filterMethod as (option: Option, query: string) => boolean)(item, this.query));
    if (this.localName === "cv-tree-select" && typeof this.filterNodeMethod === "function" && this.query)
      return items.filter(item => this.filterNodeMethod?.(this.query, item));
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
    const cascader = this.localName === "cv-cascader";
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
    if (!this.opened) this.focus();
    else next?.focus();
  }
  protected view() {
    const timeSelect = this.localName === "cv-time-select";
    const items = this.flat,
      v = this.value,
      treeState = this.treeMulti ? this.treeState() : undefined,
      multi = this.multiple || this.treeMulti,
      virtual = this.localName === "cv-select-v2";
    const selected = (x: Option) =>
      treeState
        ? treeState.checked.has(x.value)
        : multi
          ? Array.isArray(v) && v.some((y) => this.equal(y, x.value))
          : this.equal(x.value, v);
    const selections = items.filter(selected);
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
    if (this.localName === "cv-cascader" && this.multiple && !this.strict && this.str("show-checked-strategy") === "parent") {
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
    const tags = multi && !this.treeMulti && this.localName !== "cv-cascader" && Array.isArray(v)
      ? v.map(value => selections.find(option => this.equal(option.value, value)) ??
          { value, label: this.cache.get(this.identity(value)) ?? String(value), disabled: false }) : [];
    const visibleTags = this.has("collapse-tags") ? tags.slice(0, maxTags) : tags;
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
    const hierarchy =
      (!this.query || this.treeMulti) && ["cv-tree-select", "cv-cascader"].includes(this.localName);
    const key = (e: KeyboardEvent) => {
      if (e.isComposing || (e.target as HTMLElement).closest?.(".pill")) return;
      if ((e.key === "Enter" || e.key === " ") && !this.opened && !this.editable) {
        e.preventDefault();
        this.show();
        return;
      }
      if (this.localName === "cv-mention" && e.key === "Backspace") return this.deleteMention(e);
      if (e.key === "Backspace" && !this.query && tags.length) {
        const last = tags.slice().reverse().find(item => !item.disabled);
        if (last) { e.preventDefault(); this.pick(last); }
        return;
      }
      if (e.key === "Escape") {
        this.hide();
        if (!this.editable) this.focus();
        return;
      }
      if (hierarchy && this.opened) return this.navigateHierarchy(e);
      if (e.key === "Enter" && this.opened) {
        e.preventDefault();
        const opt =
          this.cursor < 0 || (this.cursor === 0 && filtered[0] && blocked(filtered[0]))
            ? filtered.find((item) => !blocked(item))
            : filtered[this.cursor];
        if (opt && !blocked(opt)) this.pick(opt);
        else if (!opt && this.has("select-when-unmatched")) {
          this.emit("select", { value: this.query, label: this.query });
          this.hide();
        }
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!this.opened) this.show();
        const step = e.key === "ArrowDown" ? 1 : -1;
        const len = filtered.length;
        let i = this.cursor < 0 && step < 0 ? len : this.cursor;
        for (let n = 0; n < len; n++) {
          i += step;
          if ((i < 0 || i >= len) && this.str("loop-navigation") === "false") break;
          i = (i + len) % len;
          if (!blocked(filtered[i])) {
            this.cursor = i;
            break;
          }
        }
        const scroller = this.shadowRoot?.querySelector(".virtual");
        if (scroller && this.cursor >= 0) {
          const { top, index } = this.offsets(filtered);
          if (top(this.cursor) < scroller.scrollTop) scroller.scrollTop = top(this.cursor);
          if (top(this.cursor + 1) > scroller.scrollTop + this.viewport)
            scroller.scrollTop = top(this.cursor + 1) - this.viewport;
          this.start = Math.max(0, index(scroller.scrollTop) - 2);
        }
        this.refresh();
        this.shadowRoot?.querySelector(".focus")?.scrollIntoView?.({ block: "nearest" });
      }
    };
    const update = (e: Event) => {
      e.stopPropagation();
      const input = e.target as HTMLInputElement;
      const text = input.value;
      const mention = this.localName === "cv-mention";
      const token = mention ? this.mentionAt(text, input.selectionStart ?? text.length) : null;
      if (this.editable) this.commit(text, false);
      if (mention && !token) {
        this.hide();
        return;
      }
      if (this.localName === "cv-cascader") return this.cascadeQuery(text);
      this.query = token?.pattern ?? text;
      this.search(this.query);
      if (token) { this.trigger = token.prefix; this.emit("search", this.query); }
      this.cursor = this.has("default-first-option") || this.has("highlight-first-item")
        ? this.filtered.findIndex(item => !item.disabled) : -1;
      this.start = 0;
      if (!this.opened) this.show();
      this.refresh();
      const scroller = this.shadowRoot?.querySelector(".virtual");
      if (scroller) scroller.scrollTop = 0;
    };
    const multiline = this.localName === "cv-mention" && this.str("type") === "textarea";
    const inputTag = multiline ? literal`textarea` : literal`input`;
    const hint = this.str(
      "placeholder",
      this.editable ? "请输入" : this.localName === "cv-time-select" ? "选择时间" : "请选择",
    );
    const row = (o: Option, i: number) =>
      html`<button
        data-index=${i}
        style=${virtual ? this.dynamicRows ? "height:auto;white-space:normal;overflow-wrap:anywhere" : "height:"+this.itemHeight+"px;min-height:0;overflow:hidden" : nothing}
        role="option"
        aria-selected=${selected(o)}
        class="item ${this.groups.has(o) ? "group" : ""} ${selected(o) ? "selected" : ""} ${i === this.cursor ? "focus" : ""}"
        ?disabled=${blocked(o)}
        @mousedown=${(e: Event) => e.preventDefault()}
        @click=${() => this.pick(o)}
      >
        ${this.scopedSlot(this.localName === "cv-mention" ? "label" : "suggestion-item",
          { ...o, item: o, index: i }, o.label)}${selected(o) ? renderIcon("check") : ""}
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
            aria-label=${this.str("aria-label", hint)}
            name=${this.str("name") || nothing} tabindex=${this.str("tabindex") || nothing}
            ?readonly=${this.has("readonly")}
            .value=${live(String(v ?? ""))}
            ?disabled=${this.disabled}
            @input=${update}
            @change=${(e: Event) => {
              e.stopPropagation();
              this.emit("change");
            }}
            @focus=${() => {
              if (
                this.localName === "cv-autocomplete" &&
                this.str("trigger-on-focus") !== "false"
              ) {
                this.show();
                this.search(String(v ?? ""));
              }
            }}
          ></${inputTag}>
          ${this.has("clearable") && v && !this.disabled && !this.has("readonly") ? html`
            <button aria-label="清空" @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => { this.clearCheckedNodes(); this.hide(); }}>
              ${renderIcon(this.str("clear-icon", "close"))}
            </button>` : nothing}
            <slot name="suffix"></slot><slot name="append"></slot>
          </div>`
          : html`<div class="row" style="flex-wrap:nowrap">
            ${tags.length ? html`<div class="field tags" role="combobox"
              tabindex=${this.disabled ? "-1" : this.str("tabindex","0")}
              aria-disabled=${this.disabled} aria-expanded=${this.opened}
              aria-label=${this.str("aria-label",hint)}
              @click=${() => this.opened ? this.hide() : this.show()}>
              <slot name="prefix"></slot>
              <span class="fill" title=${this.has("collapse-tags-tooltip") ? tags.map(o => o.label).join("、") : nothing}>
                <slot name="tag">${visibleTags.map(item => html`<span class="pill" data-type=${this.str("tag-type", "info")} data-effect=${this.str("tag-effect", "light")}>${item.label}
                  ${item.disabled || this.disabled ? nothing : html`<button type="button"
                    aria-label=${"移除" + item.label}
                    @mousedown=${(e: Event) => e.preventDefault()}
                    @click=${(e: Event) => {e.stopPropagation(); this.pick(item);}}>${renderIcon("close")}</button>`}
                </span>`)}
                ${tags.length > visibleTags.length ? html`<span class="pill">+${tags.length - visibleTags.length}</span>` : nothing}</slot>
              </span>
              ${renderIcon(this.str("suffix-icon","arrow-down"))}
            </div>` : html`<button
              class="field"
              role="combobox"
              aria-label=${this.str("aria-label") || nothing} name=${this.str("name") || nothing} tabindex=${this.str("tabindex") || nothing}
              @focus=${() => {
                if (this.has("automatic-dropdown")) this.show();
              }}
              aria-expanded=${this.opened}
              ?disabled=${this.disabled}
              @click=${() => (this.opened ? this.hide() : this.show())}
            >
              <slot name="prefix">${timeSelect ? renderIcon(this.str("prefix-icon", "clock")) : nothing}</slot><span title=${this.has("collapse-tags-tooltip") ? selectedLabels.join("、") : nothing} class="fill ${labels ? "" : "muted"}">${this.localName === "cv-cascader" && this.multiple && labels
                ? html`<slot name="tag">${this.scopedSlot("tag", { labels: selectedLabels, value: v }, labels)}</slot>`
                : html`<slot name="label">${labels ? this.scopedSlot("label", { label: labels, value: v }, labels) : hint}</slot>`}</span>${this.has("remote") && !this.has("remote-show-suffix") ? nothing : renderIcon(
                this.str("suffix-icon", "arrow-down"),
              )}
            </button>`}
            ${
              (timeSelect ? this.str("clearable") !== "false" : this.has("clearable")) && labels
                ? html`<button
                  aria-label="清空"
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
              style=${typeof this.popperStyle === "string" ? this.popperStyle : styleMap(this.popperStyle)}><slot name="header"></slot>
            ${
              this.searchable
                ? html`<input autocomplete=${this.str("autocomplete","off")} placeholder="搜索" .value=${this.query} @input=${update} />`
                : null
            }
            ${
              busy
                ? this.has("hide-loading")
                  ? nothing
                  : html`<div class="empty muted"><slot name="loading">${this.str("loading-text", "加载中…")}</slot></div>`
                : filtered.length === 0 && !(hierarchy && this.source.length && !this.query)
                  ? html`<div class="empty muted"><slot name="empty">${this.query ? this.str("no-match-text", "暂无匹配项") : this.str("no-data-text", "暂无数据")}</slot></div>`
                  : hierarchy
                    ? this.localName === "cv-cascader"
                      ? this.cascade()
                      : html`<div role="tree" aria-multiselectable=${this.treeMulti}>${this.tree(this.source, treeState)}</div>`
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
    "cv-select": Select;
    "cv-select-v2": Select;
    "cv-autocomplete": Select;
    "cv-mention": Select;
    "cv-cascader": Select;
    "cv-tree-select": Select;
  }
}
