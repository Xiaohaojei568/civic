import { renderIcon } from "../../icons/lit";
import { CvElement, html, define, clamp, type Option, nothing } from "../../utils/CvElement";
import css from "./Fields.css?inline";

class Choices extends CvElement {
  protected styles = this.css(css);
  private hover = 0;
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
    if (name === "value" && this.parentElement instanceof Choices) this.parentElement.refresh();
  }
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributeFilter: ["label", "disabled", "value", "indeterminate"],
    });
  }
  disconnectedCallback() {
    this.observer.disconnect();
    super.disconnectedCallback();
  }
  private choices(multiple: boolean) {
    const grouped = this.localName.endsWith("group") || this.items.length > 0;
    const list: Option[] = this.items.length
      ? this.items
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
    return html`
      <div class="row" role=${multiple ? "group" : "radiogroup"}>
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
          return html`
            <label>
              <input
                type=${multiple ? "checkbox" : "radio"}
                name="choices"
                .checked=${checked}
                .indeterminate=${multiple && (grouped ? !!item.indeterminate : this.indeterminate)}
                ?disabled=${blocked}
                @input=${(e: Event) => e.stopPropagation()}
                @change=${(e: Event) => {
                  e.stopPropagation();
                  if (!grouped) {
                    if (multiple && this.indeterminate) this.indeterminate = false;
                    this.checked = (e.target as HTMLInputElement).checked;
                    this.emit("update:modelValue", this.checked);
                    this.emit("input", this.checked);
                    this.emit("change", this.checked);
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
      </div>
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
            style="--switch-width:${Math.max(32, this.num("width", 40))}px"
            ?disabled=${this.disabled || loading} @click=${() => this.switchTo(on ? b : a)}>
            ${inline ? html`<span class="prompt">${label(side)}</span>` : null}
            <span class="knob">${loading ? html`<i></i>` : html`<slot name=${side + "-action"}>${renderIcon(this.str(side + "-action-icon"), "13px")}</slot>`}</span>
          </button>
          ${!inline ? label("active") : null}
        </div>`;
      }
      case "cv-rate": {
        const max = clamp(this.num("max", 5), 1, 20);
        return html`
          <div
            class="stars"
            style="--star:${this.str("color", "#f7ba2a")}"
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
                  ${renderIcon(this.str("icon", "star"), "21")}${renderIcon(this.str("icon", "star"), "21")}
                </button>
              `;
            })}${this.has("show-score") ? this.hover || Number(v) : (this.read("texts", [])[Math.ceil(this.hover || Number(v)) - 1] ?? null)}
          </div>
        `;
      }
      case "cv-slider": {
        const min = this.num("min", 0),
          max = this.num("max", 100),
          step = this.num("step", 1),
          range = this.has("range");
        const values = range && Array.isArray(v) ? v : range ? [min, max] : [Number(v || min)];
        const input = (n: number, i: number, mode: string) => html`
          <input
            type=${mode}
            style="--position:${clamp(((n - min) / Math.max(0.000001, max - min)) * 100, 0, 100)}%"
            .value=${String(n)}
            min=${min}
            max=${max}
            step=${step}
            aria-label=${this.str("label", range ? (i ? "上限" : "下限") : "滑块")}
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
                <div class="slider">
                  ${input(n, i, "range")}${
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
          <div class="segment">
            ${this.items.map(
              (o) => html`
                <button
                  class=${v == o.value ? "active" : ""}
                  aria-pressed=${v == o.value}
                  ?disabled=${this.disabled || o.disabled}
                  @click=${() => this.commit(o.value)}
                >
                  ${o.label}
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
    "texts icon button border range checked show-score allow-half show-input show-check-all indeterminate active-text inactive-text active-icon inactive-icon active-value inactive-value active-action-icon inactive-action-icon inline-prompt aria-label tabindex",
  );
class Transfer extends CvElement {
  protected styles = this.css(css);
  private search = ["", ""];
  private marked = new Set<any>();
  protected view() {
    const all: Option[] = this.data.length
      ? this.data.map((x) => ({ ...x, label: x.label, value: x.key ?? x.value }))
      : this.items;
    const v: any[] = Array.isArray(this.value) ? this.value : [];
    const move = (right: boolean) => {
      const next = right
        ? [...new Set([...v, ...this.marked])]
        : v.filter((x) => !this.marked.has(x));
      this.marked.clear();
      this.commit(next);
    };
    const side = (right: boolean) => {
      const idx = Number(right);
      const list = all.filter(
        (x) => v.includes(x.value) === right && x.label.toLowerCase().includes(this.search[idx]),
      );
      const enabled = list.filter((item) => !item.disabled);
      const count = enabled.filter((item) => this.marked.has(item.value)).length;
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
              this.refresh();
            }}/> ${right ? "已选择" : "可选择"} · ${list.length}</label></header>
          <main>
          ${
            this.has("filterable")
              ? html`<input type="search" aria-label=${right ? "过滤已选" : "过滤待选"} placeholder="搜索" @input=${(
                  event: Event,
                ) => {
                  event.stopPropagation();
                  this.search[idx] = (event.target as HTMLInputElement).value.toLowerCase();
                  this.refresh();
                }} />`
              : null
          }
          ${list.length ? null : html`<span class="muted">${this.str("empty-text", "暂无数据")}</span>`}
            ${list.map(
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
                      this.refresh();
                    }}
                  />
                  ${item.label}
                </label>
              `,
            )}
          </main>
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
                ?disabled=${this.disabled || ![...this.marked].some((x) => v.includes(x) !== right)}
                @click=${() => move(right)}
              >
                ${renderIcon(right ? "forward" : "back")}
              </button>
            `,
          )}
        </div>
        ${side(true)}
      </div>
    `;
  }
}
define("transfer", Transfer, "filterable empty-text");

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
