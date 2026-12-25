import { PopupElement } from "../../utils/PopupElement";
import { treeSelection } from "../../utils/treeSelection";
import { renderIcon } from "../../icons/lit";
import { html, nothing, define, options, type Option } from "../../utils/CvElement";
import css from "./Fields.css?inline";
export class Select extends PopupElement {
  protected styles = this.css(css);
  private created: Option[] = [];
  private cache = new Map<unknown, string>();
  private request = 0;
  private timer?: number;
  private fetching = false;
  private suggestions?: Option[];
  fetchSuggestions?: (
    query: string,
    done: (rows: unknown[]) => void,
  ) => void | unknown[] | Promise<unknown[] | void>;
  remoteMethod?: (query: string) => unknown;
  filterMethod?: (query: string) => unknown;
  filterOption?: (query: string, option: Option) => boolean;
  get input() {
    return this.shadowRoot?.querySelector("input");
  }
  get inputRef() {
    return this.input;
  }
  get selectedLabel() {
    const selected = (value: unknown) =>
      this.flat.find((o) => this.equal(o.value, value))?.label ??
      this.cache.get(this.identity(value)) ??
      "";
    return this.has("multiple") || this.treeMulti
      ? Array.isArray(this.value)
        ? this.value.map(selected)
        : []
      : selected(this.value);
  }
  focus(opts?: FocusOptions) {
    this.shadowRoot?.querySelector<HTMLElement>("input,button.field")?.focus(opts);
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
  getCheckedKeys() {
    return [...this.treeState().checked];
  }
  setCheckedKeys(values: any[]) {
    this.value = values;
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
    return this.has("filterable") && !this.editable;
  }
  private convert(rows: any[]): Option[] {
    const map = this.read("props", {});
    const label =
      map.label ??
      (this.localName === "cv-autocomplete" ? this.str("value-key", "label") : "label");
    return options(
      rows.map((row) => {
        if (row === null || typeof row !== "object") return row;
        const children = row[map.children ?? "children"];
        return {
          ...row,
          label: row[label] ?? row.label,
          value: row[map.value ?? "value"] ?? row.value,
          disabled: row[map.disabled ?? "disabled"],
          children: Array.isArray(children) ? this.convert(children) : undefined,
        };
      }),
    );
  }
  private search(query: string) {
    clearTimeout(this.timer);
    const seq = ++this.request;
    const fetch = this.fetchSuggestions,
      remote = this.has("remote") ? this.remoteMethod : undefined;
    if (!fetch && !remote) {
      this.filterMethod?.(query);
      return;
    }
    this.fetching = true;
    this.refresh();
    const finish = (rows?: unknown[]) => {
      if (seq !== this.request || !this.isConnected) return;
      if (Array.isArray(rows)) {
        this.suggestions = this.convert(rows);
        this.nodes = this.leaves = undefined;
      }
      this.fetching = false;
      this.refresh();
    };
    this.timer = window.setTimeout(
      async () => {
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
      },
      this.num("debounce", 300),
    );
  }
  private panelScroll = (event: Event) => {
    const el = event.currentTarget as HTMLElement;
    this.emit("popup-scroll", { scrollTop: el.scrollTop, scrollLeft: el.scrollLeft });
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 1) this.emit("end-reached", "bottom");
  };
  private query = "";
  private cursor = -1;
  private start = 0;
  private trail: Option[] = [];
  private expanded = new Set<any>();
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
      this.nodes = this.suggestions ?? items;
    }
    return this.nodes;
  }
  protected changed(key: string, value: string | null) {
    super.changed(key, value);
    if (
      [
        "props",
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
      ].includes(key)
    ) {
      this.nodes = undefined;
      this.leaves = undefined;
      this.suggestions = undefined;
      this.trail = [];
    }
  }
  private mentionIndex(text: string) {
    const trigger = this.str("prefix", "@") || "@";
    const index = text.lastIndexOf(trigger);
    return index >= 0 && !/\s/.test(text.slice(index)) ? index + trigger.length : -1;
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
        if (o.children?.length) {
          if (this.localName === "cv-tree-select") result.push({ ...o, label: path.join(" / ") });
          visit(options(o.children), path, values);
        } else
          result.push({
            ...o,
            label: path.join(" / "),
            value: this.localName === "cv-cascader" ? values : o.value,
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
    if (this.suggestions) {
      this.suggestions = undefined;
      this.nodes = this.leaves = undefined;
    }
    this.query = "";
    this.cursor = -1;
    this.start = 0;
    super.hide();
  }
  protected show() {
    if (this.opened) return;
    this.trail = [];
    super.show();
    if (!this.editable)
      this.shadowRoot?.querySelector<HTMLInputElement>("input[placeholder]")?.focus();
    const active = this.panel?.querySelector<HTMLElement>(".item.selected");
    if (active && this.panel) this.panel.scrollTop = active.offsetTop - this.panel.clientHeight / 2;
  }
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["label", "disabled", "value"],
    });
  }
  disconnectedCallback() {
    this.request++;
    clearTimeout(this.timer);
    this.fetching = false;
    this.observer.disconnect();
    super.disconnectedCallback();
  }
  private cascade() {
    const columns = [this.source, ...this.trail.map((node) => options(node.children ?? []))];
    return html`<div class="cascade">
      ${columns.map(
        (column, depth) =>
          html`<div>
            ${column.map((node) => {
              const parent = !!node.children?.length;
              const chain = [...this.trail.slice(0, depth), node];
              const path = chain.map((item) => item.value);
              return html`<button
                class="item ${
                  this.trail[depth]?.value === node.value || String(path) === String(this.value)
                    ? "selected"
                    : ""
                }"
                ?disabled=${node.disabled}
                @mousedown=${(e: Event) => e.preventDefault()}
                @click=${() => {
                  if (parent) {
                    this.trail = chain;
                    this.refresh();
                    this.emit("expand-change", path);
                  } else
                    this.pick({
                      ...node,
                      value: path,
                      label: chain.map((x) => x.label).join(" / "),
                    });
                }}
              >
                ${node.label}${parent ? renderIcon("arrow-right") : ""}
              </button>`;
            })}
          </div>`,
      )}
    </div>`;
  }
  private get treeMulti() {
    return (
      this.localName === "cv-tree-select" && (this.has("multiple") || this.has("show-checkbox"))
    );
  }
  private treeState(change?: { id: unknown; checked: boolean }) {
    return treeSelection(
      this.source,
      (node) => node.value ?? node.id ?? node.label ?? node.name,
      Array.isArray(this.value) ? this.value : [],
      this.has("check-strictly"),
      change,
    );
  }
  private tree(
    nodes: Option[],
    state: ReturnType<typeof treeSelection> | undefined,
    depth = 0,
  ): ReturnType<typeof html> {
    const matches = (node: Option): boolean =>
      node.label.toLowerCase().includes(this.query.toLowerCase()) ||
      (!!node.children?.length && options(node.children).some(matches));
    return html`${nodes
      .filter((node) => !this.query || matches(node))
      .map((node) => {
        const open = !!this.query || this.expanded.has(node.value);
        const checked = state?.checked.has(node.value);
        const partial = state?.half.has(node.value);
        return html`<div class="tree-item" style="padding-left:${depth * 14}px">
          ${
            node.children?.length
              ? html`<button
                aria-label=${open ? "收起" : "展开"}
                aria-expanded=${open}
                @mousedown=${(e: Event) => e.preventDefault()}
                @click=${() => {
                  if (open) this.expanded.delete(node.value);
                  else this.expanded.add(node.value);
                  this.refresh();
                }}
              >
                ${renderIcon(open ? "arrow-down" : "arrow-right")}
              </button>`
              : html`<span>·</span>`
          }
          ${
            state
              ? html`<input type="checkbox" aria-label=${node.label}
             .checked=${!!checked} .indeterminate=${!!partial} ?disabled=${node.disabled || this.disabled}
             @input=${(e: Event) => e.stopPropagation()}
             @change=${(e: Event) => {
               e.stopPropagation();
               this.pick(node);
             }} />`
              : nothing
          }
          <button
            class="item ${checked || this.value === node.value ? "selected" : ""}"
            @mousedown=${(e: Event) => e.preventDefault()}
            ?disabled=${node.disabled}
            @click=${() => this.pick(node)}
          >
            ${node.label}
          </button>
        </div>
        ${open && node.children ? this.tree(options(node.children), state, depth + 1) : nothing}`;
      })}`;
  }
  private pick(item: Option) {
    if (item.disabled || this.has("loading") || this.fetching) return;
    const v = this.value,
      arr = Array.isArray(v) ? v : [];
    const key = item.value;
    const exists = arr.some((x) => this.equal(x, key));
    if (
      !exists &&
      this.has("multiple") &&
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
      : this.localName === "cv-mention"
        ? String(v).slice(0, this.mentionIndex(String(v))) + item.label + this.str("split", " ")
        : this.localName === "cv-autocomplete"
          ? item.label
          : this.has("multiple")
            ? exists
              ? arr.filter((x) => !this.equal(x, key))
              : [...arr, key]
            : key;
    if (this.str("reserve-keyword") === "false" && this.has("multiple")) {
      this.query = "";
      this.cursor = -1;
    }
    this.commit(next);
    if (exists && this.has("multiple")) this.emit("remove-tag", key);
    this.emit("select", item);
    if (!this.has("multiple") && !this.treeMulti) this.hide();
  }
  protected view() {
    const items = this.flat,
      v = this.value,
      treeState = this.treeMulti ? this.treeState() : undefined,
      multi = this.has("multiple") || this.treeMulti,
      virtual = this.localName === "cv-select-v2";
    const selected = (x: Option) =>
      treeState
        ? treeState.checked.has(x.value)
        : multi
          ? Array.isArray(v) && v.some((y) => this.equal(y, x.value))
          : this.equal(x.value, v);
    const selectedLabels = items
      .filter(selected)
      .map((o) => (this.has("show-last-level") ? o.label.split(" / ").at(-1) : o.label));
    if (!this.treeMulti && !selectedLabels.length && v !== "" && v != null) {
      const cached = this.selectedLabel;
      if (Array.isArray(cached)) selectedLabels.push(...cached.filter(Boolean));
      else if (cached) selectedLabels.push(cached);
    }
    const maxTags = Math.max(1, this.num("max-collapse-tags", 1));
    const labels =
      this.has("collapse-tags") && selectedLabels.length > maxTags
        ? selectedLabels.slice(0, maxTags).join("、") + " +" + (selectedLabels.length - maxTags)
        : selectedLabels.join("、");
    const busy = this.has("loading") || this.fetching;
    let filtered =
      this.query && !this.has("remote") && !this.fetchSuggestions && !this.filterMethod
        ? items.filter((x) =>
            this.filterOption
              ? this.filterOption(this.query, x)
              : x.label.toLowerCase().includes(this.query.toLowerCase()),
          )
        : items;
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
      if (e.isComposing) return;
      if (e.key === "Escape") {
        this.hide();
        return;
      }
      if (hierarchy && this.opened) return;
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
        if (scroller) scroller.scrollTop = this.cursor * 32;
        this.refresh();
        this.shadowRoot?.querySelector(".focus")?.scrollIntoView({ block: "nearest" });
      }
    };
    const update = (e: Event) => {
      e.stopPropagation();
      const text = (e.target as HTMLInputElement).value;
      if (this.editable) this.commit(text, false);
      const mention = this.mentionIndex(text);
      if (this.localName === "cv-mention" && mention < 0) {
        this.hide();
        return;
      }
      this.query = this.localName === "cv-mention" ? text.slice(mention) : text;
      this.search(this.query);
      if (this.localName === "cv-mention") this.emit("search", this.query);
      this.cursor = this.has("default-first-option") || this.has("highlight-first-item") ? 0 : -1;
      this.start = 0;
      if (!this.opened) this.show();
      this.refresh();
      const scroller = this.shadowRoot?.querySelector(".virtual");
      if (scroller) scroller.scrollTop = 0;
    };
    const hint = this.str(
      "placeholder",
      this.editable ? "请输入" : this.localName === "cv-time-select" ? "选择时间" : "请选择",
    );
    const row = (o: Option, i: number) =>
      html`<button
        role="option"
        aria-selected=${selected(o)}
        class="item ${selected(o) ? "selected" : ""} ${i === this.cursor ? "focus" : ""}"
        ?disabled=${blocked(o)}
        @mousedown=${(e: Event) => e.preventDefault()}
        @click=${() => this.pick(o)}
      >
        ${o.label}${selected(o) ? renderIcon("check") : ""}
      </button>`;
    return html`<div class="select ${this.size}" @keydown=${key}>
      ${
        this.editable
          ? html`<input
            placeholder=${hint}
            aria-label=${this.str("aria-label", hint)}
            name=${this.str("name") || nothing} tabindex=${this.str("tabindex") || nothing}
            ?readonly=${this.has("readonly")}
            .value=${String(v)}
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
          />`
          : html`<div class="row" style="flex-wrap:nowrap">
            <button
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
              <slot name="prefix"></slot><span title=${this.has("collapse-tags-tooltip") ? selectedLabels.join("、") : nothing} class="fill ${labels ? "" : "muted"}">${labels || hint}</span>${renderIcon(
                this.str("suffix-icon", "arrow-down"),
              )}
            </button>
            ${
              this.has("clearable") && labels
                ? html`<button
                  aria-label="清空"
                  ?disabled=${this.disabled}
                  @click=${() => {
                    this.commit(multi ? [] : this.read("value-on-clear", ""));
                    this.emit("clear");
                  }}
                >
                  ${renderIcon(this.str("clear-icon", "close"))}
                </button>`
                : null
            }
          </div>`
      }
      ${
        this.opened
          ? html`<div class="popup ${this.str("popper-class")}" part="panel" popover="manual" @scroll=${this.panelScroll}><slot name="header"></slot>
            ${
              this.searchable
                ? html`<input placeholder="搜索" .value=${this.query} @input=${update} />`
                : null
            }
            ${
              busy
                ? this.has("hide-loading")
                  ? nothing
                  : html`<div class="empty muted"><slot name="loading">${this.str("loading-text", "加载中…")}</slot></div>`
                : filtered.length === 0
                  ? html`<div class="empty muted"><slot name="empty">${this.query ? this.str("no-match-text", "暂无匹配项") : this.str("no-data-text", "暂无数据")}</slot></div>`
                  : hierarchy
                    ? this.localName === "cv-cascader"
                      ? this.cascade()
                      : this.tree(this.source, treeState)
                    : virtual
                      ? html`<div
                      class="virtual"
                      @scroll=${(e: Event) => {
                        this.panelScroll(e);
                        this.start = Math.max(
                          0,
                          Math.floor((e.target as HTMLElement).scrollTop / 32) - 2,
                        );
                        this.refresh();
                      }}
                    >
                      <div
                        style="height:${filtered.length * 32}px;padding-top:${this.start * 32}px"
                      >
                        ${filtered
                          .slice(this.start, this.start + 12)
                          .map((o, i) => row(o, i + this.start))}
                      </div>
                    </div>`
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
    "prefix filterable show-checkbox check-strictly clear-icon show-last-level collapse-tags max-collapse-tags collapse-tags-tooltip multiple-limit allow-create reserve-keyword remote default-first-option automatic-dropdown aria-label tabindex value-key props suffix-icon loading-text no-data-text no-match-text popper-class offset split",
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
