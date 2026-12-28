import { TreeRequests, treeNodes, nodePresentation, type TreeRenderer, type TreeLoader, type TreeTarget, type TreeNode } from "../../utils/treeNodes";
import { treeSelection } from "../../utils/treeSelection";
import { renderIcon } from "../../icons/lit";
import { CsdnElement, html, define, nothing, type Row } from "../../utils/CsdnElement";
type DropType = "before" | "after" | "inner";

class Tree extends CsdnElement {
  protected styles = this.css(
    `:host{display:block;min-width:210px}.list{overflow:auto}.node{border-radius:var(--radius);transition:background-color var(--csdn-ease);display:flex;gap:7px;align-items:center;white-space:nowrap}.node:hover{background:var(--csdn-fill-color-light)}.node.active{background:var(--soft);color:var(--accent)}.node button:last-child{text-align:left;flex:1}.arrow{width:18px;color:var(--muted)}.node.active button:last-child{font-weight:600}
    .node:focus-visible,.node[data-drop=inner]{outline:2px solid var(--accent);outline-offset:-2px}
    .node[data-drop=before]{box-shadow:inset 0 2px var(--accent)}
    .node[data-drop=after]{box-shadow:inset 0 -2px var(--accent)}
    .node[draggable=true]{cursor:grab}
    :host([scrollbar-always-on]:not([scrollbar-always-on="false"])) .list{overflow-y:scroll}`,
  );
  private expanded = new Set<any>();
  private folded = new Set<any>();
  private selected: unknown[] = [];
  private checks = { checked: new Set<unknown>(), half: new Set<unknown>() };
  private query = "";
  private start = 0;
  private requests = new TreeRequests();
  private rootLoaded = false;
  private loader?: TreeLoader;
  get load() { return this.loader; }
  set load(value: TreeLoader | undefined) {
    if (this.loader === value) return;
    this.loader = value;
    this.requests.clear();
    this.rootLoaded = false;
    this.loadRoot();
    this.refresh();
  }
  connectedCallback() {
    super.connectedCallback();
    this.loadRoot();
  }
  disconnectedCallback() {
    this.requests.clear();
    this.dragging = undefined;
    super.disconnectedCallback();
  }
  private lazy(node: Row) {
    if (!this.has("lazy") || !this.load || Array.isArray(node[this.childKey])) return false;
    const prop = this.props.isLeaf ?? "isLeaf";
    return !(typeof prop === "function" ? prop(node) : node[prop]);
  }
  private loadRoot() {
    queueMicrotask(() => {
      if (!this.isConnected || !this.has("lazy") || !this.load || this.data.length || this.rootLoaded) return;
      this.requests.run(this.load, undefined, rows => {
        if (this.data.length) return;
        this.rootLoaded = true;
        this.data = rows;
      }, reason => { this.emit("load-error", { reason }); this.refresh(); });
      this.refresh();
    });
  }
  private loadBranch(data: Row) {
    if (!this.load || !this.lazy(data)) return;
    const node = this.getNode(data);
    if (!node) return;
    this.requests.run(this.load, node, children => {
      if (this.getNode(node.key)?.data === data) this.updateKeyChildren(node.key, children);
      this.refresh();
    }, reason => {
      this.expanded.delete(node.key);
      this.folded.add(node.key);
      this.emit("load-error", { data, reason });
      this.refresh();
    });
  }
  private ancestors = new Set<unknown>();
  get props(): Row { return this.read("props", {}); }
  set props(value: Row) { this.write("props", value ?? {}); }
  get filterNodeMethod(): ((query: string, row: Row, node: TreeNode) => boolean) | undefined {
    return this.read("filter-node-method", undefined);
  }
  set filterNodeMethod(fn: ((query: string, row: Row, node: TreeNode) => boolean) | undefined) {
    this.write("filter-node-method", typeof fn === "function" ? fn : undefined);
  }
  get filterMethod() { return this.filterNodeMethod; }
  set filterMethod(fn) { this.filterNodeMethod = fn; }
  get renderContent(): TreeRenderer | undefined { return this.read("render-content", undefined); }
  set renderContent(value: TreeRenderer | undefined) {
    this.write("render-content", typeof value === "function" ? value : undefined);
  }
  private get childKey() { return this.props.children ?? "children"; }
  private label(node: Row) {
    const prop = this.props.label;
    return String(typeof prop === "function" ? prop(node) : node[prop ?? "label"] ?? node.name ?? this.key(node));
  }
  private isDisabled(node: Row) {
    const prop = this.props.disabled;
    return !!(typeof prop === "function" ? prop(node) : node[prop ?? "disabled"]);
  }
  filter(term: string) {
    this.query = term;
    this.start = 0;
    const list = this.shadowRoot?.querySelector(".list");
    if (list) list.scrollTop = 0;
    this.refresh();
  }
  getNode(target: TreeTarget) {
    const node = this.indexNodes().find(target);
    if (node && this.lazy(node.data)) node.isLeaf = false;
    return node;
  }
  getHalfCheckedNodes() {
    return [...this.indexNodes().nodes.values()].filter(n => n.indeterminate).map(n => n.data);
  }
  setCheckedNodes(nodes: Row[], leafOnly = false) {
    this.setCheckedKeys(nodes.map(node => this.key(node)), leafOnly);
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
  private isExpanded(node: Row) {
    const id = this.key(node);
    return (!!node[this.childKey]?.length || this.lazy(node)) && (!!this.query || this.expanded.has(id) || (!this.folded.has(id) &&
      (this.has("default-expand-all") || this.ancestors.has(id) || this.read("default-expanded-keys", []).includes(id))));
  }
  private indexNodes() {
    return treeNodes(this.data, row => this.key(row), this.childKey, this.checks,
      row => this.isExpanded(row), rows => {
        this.selected = this.getCheckedKeys(!this.has("check-strictly"));
        this.data = rows;
        this.selected = this.getCheckedKeys();
        if (this.value != null && !this.getNode(this.value)) this.setCurrentKey(null);
      }, row => this.label(row), row => this.isDisabled(row));
  }
  getCheckedNodes(leafOnly = false, includeHalfChecked = false) {
    return [...this.indexNodes().nodes.values()].filter(n =>
      (!leafOnly || n.isLeaf) && (n.checked || (includeHalfChecked && n.indeterminate))).map(n => n.data);
  }
  setChecked(target: TreeTarget, checked: boolean, deep = !this.has("check-strictly")) {
    const node = this.getNode(target);
    if (!node) return;
    this.selected = this.getCheckedKeys();
    this.sync({ id: node.key, checked, deep });
    this.selected = this.getCheckedKeys();
    this.refresh();
  }
  private current() {
    const index = this.indexNodes();
    return index.find(this.value) ?? (typeof this.value === "string" && this.value
      ? index.all.find(item => String(item.key) === this.value) : undefined);
  }
  getCurrentKey() { return this.current()?.key ?? null; }
  getCurrentNode() { return this.current()?.data ?? null; }
  setCurrentKey(key: string | number | null, autoExpandParent = true) {
    const node = key == null ? null : this.getNode(key);
    if (autoExpandParent && node) for (const id of node.pathValues.slice(0,-1)) {
      this.folded.delete(id);
      this.expanded.add(id);
    }
    this.value = node?.key ?? null;
    this.emit("current-change", node?.data ?? null);
  }
  setCurrentNode(node: Row | null, autoExpandParent = true) {
    this.setCurrentKey(node && this.key(node), autoExpandParent);
  }
  setExpandedKeys(keys: (string | number)[]) {
    const index = this.indexNodes();
    this.expanded.clear();
    for (const key of keys) for (const id of index.find(key)?.pathValues ?? []) this.expanded.add(id);
    this.folded = new Set([...index.nodes.keys()].filter(id => !this.expanded.has(id)));
    this.refresh();
  }
  expandNode(target: TreeTarget) {
    const node = this.getNode(target);
    if (node && !node.isLeaf && !node.expanded) this.toggle(node.data, false);
  }
  collapseNode(target: TreeTarget) {
    const node = this.getNode(target);
    if (node?.expanded) this.toggle(node.data, true);
  }
  setData(rows: Row[]) { this.data = rows; }
  private visibleKeys: unknown[] = [];
  scrollTo(options?: ScrollToOptions | number, y?: number) {
    const list = this.shadowRoot?.querySelector(".list");
    if (!list) return;
    const target = typeof options === "number" ? { left: y == null ? 0 : options, top: y ?? options } : options;
    if (list.scrollTo) list.scrollTo(target);
    else {
      list.scrollTop = Math.max(0, target?.top ?? list.scrollTop);
      list.scrollLeft = Math.max(0, target?.left ?? list.scrollLeft);
      list.dispatchEvent(new Event("scroll"));
    }
  }
  scrollToNode(key: string | number, strategy: "auto" | "center" | "start" | "end" | "smart" = "auto") {
    const i = this.visibleKeys.indexOf(key);
    const list = this.shadowRoot?.querySelector(".list");
    if (!list || i < 0) return;
    const h = this.num("item-size", 32);
    const top = i * h, diff = list.clientHeight - h;
    if ((strategy === "auto" || strategy === "smart") && top >= list.scrollTop && top <= list.scrollTop + diff) return;
    this.scrollTo(top - (strategy === "center" || strategy === "smart" ? diff/2 :
      strategy === "end" || (strategy === "auto" && top > list.scrollTop) ? diff : 0));
  }
  getCheckedKeys(leafOnly = false): unknown[] {
    if (leafOnly) return this.getCheckedNodes(true).map(row => this.key(row));
    return [...this.checks.checked];
  }
  getHalfCheckedKeys() {
    return [...this.checks.half];
  }
  private sync(change?: { id: unknown; checked: boolean; deep?: boolean }) {
    this.checks = treeSelection(
      this.data,
      (node) => this.key(node),
      this.selected,
      this.has("check-strictly"),
      change,
      node => node[this.childKey] ?? [],
      node => this.isDisabled(node),
    );
  }
  setCheckedKeys(keys: any[], leafOnly = false) {
    this.selected = Array.isArray(keys) ? [...keys] : [];
    this.sync();
    if (leafOnly) this.checks.checked = new Set(this.getCheckedKeys(true));
    this.refresh();
  }
  private key(node: Row) {
    return node[this.str("node-key", this.props.value ?? "id")] ?? node.value ?? node[this.props.label ?? "label"] ?? node.name;
  }
  private toggle(node: Row, open: boolean) {
    const id = this.key(node);
    if (open) {
      this.folded.add(id);
      this.expanded.delete(id);
    } else {
      if (this.has("accordion")) {
        const siblings = this.getNode(id)?.parent?.data[this.childKey] ?? this.data;
        for (const sibling of siblings) {
          if (this.key(sibling) === id) continue;
          this.expanded.delete(this.key(sibling));
          this.folded.add(this.key(sibling));
        }
      }
      this.expanded.add(id);
      this.folded.delete(id);
      this.loadBranch(node);
    }
    this.emit(open ? "node-collapse" : "node-expand", node);
    this.refresh();
  }
  protected changed(name: string) {
    if (name === "lazy") this.loadRoot();
    if (["data", "props", "node-key", "check-strictly"].includes(name)) this.sync();
    if (["data", "props", "node-key", "default-expanded-keys", "auto-expand-parent"].includes(name)) {
      this.ancestors.clear();
      const defaults = this.read("default-expanded-keys", []);
      if (defaults.length && this.str("auto-expand-parent") !== "false") {
        const index = this.indexNodes();
        for (const key of defaults) for (const parent of index.find(key)?.pathValues.slice(0, -1) ?? [])
          this.ancestors.add(parent);
      }
    }
    if (name === "current-node-key") this.value = this.read(name);
    if (name === "filter-text") this.filter(this.str(name));
    if (name === "default-checked-keys") this.setCheckedKeys(this.read(name, []));
  }
  private check(node: Row, checked: boolean) {
    this.selected = this.getCheckedKeys();
    this.sync({ id: this.key(node), checked });
    this.selected = this.getCheckedKeys();
    this.refresh();
    this.dispatchEvent(Object.assign(new CustomEvent("check-change", {
      detail: this.getCheckedKeys(), bubbles: true, composed: true,
    }), { data: node, checked, indeterminate: this.checks.half.has(this.key(node)) }));
    const nodes = this.indexNodes().all;
    this.emit("check", {
      data: node, checkedKeys: this.getCheckedKeys(), halfCheckedKeys: this.getHalfCheckedKeys(),
      checkedNodes: nodes.filter(n => n.checked).map(n => n.data),
      halfCheckedNodes: nodes.filter(n => n.indeterminate).map(n => n.data),
    });
  }
  allowDrag?: (node: TreeNode) => boolean;
  allowDrop?: (source: TreeNode, target: TreeNode, type: "prev" | "next" | "inner") => boolean;
  private dragging?: TreeNode;
  private dragStart(event: DragEvent, row: Row) {
    const node = this.getNode(row);
    if (!node || !this.has("draggable") || this.disabled || this.allowDrag?.(node) === false) {
      event.preventDefault();
      return;
    }
    this.dragging = node;
    event.dataTransfer?.setData("text/plain", String(node.key));
    this.emit("node-drag-start", { draggingNode: node, event });
  }
  private drag(event: DragEvent, row: Row) {
    const draggingNode = this.dragging;
    if (!draggingNode) return;
    const dropNode = this.getNode(row);
    const element = event.currentTarget as HTMLElement;
    const { top, height } = element.getBoundingClientRect();
    const point = height ? (event.clientY - top) / height : 0.5;
    const type: DropType = point < 0.25 ? "before" : point > 0.75 ? "after" : "inner";
    const detail = { draggingNode, dropNode, type, event };
    if (event.type === "dragleave" || event.type === "dragend") {
      element.removeAttribute("data-drop");
      this.emit(event.type === "dragleave" ? "node-drag-leave" : "node-drag-end", detail);
      if (event.type === "dragend") this.dragging = undefined;
      return;
    }
    const allowed = dropNode && !dropNode.pathValues.includes(draggingNode.key) &&
      this.allowDrop?.(draggingNode, dropNode, type === "before" ? "prev" : type === "after" ? "next" : type) !== false;
    if (!allowed) {
      element.removeAttribute("data-drop");
      return;
    }
    event.preventDefault();
    if (event.type === "drop") {
      element.removeAttribute("data-drop");
      this.dragging = undefined;
      if (type === "inner") {
        this.expanded.add(dropNode.key);
        this.folded.delete(dropNode.key);
      }
      this.indexNodes().move(draggingNode, dropNode, type);
      this.emit("node-drag-end", detail);
      this.emit("node-drop", detail);
    } else {
      element.dataset.drop = type;
      this.emit(event.type === "dragenter" ? "node-drag-enter" : "node-drag-over", detail);
    }
  }
  private focusedKey: unknown;
  private navigate(event: KeyboardEvent, row: Row, index: number, open: boolean) {
    if (this.disabled || event.altKey || event.metaKey || event.ctrlKey) return;
    const el = event.currentTarget as HTMLElement;
    if (event.target !== el && (event.key === "Enter" || event.key === " ")) return;
    const id = this.key(row);
    let next = index;
    switch (event.key) {
      case "Home": next = 0; break;
      case "End": next = this.visibleKeys.length - 1; break;
      case "ArrowDown": next++; break;
      case "ArrowUp": next--; break;
      case "ArrowRight":
        if (open && row[this.childKey]?.length) next++;
        else if (!open && (row[this.childKey]?.length || this.lazy(row))) this.toggle(row, false);
        break;
      case "ArrowLeft":
        if (open) this.toggle(row, true);
        else next = this.visibleKeys.indexOf(this.getNode(id)?.parent?.key);
        break;
      case " ":
        if (this.has("show-checkbox")) {
          if (!this.isDisabled(row)) this.check(row, !this.checks.checked.has(id));
          break;
        }
        el.querySelector<HTMLButtonElement>("button:last-child")?.click();
        break;
      case "Enter": el.querySelector<HTMLButtonElement>("button:last-child")?.click(); break;
      default: return;
    }
    event.preventDefault();
    if (next < 0 || next >= this.visibleKeys.length) return;
    this.focusedKey = this.visibleKeys[next];
    if (this.localName === "csdn-tree-v2") this.start = Math.max(0, next - 3);
    this.refresh();
    this.shadowRoot?.querySelector<HTMLElement>('.node[tabindex="0"]')?.focus();
  }
  protected view() {
    const flat: { node: Row; depth: number; open: boolean }[] = [];
    const match = this.filterNodeMethod;
    const renderer = this.renderContent;
    const nodeClass = this.props.class;
    const index = (this.query && match) || renderer || nodeClass || this.hasScope("default") ? this.indexNodes() : undefined;
    const hits = new Map<Row, boolean>();
    const visible = (node: Row): boolean => {
      if (!this.query) return true;
      if (hits.has(node)) return hits.get(node)!;
      const own = match && index ? match(this.query, node, index.find(node)!) :
        this.label(node).toLowerCase().includes(this.query.toLowerCase());
      const show = own || !!node[this.childKey]?.some(visible);
      hits.set(node, show);
      return show;
    };
    const visit = (nodes: Row[], depth: number) =>
      nodes.filter(visible).forEach((node) => {
        const open = this.isExpanded(node);
        flat.push({ node, depth, open });
        if (open && node[this.childKey]?.length) visit(node[this.childKey], depth + 1);
        else if (open && this.lazy(node) && !this.requests.pending(this.key(node)))
          queueMicrotask(() => { if (this.isConnected && this.getNode(node)?.data === node) this.loadBranch(node); });
      });
    visit(this.data, 0);
    this.visibleKeys = flat.map(({node}) => this.key(node));
    if (!this.visibleKeys.includes(this.focusedKey)) this.focusedKey = this.visibleKeys[0];
    const virtual = this.localName === "csdn-tree-v2",
      h = Math.max(1, this.num("item-size", 32)),
      height = this.num("height", 240),
      start = virtual ? Math.min(Math.max(0, flat.length - Math.ceil(height / h)), this.start) : 0;
    return html`<div
      class="list"
      role="tree" aria-multiselectable=${this.has("show-checkbox")}
      style="max-height:${virtual || this.hasAttribute("height") ? height + "px" : "none"}"
      @scroll=${(e: Event) => {
        if (virtual) {
          this.start = Math.max(0, Math.floor((e.target as HTMLElement).scrollTop / h) - 3);
          this.refresh();
        }
      }}
    >
      <div style="height:${flat.length * h}px;padding-top:${start * h}px">
        ${flat
          .slice(start, virtual ? start + Math.ceil(height / h) + 6 : undefined)
          .map(({ node, depth, open }, i) => {
            const id = this.key(node);
            const leaf = !node[this.childKey]?.length && !this.lazy(node);
            const disabled = this.isDisabled(node) || this.disabled;
            const label = this.label(node);
            const context = index?.find(node);
            if (context) context.isLeaf = leaf;
            const presentation = nodePresentation(this, context, nodeClass, renderer);
            const current = this.value === id || (this.value != null && String(this.value) === String(id));
            return html`<div
              role="treeitem"
              aria-level=${depth + 1}
              aria-label=${label}
              aria-expanded=${leaf ? nothing : open}
              aria-busy=${this.requests.pending(id)}
              aria-disabled=${disabled}
              tabindex=${this.focusedKey === id ? 0 : -1}
              draggable=${this.has("draggable") && !disabled ? "true" : "false"}
              @keydown=${(e: KeyboardEvent) => this.navigate(e, node, start + i, open)}
              @dragstart=${(e: DragEvent) => this.dragStart(e, node)}
              @dragenter=${(e: DragEvent) => this.drag(e, node)}
              @dragleave=${(e: DragEvent) => this.drag(e, node)}
              @dragover=${(e: DragEvent) => this.drag(e, node)}
              @dragend=${(e: DragEvent) => this.drag(e, node)}
              @drop=${(e: DragEvent) => this.drag(e, node)}
              aria-selected=${current}
              aria-checked=${this.has("show-checkbox") ? this.checks.half.has(id) ? "mixed" : this.checks.checked.has(id) : nothing}
              @contextmenu=${(event: MouseEvent) => this.emit("node-contextmenu", { event, data: node })}
              part=${current ? "node current" : "node"}
              class="node ${current && this.has("highlight-current") ? "active" : ""} ${presentation.classes}"
              style="height:${h}px;padding-left:${depth * this.num("indent", 19)}px"
            >
              <button
                class="arrow" tabindex="-1"
                aria-label=${open ? this.t("tree.collapse", "收起") : this.t("tree.expand", "展开")}
                ?disabled=${leaf || this.disabled}
                @click=${() => this.toggle(node, open)}
              >
                ${this.requests.pending(id) ? renderIcon("loading") : leaf ? "" : renderIcon(this.str("icon") || (open ? "arrow-down" : "arrow-right"))}
              </button>
              ${
                this.has("show-checkbox")
                  ? html`<input
                    type="checkbox" part="checkbox" tabindex="-1"
                    aria-label=${label}
                    ?disabled=${disabled}
                    .checked=${this.checks.checked.has(id)}
                    .indeterminate=${this.checks.half.has(id)}
                    @input=${(e: Event) => e.stopPropagation()}
                    @change=${(e: Event) => {
                      e.stopPropagation();
                      this.check(node, (e.target as HTMLInputElement).checked);
                    }}
                  />`
                  : null
              }
              <button tabindex="-1" part="label"
                ?disabled=${disabled}
                @click=${(event: MouseEvent) => {
                  const changed = this.value !== id;
                  this.commit(id);
                  if (changed) this.emit("current-change", node);
                  this.dispatchEvent(Object.assign(new CustomEvent("node-click", {
                    detail: node, bubbles: true, composed: true,
                  }), { sourceEvent: event }));
                  if (this.has("show-checkbox") && (this.has("check-on-click-node") ||
                      (leaf && this.str("check-on-click-leaf") !== "false")))
                    this.check(node, !this.checks.checked.has(id));
                  if (!leaf && this.str("expand-on-click-node") !== "false")
                    this.toggle(node, open);
                }}
              >
                ${this.scopedSlot("default", { node: context, data: node }, presentation.content ?? label)}
              </button>
            </div>`;
          })}
      </div>
      ${flat.length ? null : this.requests.pending() ? this.t("tree.loading", "加载中…") : html`<slot name="empty">${this.str("empty-text", this.t("tree.emptyText", "暂无数据"))}</slot>`}
    </div>`;
  }
}
for (const name of ["tree", "tree-v2"])
  define(
    name,
    class extends Tree {},
    "highlight-current scrollbar-always-on props lazy draggable accordion icon empty-text auto-expand-parent check-on-click-leaf check-on-click-node current-node-key item-size indent filter-text show-checkbox default-expand-all default-expanded-keys default-checked-keys node-key check-strictly expand-on-click-node",
  );

declare global {
  interface HTMLElementTagNameMap {
    "csdn-tree": Tree;
    "csdn-tree-v2": Tree;
  }
}
