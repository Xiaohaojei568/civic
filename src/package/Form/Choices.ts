import { renderIcon } from "../../icons/lit";
import { html as staticHtml, unsafeStatic } from "lit-html/static.js";
import { styleMap } from "lit-html/directives/style-map.js";
import { CsdnElement, html, define, clamp, type Option, nothing } from "../../utils/CsdnElement";
import css from "./Fields.css?inline";

// 表单回填的对象可能来自另一份响应数据，按字段和值比较普通对象与数组。
function sameChoice(a: any, b: any, seen = new WeakMap<object, object>()): boolean {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (Array.isArray(a) !== Array.isArray(b) || (!Array.isArray(a) &&
      (Object.getPrototypeOf(a) !== Object.prototype || Object.getPrototypeOf(b) !== Object.prototype))) return false;
  if (seen.has(a)) return seen.get(a) === b;
  seen.set(a, b);
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(k => Object.hasOwn(b, k) && sameChoice(a[k], b[k], seen));
}

class Choices extends CsdnElement {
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
  private drag?: { pointer: number; index: number; initial: number };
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
    if (this.localName === "csdn-switch") this.shadowRoot?.querySelector("button")?.focus(options);
    else super.focus(options);
  }
  beforeChange?: () => boolean | Promise<boolean>;
  private switching = false;
  private async switchTo(next: unknown) {
    if (this.switching || this.has("loading") || this.disabled) return;
    const previous = this.value;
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
        if (!allowed || !this.isConnected || this.has("loading") || !Object.is(this.value, previous)) return;
      }
    }
    this.commit(next);
  }
  private observer = new MutationObserver(() => this.refresh());
  get checked() {
    if (this.localName === "csdn-switch") {
      const value = this.value;
      if (value === "" && !this.hasAttribute("value") && !this.hasAttribute("model-value"))
        return this.has("checked") || this.activeValue === false;
      return Object.is(value, this.activeValue) || (typeof value === "string" && value === String(this.activeValue));
    }
    return this.has("checked");
  }
  set checked(value: boolean) {
    if (this.localName === "csdn-switch") {
      this.value = value ? this.activeValue : this.inactiveValue;
      return;
    }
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
    if (name === "range" || name === "disabled") this.drag = undefined;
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
    this.drag = undefined;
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
              : (el.getAttribute("value") ?? el.getAttribute("label") ?? el.textContent),
          disabled: el.hasAttribute("disabled") && el.getAttribute("disabled") !== "false",
          indeterminate: el instanceof Choices && el.indeterminate,
          controls: el.getAttribute("aria-controls") ?? el.getAttribute("controls") ?? undefined,
        }));
    const v = this.value;
    const selected: any[] = Array.isArray(v) ? v : [];
    const enabled = list.filter((item) => !item.disabled).map((item) => item.value);
    const included = (key: unknown) => selected.some(value => sameChoice(value, key));
    const count = enabled.filter(included).length;
    const tabIndex = grouped && !multiple ? list.findIndex(item => !item.disabled && sameChoice(item.value, v)) : -1;
    const focusIndex = tabIndex < 0 ? list.findIndex(item => !item.disabled) : tabIndex;
    const all = count > 0 && count === enabled.length;
    const partial = count > 0 && !all;
    const toggleAll = () => {
      const fixed = selected.filter(key => !enabled.some(value => sameChoice(key, value)));
      return all ? fixed : [...fixed, ...enabled];
    };
    const tag = this.localName === "csdn-checkbox-group" ? this.str("tag") : "";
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
            />${this.t("checkbox.all", "全选")}
          </label>`
            : null
        }
        ${(grouped
          ? list
          : [{ value: this.str("value", "on"), label: this.str("label"), disabled: false }]
        ).map((item, index) => {
          const checked = grouped
            ? multiple
              ? included(item.value)
              : sameChoice(item.value, v) || (typeof v === "string" && String(item.value) === v)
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
                .value=${String(item.value)}
                tabindex=${!multiple && grouped && index !== focusIndex ? -1 : this.num("tabindex", 0)}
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
                        ? selected.filter((x) => !sameChoice(x, item.value))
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
      case "csdn-checkbox":
      case "csdn-checkbox-group":
        return this.choices(true);
      case "csdn-radio":
      case "csdn-radio-group":
        return this.choices(false);
      case "csdn-switch": {
        const a = this.activeValue,
          b = this.inactiveValue,
          on = this.checked;
        const inline = this.has("inline-prompt");
        const side = on ? "active" : "inactive";
        const loading = this.has("loading") || this.switching;
        const label = (key: string) =>
          html`<slot name=${key}>${renderIcon(this.str(key + "-icon"))}${this.str(key + "-text")}</slot>`;
        return html`<div class="row">
          ${!inline ? label("inactive") : null}
          <button type="button" role="switch" class="switch" aria-label=${this.str("aria-label", this.str("label", this.t("switch.label", "开关")))}
            name=${this.str("name") || nothing} tabindex=${this.str("tabindex") || nothing}
            aria-checked=${on} aria-busy=${loading}
            aria-disabled=${this.disabled || loading}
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
      case "csdn-rate": {
        const max = clamp(this.num("max", 5), 1, 20);
        const score = clamp(Number(v) || 0, 0, max);
        const current = this.hover || score;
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
        const rating = this.read("texts", [this.t("rate.texts.one", "很差"), this.t("rate.texts.two", "失望"), this.t("rate.texts.three", "一般"), this.t("rate.texts.four", "满意"), this.t("rate.texts.five", "非常满意")])[Math.ceil(current)-1];
        return html`
          <div
            class="stars"
            role="slider" tabindex=${this.disabled ? -1 : 0} aria-label=${this.str("aria-label", this.str("label", this.t("rate.label", "评分")))}
            aria-valuenow=${current} aria-valuemin="0" aria-valuemax=${max} aria-disabled=${this.disabled}
            @keydown=${(event: KeyboardEvent) => {
              const key = event.key || event.code;
              if (this.disabled || !["ArrowUp", "ArrowRight", "ArrowLeft", "ArrowDown", "Home", "End"].includes(key)) return;
              event.preventDefault();
              const step = this.has("allow-half") ? .5 : 1;
              const next = key === "Home" ? 0 : key === "End" ? max :
                clamp(current + (key === "ArrowUp" || key === "ArrowRight" ? step : -step), 0, max);
              this.hover = 0;
              if (score !== next) this.commit(next);
              else this.refresh();
            }}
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
              const fill = clamp(current - i, 0, 1) * 100;
              return html`
                <button
                  ?disabled=${this.disabled}
                  tabindex="-1" aria-label=${this.t("rate.score", "{score} 分", { score: i + 1 })}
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
                  @click=${(e: MouseEvent) => {
                    const next = this.has("clearable") && score === rate(e) ? 0 : rate(e);
                    this.hover = 0;
                    if (next !== score) this.commit(next);
                    else this.refresh();
                  }}
                >
                  ${renderIcon(outline, "21")}${renderIcon(solid, "21")}
                </button>
              `;
            })}${this.has("show-score") ? this.str("score-template", "{value}").replace("{value}", String(current))
                : this.has("show-text") || this.hasAttribute("texts") ? rating : null}
          </div>
        `;
      }
      case "csdn-slider": {
        const min = this.num("min", 0),
          max = Math.max(min, this.num("max", 100)),
          step = this.num("step", 1) > 0 ? this.num("step", 1) : 1,
          range = this.has("range");
        const markKeys = Object.keys(this.marks).map(Number).filter(x => x >= min && x <= max).sort((a,b) => a-b);
        const marked = this.str("step") === "mark";
        const points = markKeys.length ? markKeys : [min, max];
        const snap = (n: number) => {
          if (marked) return points.reduce((best, point) => Math.abs(point - n) < Math.abs(best - n) ? point : best);
          const nearest = min + Math.round((n - min) / step) * step;
          return Math.abs(n - max) < Math.abs(n - nearest) ? max : clamp(+nearest.toPrecision(14), min, max);
        };
        const values = (range ? Array.isArray(v) && v.length === 2 ? [...v] : [min, max] : [v])
          .map(n => clamp(n === "" || n == null || !Number.isFinite(+n) ? min : +n, min, max)).sort((a, b) => a - b);
        const move = (index: number, raw: number, change: boolean) => {
          if (this.disabled) return values[index];
          const next = clamp(snap(raw), range && index === 1 ? values[0] : min, range && !index ? values[1] : max);
          if (values[index] !== next) this.commit(range ? values.with(index, next) : next, change);
          return next;
        };
        const vertical = this.has("vertical");
        const position = (n: number) => clamp((n - min) / Math.max(0.000001, max - min), 0, 1);
        // 两个原生输入保留独立焦点和键盘操作，轨道统一处理指针，拖动时锁定选中的端点。
        const pointer = (event: PointerEvent) => {
          if (!range || this.disabled) return;
          const track = event.currentTarget as HTMLElement;
          const rect = track.getBoundingClientRect();
          const length = vertical ? rect.height : rect.width;
          if (!length) return;
          const offset = vertical ? rect.bottom - event.clientY : event.clientX - rect.left;
          const raw = min + clamp(offset / length, 0, 1) * (max - min);
          if (event.type === "pointerdown") {
            if (event.button !== 0 || this.drag) return;
            event.preventDefault();
            const index = raw > (values[0] + values[1]) / 2 ? 1 : 0;
            this.drag = { pointer: event.pointerId, index, initial: values[index] };
            track.setPointerCapture?.(event.pointerId);
            track.querySelectorAll<HTMLInputElement>('input[type="range"]')[index].focus({ preventScroll: true });
          }
          if (this.drag && event.pointerId === this.drag.pointer) move(this.drag.index, raw, false);
        };
        const endDrag = (event: PointerEvent) => {
          const drag = this.drag;
          if (!drag || event.pointerId !== drag.pointer) return;
          this.drag = undefined;
          if (!this.disabled && values[drag.index] !== drag.initial) this.emit("change");
        };
        const tips = this.str("show-tooltip") !== "false";
        const [side, align = "center"] = this.str("placement", "top").split("-");
        const tooltip = (n: number, i: number) => {
          const visible = this.tip === i;
          if (!tips || (!visible && this.str("persistent") === "false")) return nothing;
          const percent = position(n);
          // 原生滑块的中心点受滑块半径和轨道两侧间距限制。
          const inset = range ? 0 : vertical ? 8 : 13;
          return html`<span class="slider-anchor"
              style="--pos:calc(${percent * 100}% + ${inset * (1 - percent * 2)}px)">
            <span id="tip-${i}" role="tooltip" part="tooltip" class="slider-tip ${this.str("tooltip-class")}"
              data-side=${side} data-align=${align} ?hidden=${!visible}>
              ${this.formatTooltip?.(n) ?? String(n)}
            </span>
          </span>`;
        };
        const stops = !marked && this.has("show-stops") && (max - min) / step <= 1000
          ? Array.from({ length: Math.max(0, Math.ceil((max - min) / step)-1) }, (_, i) => min + (i+1) * step) : [];
        const input = (n: number, i: number, mode: string) => html`
          <input
            type=${mode}
            style="--position:${clamp(((n - min) / Math.max(0.000001, max - min)) * 100, 0, 100)}%"
            .value=${String(n)}
            min=${min}
            max=${max}
            step=${marked || (mode === "range" && (max - min) % step !== 0) ? "any" : step}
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
              if (this.disabled || mode !== "range") return;
              const key = e.key || e.code;
              if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageDown", "PageUp"].includes(key)) return;
              e.preventDefault();
              const direction = ["ArrowLeft", "ArrowDown", "PageDown"].includes(key) ? -1 : 1;
              const stride = key.startsWith("Page") ? 4 : 1;
              let next = n + direction * stride * step;
              if (key === "Home") next = min;
              else if (key === "End") next = max;
              else if (marked) {
                const base = direction > 0 ? points.findIndex(p => p > n) : points.findLastIndex(p => p < n);
                next = base < 0 ? n : points[clamp(base + direction * (stride - 1), 0, points.length - 1)];
              }
              move(i, next, true);
            }}
            aria-valuetext=${this.formatValueText?.(n) ?? nothing}
            aria-label=${this.str(range ? (i ? "range-end-label" : "range-start-label") : "aria-label",
              this.str("label", range ? (i ? this.t("slider.max", "上限") : this.t("slider.min", "下限")) : this.t("slider.label", "滑块")))}
            ?disabled=${this.disabled}
            @input=${(e: Event) => {
              e.stopPropagation();
              const field = e.target as HTMLInputElement;
              if (!Number.isFinite(field.valueAsNumber)) return;
              const next = move(i, field.valueAsNumber, false);
              if (field.valueAsNumber !== next) field.value = String(next);
            }}
            @change=${(e: Event) => {
              e.stopPropagation();
              if (!this.disabled) this.emit("change");
            }}
          />
        `;
        return html`
          <div class="stack">
            <div class="slider ${vertical ? "vertical" : ""}">
              <div class="track ${range ? "range" : ""}"
                style="--height:${this.num("height", 200)}px;--low:${position(values[0])*100}%;--high:${position(values.at(-1)!)*100}%"
                @pointerdown=${pointer} @pointermove=${(event: PointerEvent) => this.drag && pointer(event)}
                @pointerup=${endDrag} @pointercancel=${endDrag} @lostpointercapture=${endDrag}>
                ${values.map((n, i) => input(n, i, "range"))}
                ${values.map(tooltip)}
                ${[...new Set([...stops, ...markKeys])].map(x => html`<span class="tick"
                  style="--at:${position(x)*100}%">
                  ${markKeys.includes(x) ? html`<small>${typeof this.marks[x] === "string" ? this.marks[x] : this.marks[x].label}</small>` : nothing}
                </span>`)}
              </div>
              ${values.map((n, i) => this.has("show-input") ? input(n, i, "number") : html`<output>${n}</output>`)}
            </div>
          </div>
        `;
      }
      default: {
        const options = this.mapped;
        const active = options.findIndex(item => sameChoice(v, item.value) || (typeof v === "string" && v === String(item.value)));
        const focus = active >= 0 && !options[active].disabled ? active : options.findIndex(item => !item.disabled);
        return html`
          <div class="segment" role="radiogroup" aria-label=${this.str("aria-label", this.str("label", this.t("segmented.label", "分段选择")))}
            @keydown=${(e: KeyboardEvent) => {
              const key = e.key || e.code;
              if (this.disabled || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(key)) return;
              const buttons = Array.from((e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>("button:enabled"));
              const current = buttons.indexOf(e.target as HTMLButtonElement);
              if (current === -1) return;
              e.preventDefault();
              const step = key === "ArrowLeft" || key === "ArrowUp" ? -1 : 1;
              const next = key === "Home" ? 0 : key === "End" ? buttons.length - 1 : (current + step + buttons.length) % buttons.length;
              buttons[next].focus();
              buttons[next].click();
            }}>
            ${options.map(
              (o, i) => html`
                <button
                  role="radio" aria-checked=${i === active}
                  tabindex=${i === focus ? this.num("tabindex", 0) : -1}
                  class=${i === active ? "active" : ""}
                  ?disabled=${this.disabled || o.disabled}
                  @click=${() => { if (i !== active) this.commit(o.value); }}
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
class Transfer extends CsdnElement {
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
      if (this.disabled || this.has("readonly") || !moved.length) return;
      const order = this.str("target-order", "original");
      const changes = new Set(moved);
      const ordered = all.filter(item => changes.has(item.value)).map(item => item.value);
      let next = right ? (order === "unshift" ? [...ordered, ...v] : [...v, ...ordered]) : v.filter(x => !changes.has(x));
      if (right && order === "original") {
        const keys = new Set(next);
        next = all.filter(item => keys.has(item.value)).map(item => item.value);
      }
      moved.forEach(key => this.marked.delete(key));
      this.commit(next, false);
      this.dispatchEvent(Object.assign(new CustomEvent("change", {
        detail: next, bubbles: true, composed: true, cancelable: true,
      }), { direction: right ? "right" : "left", movedKeys: moved }));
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
          <header><label><input type="checkbox" aria-label=${right ? this.t("transfer.allSelected", "全选已选择") : this.t("transfer.allAvailable", "全选可选择")}
            ?disabled=${this.disabled || !enabled.length} .checked=${!!count && count === enabled.length}
            .indeterminate=${count > 0 && count < enabled.length}
            @change=${(e: Event) => {
              e.stopPropagation();
              for (const { value } of enabled) {
                if ((e.target as HTMLInputElement).checked) this.marked.add(value);
                else this.marked.delete(value);
              }
              changed(enabled.map(item => item.value));
            }}/> ${this.read("titles", [this.t("transfer.left", "可选择"), this.t("transfer.right", "已选择")])[idx]}<span class="summary">${summary}</span></label></header>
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
              ? html`<input type="search" .value=${this.search[idx]} aria-label=${right ? this.t("transfer.filterRight", "过滤已选") : this.t("transfer.filterLeft", "过滤待选")} placeholder=${this.str("filter-placeholder", this.t("transfer.filterPlaceholder", "搜索"))} @input=${(
                  event: Event,
                ) => {
                  event.stopPropagation();
                  (right ? this.rightPanel : this.leftPanel).query = (event.target as HTMLInputElement).value;
                }} />`
              : null
          }
          ${list.length ? null : html`<slot name=${right ? "right-empty" : "left-empty"}><span class="muted">${this.str("empty-text", this.t("transfer.noData", "暂无数据"))}</span></slot>`}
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
                aria-label=${right ? this.t("transfer.add", "添加") : this.t("transfer.remove", "移除")}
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
    "csdn-checkbox": Choices;
    "csdn-checkbox-group": Choices;
    "csdn-radio": Choices;
    "csdn-radio-group": Choices;
    "csdn-rate": Choices;
    "csdn-segmented": Choices;
    "csdn-slider": Choices;
    "csdn-switch": Choices;
    "csdn-transfer": Transfer;
  }
}
