import { renderIcon } from "../../icons/lit";
import { html as staticHtml, unsafeStatic } from "lit-html/static.js";
import { styleMap } from "lit-html/directives/style-map.js";
import { CvElement, html, define, clamp, type Option, nothing } from "../../utils/CvElement";
import css from "./Fields.css?inline";

class Choices extends CvElement {
  protected styles = this.css(css);
  get trueValue() { return this.read("true-value", this.read("true-label", true)); }
  set trueValue(value: unknown) { this.write("true-value", value); }
  get falseValue() { return this.read("false-value", this.read("false-label", false)); }
  set falseValue(value: unknown) { this.write("false-value", value); }
  get marks() { return this.read("marks", {}); }
  set marks(value: Record<string, string | { label: string }>) { this.write("marks", value ?? {}); }
  formatTooltip?: (value: number) => string;
  formatValueText?: (value: number) => string;
  private get mapped() {
    const map = this.read("props", {});
    return this.items.map(item => {
      const row: Record<string, any> = item;
      return { ...item, label: row[map.label] ?? item.label, value: row[map.value] ?? item.value,
        disabled: row[map.disabled] ?? item.disabled };
    });
  }
  private hover = 0;
  private tip = -1;
  private showTip(index: number) {
    if (this.tip === index || this.disabled || this.str("show-tooltip") === "false") return;
    this.tip = index;
    this.refresh();
  }
  setCurrentValue(score: number) {
    if (this.disabled) return;
    this.hover = clamp(score, 0, this.num("max", 5));
    this.refresh();
  }
  resetCurrentValue() {
    this.hover = 0;
    this.refresh();
  }
  focus(options?: FocusOptions) {
    if (this.localName === "cv-switch") this.shadowRoot?.querySelector("button")?.focus(options);
    else super.focus(options);
  }
  beforeChange?: () => boolean | Promise<boolean>;
  private switching = false;
  private async switchTo(next: unknown) {
    if (this.switching || this.has("loading") || this.disabled) return;
    if (this.beforeChange) {
      let result: boolean | Promise<boolean>;
      try {
        result = this.beforeChange();
      } catch {
        return;
      }
      if (typeof result === "boolean") {
        if (!result) return;
      } else {
        this.switching = true;
        this.refresh();
        let allowed = false;
        try {
          allowed = await result;
        } catch {
          return;
        } finally {
          this.switching = false;
          this.refresh();
        }
        if (!allowed || !this.isConnected || this.has("loading")) return;
      }
    }
    this.commit(next);
  }
  private observer = new MutationObserver(() => this.refresh());
  get checked() {
    return this.has("checked");
  }
  set checked(value: boolean) {
    if (value) this.setAttribute("checked", "");
    else this.removeAttribute("checked");
  }
  get indeterminate() {
    return this.has("indeterminate");
  }
  set indeterminate(value: boolean) {
    if (value) this.setAttribute("indeterminate", "");
    else this.removeAttribute("indeterminate");
  }
  get activeValue() {
    return this.read("active-value", true);
  }
  set activeValue(value: boolean | string | number) {
    this.write("active-value", value);
  }
  get inactiveValue() {
    return this.read("inactive-value", false);
  }
  set inactiveValue(value: boolean | string | number) {
    this.write("inactive-value", value);
  }
  protected changed(name: string) {
    if (["show-tooltip", "range", "disabled"].includes(name)) this.tip = -1;
    if (name === "value" && this.parentElement instanceof Choices) this.parentElement.refresh();
  }
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributeFilter: ["label", "disabled", "value", "indeterminate", "controls", "aria-controls"],
    });
  }
  disconnectedCallback() {
    this.observer.disconnect();
    super.disconnectedCallback();
  }
  private choices(multiple: boolean) {
    const grouped = this.localName.endsWith("group") || this.items.length > 0;
    const list: (Option & { controls?: string; ariaControls?: string })[] = this.items.length
      ? this.mapped
      : Array.from(this.children).map((el) => ({
          label: el.getAttribute("label") ?? el.textContent ?? "",
          value:
            el instanceof Choices &&
            (el.hasAttribute("value") ||
              el.hasAttribute(":value") ||
              el.hasAttribute("v-bind:value"))
              ? el.value
              : (el.getAttribute("value") ?? el.textContent),
          disabled: el.hasAttribute("disabled") && el.getAttribute("disabled") !== "false",
          indeterminate: el instanceof Choices && el.indeterminate,
          controls: el.getAttribute("aria-controls") ?? el.getAttribute("controls") ?? undefined,
        }));
    const v = this.value;
    const selected: any[] = Array.isArray(v) ? v : [];
    const enabled = list.filter((item) => !item.disabled).map((item) => item.value);
    const count = enabled.filter((key) => selected.includes(key)).length;
    const all = count > 0 && count === enabled.length;
    const partial = count > 0 && !all;
    const toggleAll = () => {
      const fixed = selected.filter((key) => !enabled.includes(key));
      return all ? fixed : [...fixed, ...enabled];
    };
    const tag = this.localName === "cv-checkbox-group" ? this.str("tag") : "";
    const wrapper = unsafeStatic(["div", "span", "section", "fieldset", "article"].includes(tag) ? tag : "div");
    return staticHtml`
      <${wrapper} class="row" aria-label=${this.str("aria-label", this.str("label")) || nothing}
        style="--choice-fill:${this.str("fill", "var(--accent)")};--choice-color:${this.str("text-color", "white")}" role=${multiple ? "group" : "radiogroup"}>
        ${
          grouped && multiple && this.has("show-check-all")
            ? html`
          <label class="check-all">
            <input type="checkbox" .checked=${all} .indeterminate=${partial}
              ?disabled=${this.disabled || !enabled.length || toggleAll().length > this.num("max", Infinity) || toggleAll().length < this.num("min", 0)}
              @input=${(e: Event) => e.stopPropagation()}
              @change=${(e: Event) => {
                e.stopPropagation();
                this.commit(toggleAll());
              }}
            />全选
          </label>`
            : null
        }
        ${(grouped
          ? list
          : [{ value: this.str("value", "on"), label: this.str("label"), disabled: false }]
        ).map((item) => {
          const checked = grouped
            ? multiple
              ? selected.includes(item.value)
              : String(item.value) === String(v)
            : this.has("checked");
          const blocked =
            this.disabled ||
            item.disabled ||
            (multiple &&
              grouped &&
              (checked
                ? selected.length <= this.num("min", 0)
                : selected.length >= this.num("max", Infinity)));
          const mixed = multiple && (grouped ? !!item.indeterminate : this.indeterminate);
          const controls = grouped ? item.ariaControls ?? item.controls : this.str("aria-controls", this.str("controls"));
          return html`
            <label>
              <input
                type=${multiple ? "checkbox" : "radio"}
                name=${this.str("name", "choices")}
                tabindex=${this.num("tabindex", 0)}
                aria-controls=${mixed && controls ? controls : nothing}
                .checked=${checked}
                .indeterminate=${mixed}
                ?disabled=${blocked}
                @input=${(e: Event) => e.stopPropagation()}
                @change=${(e: Event) => {
                  e.stopPropagation();
                  if (!grouped) {
                    if (multiple && this.indeterminate) this.indeterminate = false;
                    this.checked = (e.target as HTMLInputElement).checked;
                    const result = multiple ? (this.checked ? this.trueValue : this.falseValue) : this.checked;
                    this.emit("update:modelValue", result);
                    this.emit("input", result);
                    this.emit("change", result);
                    return;
                  }
                  this.commit(
                    !multiple
                      ? item.value
                      : checked
                        ? selected.filter((x) => x !== item.value)
                        : [...selected, item.value],
                  );
                }}
              />
              ${
                grouped
                  ? item.label
                  : html`
                    <slot>${item.label}</slot>
                  `
              }
            </label>
          `;
        })}
      </${wrapper}>
    `;
  }
  protected view() {
    const v = this.value;
    switch (this.localName) {
      case "cv-checkbox":
      case "cv-checkbox-group":
        return this.choices(true);
      case "cv-radio":
      case "cv-radio-group":
        return this.choices(false);
      case "cv-switch": {
        const a = this.activeValue,
          b = this.inactiveValue,
          on =
            String(v) === String(a) ||
            (!this.hasAttribute("value") && v === "" && this.has("checked"));
        const inline = this.has("inline-prompt");
        const side = on ? "active" : "inactive";
        const loading = this.has("loading") || this.switching;
        const label = (key: string) =>
          html`<slot name=${key}>${renderIcon(this.str(key + "-icon"))}${this.str(key + "-text")}</slot>`;
        return html`<div class="row">
          ${!inline ? label("inactive") : null}
          <button type="button" role="switch" class="switch" aria-label=${this.str("aria-label", this.str("label", "开关"))}
            name=${this.str("name") || nothing} tabindex=${this.str("tabindex") || nothing}
            aria-checked=${on} aria-busy=${loading}
            style=${styleMap({
              "--switch-width": Math.max(32, this.num("width", 40)) + "px",
              "--switch-active": this.str("active-color") || null,
              "--switch-inactive": this.str("inactive-color") || null,
              "--switch-border": this.str("border-color") || null,
            })}
            ?disabled=${this.disabled || loading} @click=${() => this.switchTo(on ? b : a)}>
            ${inline ? html`<span class="prompt">${label(side)}</span>` : null}
            <span class="knob">${loading ? html`<i></i>` : html`<slot name=${side + "-action"}>${renderIcon(this.str(side + "-action-icon"), "13px")}</slot>`}</span>
          </button>
          ${!inline ? label("active") : null}
        </div>`;
      }
      case "cv-rate": {
        const max = clamp(this.num("max", 5), 1, 20);
        const current = this.hover || Number(v);
        const level = current <= this.num("low-threshold", 2) ? 0 : current >= this.num("high-threshold", 4) ? 2 : 1;
        const byLevel = (key: string, fallback: string) => {
          const values = this.read(key, []);
          if (Array.isArray(values)) return values[level] ?? fallback;
          const stop = Object.keys(values).map(Number).sort((a,b) => a-b).find(score => current <= score);
          const entry = stop === undefined ? undefined : values[stop];
          return entry?.value ?? entry ?? fallback;
        };
        const solid = byLevel("icons", this.str("icon", "star"));
        const outline = this.str(this.disabled ? "disabled-void-icon" : "void-icon", solid);
        const inactive = this.str(this.disabled ? "disabled-void-color" : "void-color", "var(--line)");
        const rating = this.read("texts", ["很差", "失望", "一般", "满意", "非常满意"])[Math.ceil(current)-1];
        return html`
          <div
            class="stars"
            role="group" aria-label=${this.str("aria-label", this.str("label", "评分"))}
            style="--star:${byLevel("colors", this.str("color", "#f7ba2a"))};--void:${inactive};color:${this.str("text-color", "inherit")}"
            @mouseleave=${() => {
              this.hover = 0;
              this.refresh();
            }}
          >
            ${Array.from({ length: max }, (_, i) => {
              const rate = (e: MouseEvent) =>
                i +
                (this.has("allow-half") &&
                e.detail !== 0 &&
                e.offsetX < (e.currentTarget as HTMLElement).offsetWidth / 2
                  ? 0.5
                  : 1);
              const fill = clamp((this.hover || +v) - i, 0, 1) * 100;
              return html`
                <button
                  ?disabled=${this.disabled}
                  aria-label="${i + 1} 分"
                  style="--fill:${fill}%"
                  @mousemove=${(e: MouseEvent) => {
                    if (!this.disabled) {
                      this.hover =
                        i +
                        (this.has("allow-half") &&
                        e.offsetX < (e.currentTarget as HTMLElement).offsetWidth / 2
                          ? 0.5
                          : 1);
                      this.refresh();
                    }
                  }}
                  @click=${(e: MouseEvent) =>
                    this.commit(this.has("clearable") && Number(v) === rate(e) ? 0 : rate(e))}
                >
                  ${renderIcon(outline, "21")}${renderIcon(solid, "21")}
                </button>
              `;
            })}${this.has("show-score") ? this.str("score-template", "{value}").replace("{value}", String(current))
                : this.has("show-text") || this.hasAttribute("texts") ? rating : null}
          </div>
        `;
      }
      case "cv-slider": {
        const min = this.num("min", 0),
          max = this.num("max", 100),
          step = this.num("step", 1),
          range = this.has("range");
        const values = range && Array.isArray(v) && v.length === 2 ? v : range ? [min, max] : [Number(v === "" || v == null ? min : v)];
        const vertical = this.has("vertical");
        const position = (n: number) => clamp((n - min) / Math.max(0.000001, max - min), 0, 1);
        const tips = this.str("show-tooltip") !== "false";
        const [side, align = "center"] = this.str("placement", "top").split("-");
        const tooltip = (n: number, i: number) => {
          const visible = this.tip === i;
          if (!tips || (!visible && this.str("persistent") === "false")) return nothing;
          const percent = position(n);
          // 原生滑块的中心点受滑块半径和轨道两侧间距限制。
          const inset = vertical ? 8 : 13;
          return html`<span class="slider-anchor"
              style="--pos:calc(${percent * 100}% + ${inset * (1 - percent * 2)}px)">
            <span id="tip-${i}" role="tooltip" part="tooltip" class="slider-tip ${this.str("tooltip-class")}"
              data-side=${side} data-align=${align} ?hidden=${!visible}>
              ${this.formatTooltip?.(n) ?? String(n)}
            </span>
          </span>`;
        };
        const markKeys = Object.keys(this.marks).map(Number).filter(x => x >= min && x <= max);
        const stops = this.has("show-stops") && step > 0 && (max - min) / step <= 1000
          ? Array.from({ length: Math.max(0, Math.ceil((max - min) / step)-1) }, (_, i) => min + (i+1) * step) : [];
        const input = (n: number, i: number, mode: string) => html`
          <input
            type=${mode}
            style="--position:${clamp(((n - min) / Math.max(0.000001, max - min)) * 100, 0, 100)}%"
            .value=${String(n)}
            min=${min}
            max=${max}
            step=${step}
            class=${mode === "number" ? this.str("input-size") || this.size : ""}
            aria-describedby=${mode === "range" && this.tip === i ? "tip-" + i : nothing}
            @mouseenter=${() => mode === "range" && this.showTip(i)}
            @mouseleave=${(e: MouseEvent) => {
              if (this.tip === i && this.shadowRoot?.activeElement !== e.target) this.showTip(-1);
            }}
            @focus=${() => mode === "range" && this.showTip(i)}
            @blur=${() => this.tip === i && this.showTip(-1)}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === "Escape") this.showTip(-1);
              else if (mode === "range") this.showTip(i);
            }}
            aria-valuetext=${this.formatValueText?.(n) ?? nothing}
            aria-label=${this.str(range ? (i ? "range-end-label" : "range-start-label") : "aria-label",
              this.str("label", range ? (i ? "上限" : "下限") : "滑块"))}
            ?disabled=${this.disabled}
            @input=${(e: Event) => {
              e.stopPropagation();
              const val = clamp(Number((e.target as HTMLInputElement).value), min, max);
              this.commit(
                range
                  ? i
                    ? [values[0], Math.max(values[0], val)]
                    : [Math.min(values[1], val), values[1]]
                  : val,
                false,
              );
            }}
            @change=${(e: Event) => {
              e.stopPropagation();
              this.emit("change");
            }}
          />
        `;
        return html`
          <div class="stack">
            ${values.map(
              (n: number, i: number) => html`
                <div class="slider ${vertical ? "vertical" : ""}">
                  <div class="track" style="--height:${this.num("height", 200)}px">
                    ${input(n, i, "range")}
                    ${tooltip(n, i)}
                    ${[...new Set([...stops, ...markKeys])].map(x => html`<span class="tick"
                      style="--at:${(x-min)/Math.max(1,max-min)*100}%">
                      ${markKeys.includes(x) ? html`<small>${typeof this.marks[x] === "string" ? this.marks[x] : this.marks[x].label}</small>` : nothing}
                    </span>`)}
                  </div>${
                    this.has("show-input")
                      ? input(n, i, "number")
                      : html`
                        <output>${n}</output>
                      `
                  }
                </div>
              `,
            )}
          </div>
        `;
      }
      default:
        return html`
          <div class="segment" role="group" aria-label=${this.str("aria-label", this.str("label", "分段选择"))}>
            ${this.mapped.map(
              (o) => html`
                <button
                  class=${v == o.value ? "active" : ""}
                  aria-pressed=${v == o.value}
                  ?disabled=${this.disabled || o.disabled}
                  @click=${() => this.commit(o.value)}
                >
                  ${this.scopedSlot("default", { item: o }, o.label)}
                </button>
              `,
            )}
          </div>
        `;
    }
  }
}
for (const key of [
  "checkbox",
  "checkbox-group",
  "radio",
  "radio-group",
  "rate",
  "segmented",
  "slider",
  "switch",
])
  define(
    key,
    class extends Choices {},
    "active-color inactive-color border-color tooltip-class persistent " +
    "tag marks low-threshold high-threshold colors void-color disabled-void-color icons void-icon disabled-void-icon text-color show-text score-template show-input-controls input-size show-stops show-tooltip vertical range-start-label range-end-label true-value false-value true-label false-label props fill aria-controls controls texts icon button border range checked show-score allow-half show-input show-check-all indeterminate active-text inactive-text active-icon inactive-icon active-value inactive-value active-action-icon inactive-action-icon inline-prompt aria-label tabindex",
  );
type TransferFormat = { noChecked?: string; hasChecked?: string };
class Transfer extends CvElement {
  protected styles = this.css(css);
  private search = ["", ""];
  private starts = [0, 0];
  get format(): TransferFormat { return this.read("format", {}); }
  set format(value: TransferFormat) { this.write("format", value ?? {}); }
  private resetScroll(index: number) {
    this.starts[index] = 0;
    const panel = this.shadowRoot?.querySelectorAll("main")[index];
    if (panel) panel.scrollTop = 0;
  }
  filterMethod?: (keyword: string, data: Option) => boolean;
  renderContent?: (item: Option) => string;
  protected changed(key: string) {
    if (["virtual-scroll", "item-size", "data", "options"].includes(key)) {
      this.resetScroll(0);
      this.resetScroll(1);
    }
    if (key === "left-default-checked" || key === "right-default-checked") {
      this.marked = new Set([...this.read("left-default-checked", []), ...this.read("right-default-checked", [])]);
    }
  }
  private panelState(index: number) {
    const host = this;
    return {
      get query() { return host.search[index]; },
      set query(value: string) {
        host.search[index] = value;
        host.resetScroll(index);
        host.refresh();
      },
    };
  }
  readonly leftPanel = this.panelState(0);
  readonly rightPanel = this.panelState(1);
  clearQuery(side: "left" | "right") {
    (side === "left" ? this.leftPanel : this.rightPanel).query = "";
  }
  private marked = new Set<any>();
  protected view() {
    const mappings = this.read("props", {});
    const all: Option[] = this.data.length
      ? this.data.map(x => ({ ...x, label: String(x[mappings.label ?? "label"] ?? x.key),
          value: x[mappings.key ?? "key"] ?? x.value, disabled: x[mappings.disabled ?? "disabled"] }))
      : this.items;
    const v: any[] = Array.isArray(this.value) ? this.value : [];
    const selected = new Map(v.map((key, index) => [key, index]));
    const movable = new Set(all.filter(item => !item.disabled).map(item => item.value));
    const virtual = this.has("virtual-scroll");
    const itemSize = Math.max(1, this.num("item-size", 30));
    const move = (right: boolean) => {
      const moved = [...this.marked].filter(key => movable.has(key) && selected.has(key) !== right);
      const order = this.str("target-order", "original");
      const changes = new Set(moved);
      let next = right ? (order === "unshift" ? [...moved, ...v] : [...v, ...moved]) : v.filter(x => !changes.has(x));
      if (order === "original") {
        const keys = new Set(next);
        next = all.filter(item => keys.has(item.value)).map(item => item.value);
      }
      moved.forEach(key => this.marked.delete(key));
      this.commit(next);
    };
    const side = (right: boolean) => {
      const idx = Number(right);
      const list = all.filter(
        x => selected.has(x.value) === right && (this.filterMethod?.(this.search[idx], x)
          ?? x.label.toLowerCase().includes(this.search[idx].toLowerCase())),
      );
      if (right && this.str("target-order", "original") !== "original")
        list.sort((a,b) => selected.get(a.value)! - selected.get(b.value)!);
      const changed = (moved: unknown[]) => {
        const keys = [...this.marked].filter(key => selected.has(key) === right);
        this.emit(right ? "right-check-change" : "left-check-change", { keys, moved });
        this.refresh();
      };
      const enabled = list.filter((item) => !item.disabled);
      const count = enabled.filter((item) => this.marked.has(item.value)).length;
      const template = count ? this.format.hasChecked ?? "${checked}/${total}" : this.format.noChecked ?? "${total}";
      const summary = template.replaceAll("${checked}", String(count)).replaceAll("${total}", String(list.length));
      const start = virtual ? Math.min(this.starts[idx], Math.max(0, list.length - Math.ceil(180 / itemSize))) : 0;
      const rows = virtual ? list.slice(start, start + Math.ceil(180 / itemSize) + 6) : list;
      return html`
        <section>
          <header><label><input type="checkbox" aria-label=${right ? "全选已选择" : "全选可选择"}
            ?disabled=${this.disabled || !enabled.length} .checked=${!!count && count === enabled.length}
            .indeterminate=${count > 0 && count < enabled.length}
            @change=${(e: Event) => {
              e.stopPropagation();
              for (const { value } of enabled) {
                if ((e.target as HTMLInputElement).checked) this.marked.add(value);
                else this.marked.delete(value);
              }
              changed(enabled.map(item => item.value));
            }}/> ${this.read("titles", ["可选择", "已选择"])[idx]}<span class="summary">${summary}</span></label></header>
          <main @scroll=${(e: Event) => {
            if (!virtual) return;
            const first = Math.max(0, Math.floor((e.target as HTMLElement).scrollTop / itemSize) - 3);
            if (this.starts[idx] !== first) {
              this.starts[idx] = first;
              this.refresh();
            }
          }}>
          ${
            this.has("filterable")
              ? html`<input type="search" .value=${this.search[idx]} aria-label=${right ? "过滤已选" : "过滤待选"} placeholder=${this.str("filter-placeholder", "搜索")} @input=${(
                  event: Event,
                ) => {
                  event.stopPropagation();
                  (right ? this.rightPanel : this.leftPanel).query = (event.target as HTMLInputElement).value;
                }} />`
              : null
          }
          ${list.length ? null : html`<slot name=${right ? "right-empty" : "left-empty"}><span class="muted">${this.str("empty-text", "暂无数据")}</span></slot>`}
            <div class=${virtual ? "transfer-window" : ""}
              style=${virtual ? `height:${list.length * itemSize}px;padding-top:${start * itemSize}px;--row-height:${itemSize}px` : nothing}>
            ${rows.map(
              (item) => html`
                <label>
                  <input
                    type="checkbox"
                    .checked=${this.marked.has(item.value)}
                    ?disabled=${this.disabled || item.disabled}
                    @change=${(e: Event) => {
                      e.stopPropagation();
                      this.marked.has(item.value)
                        ? this.marked.delete(item.value)
                        : this.marked.add(item.value);
                      changed([item.value]);
                    }}
                  />
                  ${this.scopedSlot("default", { option: item }, this.renderContent?.(item) ?? item.label)}
                </label>
              `,
            )}
            </div>
          </main>
          <slot name=${right ? "right-footer" : "left-footer"}></slot>
        </section>
      `;
    };
    return html`
      <div class="transfer">
        ${side(false)}
        <div class="stack">
          ${[true, false].map(
            (right) => html`
              <button
                class="btn primary"
                aria-label=${right ? "添加" : "移除"}
                ?disabled=${this.disabled || ![...this.marked].some((x) => movable.has(x) && selected.has(x) !== right)}
                @click=${() => move(right)}
              >
                ${renderIcon(right ? "forward" : "back")}${this.read("button-texts", [])[Number(right)] ?? ""}
              </button>
            `,
          )}
        </div>
        ${side(true)}
      </div>
    `;
  }
}
define("transfer", Transfer, "format virtual-scroll item-size filterable empty-text props filter-placeholder target-order titles button-texts left-default-checked right-default-checked");

declare global {
  interface HTMLElementTagNameMap {
    "cv-checkbox": Choices;
    "cv-checkbox-group": Choices;
    "cv-radio": Choices;
    "cv-radio-group": Choices;
    "cv-rate": Choices;
    "cv-segmented": Choices;
    "cv-slider": Choices;
    "cv-switch": Choices;
    "cv-transfer": Transfer;
  }
}
