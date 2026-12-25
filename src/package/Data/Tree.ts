import { treeSelection } from "../../utils/treeSelection";
import { renderIcon } from "../../icons/lit";
import { CvElement, html, define, type Row } from "../../utils/CvElement";
class Tree extends CvElement {
  protected styles = this.css(
    `:host{display:block;min-width:210px}.list{overflow:auto}.node{border-radius:var(--radius);transition:background-color var(--cv-ease);display:flex;gap:7px;align-items:center;white-space:nowrap}.node:hover{background:var(--cv-fill-color-light)}.node.active{background:var(--soft);color:var(--accent)}.node button:last-child{text-align:left;flex:1}.arrow{width:18px;color:var(--muted)}.node.active button:last-child{font-weight:600}`,
  );
  private expanded = new Set<any>();
  private folded = new Set<any>();
  private selected: unknown[] = [];
  private checks = { checked: new Set<unknown>(), half: new Set<unknown>() };
  private query = "";
  private start = 0;
  filter(term: string) {
    this.query = term;
    this.start = 0;
    this.refresh();
  }
  getCheckedKeys() {
    return [...this.checks.checked];
  }
  getHalfCheckedKeys() {
    return [...this.checks.half];
  }
  private sync(change?: { id: unknown; checked: boolean }) {
    this.checks = treeSelection(
      this.data,
      (node) => this.key(node),
      this.selected,
      this.has("check-strictly"),
      change,
    );
  }
  setCheckedKeys(keys: any[]) {
    this.selected = Array.isArray(keys) ? [...keys] : [];
    this.sync();
    this.refresh();
  }
  private key(node: Row) {
    return node[this.str("node-key", "id")] ?? node.value ?? node.label;
  }
  private toggle(node: Row, open: boolean) {
    const id = this.key(node);
    if (open) {
      this.folded.add(id);
      this.expanded.delete(id);
    } else {
      this.expanded.add(id);
      this.folded.delete(id);
    }
    this.emit(open ? "node-collapse" : "node-expand", node);
    this.refresh();
  }
  protected changed(name: string) {
    if (["data", "node-key", "check-strictly"].includes(name)) this.sync();
    if (name === "filter-text") this.filter(this.str(name));
    if (name === "default-checked-keys") this.setCheckedKeys(this.read(name, []));
  }
  protected view() {
    const flat: { node: Row; depth: number; open: boolean }[] = [];
    const visible = (node: Row): boolean =>
      !this.query || String(node.label).includes(this.query) || node.children?.some(visible);
    const visit = (nodes: Row[], depth: number) =>
      nodes.filter(visible).forEach((node) => {
        const id = this.key(node);
        const open =
          !!this.query ||
          this.expanded.has(id) ||
          (!this.folded.has(id) &&
            (this.has("default-expand-all") ||
              this.read("default-expanded-keys", []).includes(id)));
        flat.push({ node, depth, open });
        if (open && node.children) visit(node.children, depth + 1);
      });
    visit(this.data, 0);
    const virtual = this.localName === "cv-tree-v2",
      h = 32,
      height = this.num("height", 240),
      start = virtual ? Math.min(Math.max(0, flat.length - Math.ceil(height / h)), this.start) : 0;
    return html`<div
      class="list"
      role="tree"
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
          .map(({ node, depth, open }) => {
            const id = this.key(node);
            return html`<div
              role="treeitem"
              aria-level=${depth + 1}
              class="node ${this.value === id ? "active" : ""}"
              style="height:${h}px;padding-left:${depth * 19}px"
            >
              <button
                class="arrow"
                aria-label=${open ? "收起" : "展开"}
                ?disabled=${!node.children?.length}
                @click=${() => this.toggle(node, open)}
              >
                ${node.children?.length ? renderIcon(open ? "arrow-down" : "arrow-right") : ""}
              </button>
              ${
                this.has("show-checkbox")
                  ? html`<input
                    type="checkbox"
                    aria-label=${node.label}
                    ?disabled=${node.disabled || this.disabled}
                    .checked=${this.checks.checked.has(id)}
                    .indeterminate=${this.checks.half.has(id)}
                    @input=${(e: Event) => e.stopPropagation()}
                    @change=${(e: Event) => {
                      e.stopPropagation();
                      this.sync({ id, checked: (e.target as HTMLInputElement).checked });
                      this.selected = this.getCheckedKeys();
                      this.refresh();
                      this.emit("check-change", this.getCheckedKeys());
                    }}
                  />`
                  : null
              }
              <button
                ?disabled=${node.disabled || this.disabled}
                @click=${() => {
                  this.commit(id);
                  this.emit("node-click", node);
                  if (node.children?.length && this.str("expand-on-click-node") !== "false")
                    this.toggle(node, open);
                }}
              >
                ${node.label}
              </button>
            </div>`;
          })}
      </div>
      ${flat.length ? null : "暂无数据"}
    </div>`;
  }
}
for (const name of ["tree", "tree-v2"])
  define(
    name,
    class extends Tree {},
    "filter-text show-checkbox default-expand-all default-expanded-keys default-checked-keys node-key check-strictly expand-on-click-node",
  );

declare global {
  interface HTMLElementTagNameMap {
    "cv-tree": Tree;
    "cv-tree-v2": Tree;
  }
}
