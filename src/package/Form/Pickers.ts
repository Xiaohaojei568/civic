import { PopupElement } from "../../utils/PopupElement";
import { getLocale, startOfWeek } from "../../utils/locale";
import { dayGrid, weekdays, monthName, printDate, shiftedDay, validatedDateRange, type CalendarMove } from "./DateField";
import { styleMap } from "lit-html/directives/style-map.js";
import { Select } from "./Select";
import { renderIcon } from "../../icons/lit";
import { CsdnElement, html, define, dateKey, clamp, nothing } from "../../utils/CsdnElement";
import styles from "./Pickers.css?inline";

type CalendarFormatter = (value: number, type: "year" | "month") => string | number;
type DateCell = (scope: { data: {
  type: "prev-month" | "current-month" | "next-month";
  isSelected: boolean;
  day: string;
  date: Date;
} }) => string | number | Node | ReturnType<typeof html> | null | undefined;
class Calendar extends CsdnElement {
  protected styles = this.css(styles);
  private month = new Date();
  get range(): (Date | string)[] { return this.read("range", []); }
  set range(value: (Date | string)[]) { this.write("range", value ?? []); }
  get formatter(): CalendarFormatter | undefined {
    const formatter = this.read("formatter");
    return typeof formatter === "function" ? formatter : undefined;
  }
  set formatter(fn: CalendarFormatter | undefined) { this.write("formatter", fn); }
  get dateCell(): DateCell | undefined {
    const renderer = this.read("date-cell");
    return typeof renderer === "function" ? renderer : undefined;
  }
  set dateCell(renderer: DateCell | undefined) { this.write("date-cell", renderer); }
  private get period() {
    if (!Array.isArray(this.range) || this.range.length !== 2) return;
    const [start, end] = this.range.map(value =>
      value instanceof Date ? new Date(value) : new Date(value.slice(0, 10) + "T12:00:00"));
    if (!this.calculateValidatedDateRange(start, end).length) return;
    start.setHours(12, 0, 0, 0);
    end.setHours(12, 0, 0, 0);
    return { start, end };
  }
  private get selected() {
    return this.value instanceof Date
      ? dateKey(this.value)
      : String(this.value || dateKey(new Date()));
  }
  protected changed(name: string) {
    if (name === "value" || name === "model-value") this.syncMonth();
  }
  private syncMonth() {
    const d = new Date(this.selected.slice(0, 10) + "T12:00:00");
    if (Number.isFinite(+d)) this.month = d;
  }
  connectedCallback() {
    this.syncMonth();
    super.connectedCallback();
  }
  private selectable(key: string) {
    const period = this.period;
    return !this.disabled && key >= this.str("min") && key <= (this.str("max") || "9999-12-31")
      && (!period || (key >= dateKey(period.start) && key <= dateKey(period.end)));
  }
  get selectedDay() { return new Date(this.selected.slice(0, 10) + "T12:00:00"); }
  pickDay(day: Date | string | { toDate(): Date }) {
    const d = typeof day === "string" ? new Date(day.slice(0, 10) + "T12:00:00")
      : day instanceof Date ? day : day.toDate();
    if (!Number.isFinite(+d) || !this.selectable(dateKey(d))) return;
    this.month = new Date(d);
    const key = dateKey(d);
    this.commit(this.value instanceof Date ? new Date(d) : key);
    this.emit("select", key);
  }
  calculateValidatedDateRange(start: Date, end: Date) {
    return validatedDateRange(start, end, startOfWeek(getLocale(this)));
  }
  selectDate(key: CalendarMove) {
    if (this.disabled) return;
    this.pickDay(shiftedDay(this.month, key));
    this.emit("panel-change", dateKey(this.month));
    this.refresh();
  }
  protected view() {
    const year = this.month.getFullYear(),
      m = this.month.getMonth();
    const today = dateKey(new Date());
    const period = this.period;
    const locale = getLocale(this);
    const date = period?.start ?? this.month;
    const title = this.t("datepicker.yearMonth", "{year} 年 {month} 月", {
      year: date.getFullYear(), month: date.getMonth() + 1, name: monthName(locale, date.getMonth()),
    });
    const cell = (d: Date, key: string) => {
      const active = key === this.selected;
      const diff = 12 * (d.getFullYear() - year) + d.getMonth() - m;
      const type = period ? (d < period.start ? "prev-month" : d > period.end ? "next-month" : "current-month")
        : diff < 0 ? "prev-month" : diff > 0 ? "next-month" : "current-month";
      const content = this.dateCell?.({ data: { type, isSelected: active, day: key, date: new Date(d) } });
      return html`<button type="button"
          part="date-cell" data-type=${type}
          class="${active ? "active" : ""} ${!period && d.getMonth() !== m ? "muted" : ""} ${key === today ? "today" : ""}"
          aria-label=${key} aria-pressed=${active} ?disabled=${!this.selectable(key)}
          @click=${() => this.pickDay(d)}>
          ${this.scopedSlot("date-cell", { data: { type, isSelected: active, day: key, date: new Date(d) } },
            content ?? d.getDate())}<slot name=${key}></slot>
        </button>`;
    };
    if (period) {
      const dates = [];
      const start = new Date(period.start);
      const first = startOfWeek(locale);
      start.setDate(start.getDate() - (start.getDay() + 7 - first) % 7);
      for (const day = new Date(start); day <= period.end || day.getDay() !== first; day.setDate(day.getDate() + 1))
        dates.push(cell(new Date(day), dateKey(day)));
      return html`<section class="calendar">
        <slot name="header">${this.scopedSlot("header", { date: title }, html`<header><strong>${title}</strong></header>`)}</slot>
        <div class="days">
          ${weekdays(locale, first).map(s => html`<small>${s}</small>`)}
          ${dates}
        </div>
      </section>`;
    }
    const controller = (type: "year" | "month") => {
      const isYear = type === "year", suffix = isYear ? this.t("datepicker.yearLabel", "年") : this.t("datepicker.monthLabel", "月");
      const start = isYear ? year - 50 : 1;
      return html`<select aria-label=${suffix} ?disabled=${this.disabled}
        @change=${(e: Event) => {
          e.stopPropagation();
          const next = +(e.target as HTMLSelectElement).value;
          const date = new Date(isYear ? next : year, isYear ? m + 1 : next, 0);
          date.setDate(Math.min(this.month.getDate(), date.getDate()));
          this.pickDay(date);
          this.emit("panel-change", dateKey(this.month));
        }}>
        ${Array.from({ length: isYear ? 101 : 12 }, (_, i) => start + i).map(value =>
          html`<option value=${value} .selected=${value === (isYear ? year : m + 1)}>${this.formatter?.(value, type) ?? (isYear ? this.t("datepicker.year", "{year}年", { year: value }) : monthName(locale, value - 1))}</option>`)}
      </select>`;
    };
    return html`<section class="calendar">
      <slot name="header">${this.scopedSlot("header", { date: title }, html`<header>
        <strong>${title}</strong>
        ${this.str("controller-type") === "select" ? html`<div class="row">${controller("year")}${controller("month")}</div>` : html`<div class="row">
          <button aria-label=${this.t("datepicker.prevMonth", "上个月")} ?disabled=${this.disabled} @click=${() => this.selectDate("prev-month")}>
            ${renderIcon("arrow-left")}</button
          ><button ?disabled=${!this.selectable(today)} @click=${() => this.selectDate("today")}>${this.t("datepicker.today", "今天")}</button
          ><button aria-label=${this.t("datepicker.nextMonth", "下个月")} ?disabled=${this.disabled} @click=${() => this.selectDate("next-month")}>
            ${renderIcon("arrow-right")}
          </button>
        </div>`}
      </header>`)}</slot>
      ${dayGrid(this.month, cell, false, locale)}
    </section>`;
  }
}
define("calendar", Calendar, "range controller-type");
class TimeSelect extends Select {
  get validateEvent() { return this.str("validate-event") !== "false"; }
  set validateEvent(value: boolean) { this.setAttribute("validate-event", String(value)); }
  private syncId() {
    const field = this.shadowRoot?.querySelector(".field");
    if (this.id) field?.setAttribute("id", this.id);
    else field?.removeAttribute("id");
  }
  connectedCallback() {
    super.connectedCallback();
    this.syncId();
  }
  protected changed(key: string, value: string | null) {
    super.changed(key === "value-format" ? "format" : key, value);
    if (key === "id") this.syncId();
  }
  protected hide() {
    if (this.opened && this.panel?.contains(this.shadowRoot?.activeElement ?? null))
      this.shadowRoot?.querySelector<HTMLElement>(".field")?.focus({ preventScroll: true });
    super.hide();
  }
  get items() {
    const minutes = (key: string, fallback: number) => {
      const parts = this.str(key).trim().match(/^([01]?\d|2[0-3]):([0-5]\d)\s*(AM|PM)?$/i);
      if (!parts) return fallback;
      let hour = Number(parts[1]);
      if (parts[3]) {
        if (hour < 1 || hour > 12 || key === "step") return fallback;
        hour = hour % 12 + (parts[3].toLowerCase() === "pm" ? 12 : 0);
      }
      return hour * 60 + Number(parts[2]);
    };
    const start = minutes("start", 540), end = minutes("end", 1080);
    const step = minutes("step", 30) || 30;
    const min = minutes("min-time", -1), max = minutes("max-time", 1440);
    const times: number[] = [];
    const format = this.str("format", "HH:mm");
    const valueFormat = this.str("value-format", format);
    for (let i = start; i <= end; i += step) times.push(i);
    if (this.has("include-end-time") && start <= end && times.at(-1) !== end) times.push(end);
    return times.map(value => {
      const date = new Date(2020, 0, 1, 0, value);
      return {
        label: printDate(date, format),
        value: printDate(date, valueFormat),
        disabled: value <= min || value >= max,
      };
    });
  }
}
define("time-select", TimeSelect, "format value-format start end min-time max-time include-end-time editable clear-icon prefix-icon effect popper-class popper-style empty-values value-on-clear aria-label tabindex id validate-event");

type PickerStyle = string | Record<string, string>;
type PickerClass = string | string[] | Record<string, boolean>;
type Channels = [number, number, number, number];
function classes(value: PickerClass) {
  if (typeof value === "string") return value;
  return (Array.isArray(value) ? value : Object.keys(value).filter(key => value[key])).join(" ");
}
function cssValue(value: PickerStyle) {
  return typeof value === "string" ? value : styleMap(value);
}
function hueColor(hue: number, s: number, v: number, alpha: number, hsl = false): Channels {
  const h = ((hue % 360) + 360) % 360 / 60;
  const c = (hsl ? 1 - Math.abs(v * 2 - 1) : v) * s;
  const x = c * (1 - Math.abs(h % 2 - 1));
  const offset = v - (hsl ? c / 2 : c);
  const [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h)]
    .map(channel => Math.round((channel + offset) * 255));
  return [r, g, b, alpha];
}
const names: Record<string, string> = {
  black: "#000000", white: "#ffffff", red: "#ff0000", lime: "#00ff00", blue: "#0000ff",
  green: "#008000", orange: "#ffa500", purple: "#800080", pink: "#ffc0cb", yellow: "#ffff00",
  gray: "#808080", silver: "#c0c0c0", navy: "#000080", teal: "#008080", aqua: "#00ffff",
  fuchsia: "#ff00ff", maroon: "#800000", olive: "#808000", transparent: "#00000000",
};
function parseColor(input: string): Channels | undefined {
  const raw = input.trim().toLowerCase();
  const text = Object.hasOwn(names, raw) ? names[raw] : raw;
  if (/^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/.test(text)) {
    const hex = text.length < 6 ? text.slice(1).replace(/./g, "$&$&") : text.slice(1);
    const at = (offset: number) => parseInt(hex.slice(offset, offset + 2), 16);
    return [at(0), at(2), at(4), hex.length === 8 ? at(6) : 255];
  }
  const match = text.match(/^(rgb|hsl|hsv)a?\((.+)\)$/);
  if (!match) return;
  const parts = match[2].trim().split(/(?:\s*[,/]\s*|\s+)/);
  if (parts.length < 3 || parts.length > 4 || parts.some(p => !/^-?\d*\.?\d+%?$/.test(p))) return;
  const [a, b, c, opacity] = parts.map(parseFloat);
  const alpha = opacity === undefined ? 255 :
    Math.round(255 * clamp(opacity / (parts[3].endsWith("%") ? 100 : 1), 0, 1));
  if (match[1] === "rgb") {
    const channel = (n: number, i: number) =>
      Math.round(clamp(parts[i].endsWith("%") ? n * 255 / 100 : n, 0, 255));
    return [channel(a, 0), channel(b, 1), channel(c, 2), alpha];
  }
  return hueColor(a, clamp(b, 0, 100) / 100, clamp(c, 0, 100) / 100, alpha, match[1] === "hsl");
}
function colorParts(channels: Channels) {
  const [r, g, b] = channels.map(n => n / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
  const h = delta === 0 ? 0 : max === r ? (g - b) / delta :
    max === g ? 2 + (b - r) / delta : 4 + (r - g) / delta;
  const l = (max + min) / 2;
  return { hue: Math.round(h * 60 + 360) % 360, l, v: max,
    sl: delta ? delta / (1 - Math.abs(2 * l - 1)) : 0, sv: max ? delta / max : 0 };
}
function colorText(channels: Channels, format: string, alpha: boolean) {
  const [r, g, b, a] = channels;
  if (["rgb", "prgb", "hsv", "hsl"].includes(format)) {
    const { hue, l, sl, sv, v } = colorParts(channels);
    const percent = (n: number) => Math.round(n * 1000) / 10 + "%";
    const parts = format === "hsv" ? [hue, percent(sv), percent(v)] :
      format === "hsl" ? [hue, percent(sl), percent(l)] :
      format === "prgb" ? [r, g, b].map(n => percent(n / 255)) : [r, g, b];
    if (alpha) parts.push(Math.round(a / 255 * 1000) / 1000);
    return (format === "prgb" ? "rgb" : format) + (alpha ? "a(" : "(") + parts.join(", ") + ")";
  }
  const showAlpha = format === "hex8" || format === "hex4" || (format === "hex" && alpha);
  const parts = (showAlpha ? channels : [r, g, b]).map(n => n.toString(16).padStart(2, "0"));
  if ((format === "hex3" || format === "hex4") && parts.every(p => p[0] === p[1]))
    return "#" + parts.map(p => p[0]).join("");
  const hex = "#" + parts.join("");
  if (format === "name") {
    if (alpha && a === 0) return "transparent";
    if (alpha && a < 255) return colorText(channels, "rgb", true);
    return Object.keys(names).find(key => names[key] === hex) ?? hex;
  }
  return hex;
}
class ColorPicker extends PopupElement {
  private lastHue = 0;
  private lastSaturation = 0;
  private draft?: string;
  private sourceValue?: unknown;
  private get immediate() {
    return this.localName === "csdn-color-picker-panel" || this.has("immediate");
  }
  get validateEvent() { return this.str("validate-event") !== "false"; }
  set validateEvent(value: boolean) { this.setAttribute("validate-event", String(value)); }
  get valueOnClear(): unknown { return this.read("value-on-clear", ""); }
  set valueOnClear(value: unknown) { this.write("value-on-clear", value); }
  get emptyValues(): unknown[] { return this.read("empty-values", ["", null, undefined]); }
  set emptyValues(value: unknown[]) { this.write("empty-values", value ?? []); }
  get popperStyle(): PickerStyle { return this.read("popper-style"); }
  set popperStyle(value: PickerStyle) { this.write("popper-style", value ?? ""); }
  get popperClass(): PickerClass { return this.read("popper-class"); }
  set popperClass(value: PickerClass) { this.write("popper-class", value ?? ""); }
  get hueSliderStyle(): PickerStyle { return this.read("hue-slider-style"); }
  set hueSliderStyle(value: PickerStyle) { this.write("hue-slider-style", value ?? ""); }
  get hueSliderClass(): PickerClass { return this.read("hue-slider-class"); }
  set hueSliderClass(value: PickerClass) { this.write("hue-slider-class", value ?? ""); }
  get predefine(): string[] {
    return this.read("predefine", ["#409eff", "#67c23a", "#e6a23c", "#f56c6c", "#6554c0", "#303133"]);
  }
  set predefine(colors: string[]) { this.write("predefine", colors ?? []); }
  private get empty() { return this.draft === undefined && this.emptyValues.includes(this.value); }
  get color() { return this.draft ?? (this.empty ? "#409eff" : String(this.value)); }
  get inputRef() { return (this.panel ?? this.shadowRoot)?.querySelector<HTMLInputElement>("input:not([type=range])"); }
  protected changed(name: string, value: string | null) {
    super.changed(name, value);
    if (!this.opened) return;
    if ((name === "value" || name === "model-value") && !Object.is(this.sourceValue, this.value))
      this.draft = undefined;
    if (this.draft && (name === "color-format" || name === "show-alpha")) {
      const channels = parseColor(this.draft);
      if (channels) this.draft = this.formatColor(channels);
    }
  }
  show() { super.show(); }
  focus(options?: FocusOptions) {
    const trigger = this.shadowRoot?.querySelector<HTMLButtonElement>(".swatch-trigger");
    (trigger ?? this.inputRef)?.focus(options);
  }
  hide() {
    if (this.opened && this.panel?.contains(this.shadowRoot?.activeElement ?? null))
      this.focus({ preventScroll: true });
    this.draft = undefined;
    super.hide();
  }
  disconnectedCallback() {
    this.draft = undefined;
    super.disconnectedCallback();
  }
  update() {
    if (this.inputRef) this.inputRef.value = this.color;
    this.refresh();
  }
  private formatColor(channels: Channels) {
    const alpha = this.has("show-alpha");
    return colorText(channels, this.str("color-format", alpha ? "rgb" : "hex"), alpha);
  }
  private applyColor(channels: Channels) {
    if (this.disabled || this.has("readonly")) return;
    const { hue, v, sv } = colorParts(channels);
    if (sv) this.lastHue = hue;
    if (v) this.lastSaturation = sv;
    const text = this.formatColor(channels);
    if (!this.immediate) {
      this.sourceValue = this.value;
      this.draft = text;
      this.refresh();
    }
    this.emit("active-change", text);
    if (this.immediate) this.commit(text);
  }
  private confirm() {
    if (this.disabled || this.has("readonly")) return;
    if (!this.immediate) {
      const pending = this.inputRef?.value.trim() ?? this.color;
      const channels = parseColor(pending);
      if (!pending || this.empty) {
        const value = this.valueOnClear;
        this.commit(typeof value === "function" ? value() : value);
      } else if (channels) this.commit(this.formatColor(channels));
    }
    this.hide();
  }
  private clear() {
    if (this.disabled || this.has("readonly")) return;
    const value = this.valueOnClear;
    this.commit(typeof value === "function" ? value() : value);
    this.emit("clear");
    this.hide();
  }
  protected styles = this.css(styles);
  protected view() {
    const alpha = this.has("show-alpha");
    const inline = this.localName === "csdn-color-picker-panel";
    const channels: Channels = parseColor(this.color) ?? [64, 158, 255, 255];
    const color = colorText(channels, "hex", alpha);
    const hsv = colorParts(channels);
    const hue = hsv.sv ? hsv.hue : this.lastHue;
    const sv = hsv.v ? hsv.sv : this.lastSaturation;
    const v = hsv.v;
    const label = this.str("aria-label", this.str("label", this.t("colorpicker.select", "选择颜色")));
    const disabled = this.disabled || this.has("readonly");
    const move = (saturation: number, brightness: number) => {
      if (disabled) return;
      // 黑色和灰色在 RGB 中丢失色相，恢复亮度或饱和度时仍应记住用户的选择。
      this.lastHue = hue;
      this.lastSaturation = clamp(saturation, 0, 1);
      this.applyColor(hueColor(hue, this.lastSaturation, clamp(brightness, 0, 1), channels[3]));
    };
    const point = (e: PointerEvent) => {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      if (rect.width && rect.height) move((e.clientX - rect.left) / rect.width, 1 - (e.clientY - rect.top) / rect.height);
    };
    const content = html`<div class="colors stack" @change=${(e: Event) => e.stopPropagation()}>
      <div class="saturation" tabindex=${disabled ? -1 : 0} role="slider"
        aria-label=${this.t("colorpicker.panel", "饱和度与明度")} aria-disabled=${disabled} aria-valuenow=${Math.round(sv * 100)}
        aria-valuetext="${this.t("colorpicker.saturation", "饱和度")} ${Math.round(sv * 100)}% ${this.t("colorpicker.brightness", "明度")} ${Math.round(v * 100)}%"
        style="--hue:${hue}"
        @pointerdown=${(e: PointerEvent) => {
          if (e.button !== 0 || disabled) return;
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          point(e);
        }}
        @pointermove=${(e: PointerEvent) => {
          if ((e.currentTarget as HTMLElement).hasPointerCapture?.(e.pointerId)) point(e);
        }}
        @keydown=${(e: KeyboardEvent) => {
          const step = e.shiftKey ? 0.1 : 0.01;
          if (e.key === "ArrowLeft") move(sv - step, v);
          else if (e.key === "ArrowRight") move(sv + step, v);
          else if (e.key === "ArrowUp") move(sv, v + step);
          else if (e.key === "ArrowDown") move(sv, v - step);
          else return;
          e.preventDefault();
        }}>
        <span style="left:${sv * 100}%;top:${(1 - v) * 100}%"></span>
      </div>
      <div class="row">
        <span class="swatch" style="background:${color}"></span>
        <input style="flex:1;min-width:0" aria-label=${this.t("colorpicker.value", "颜色值")} id=${inline && this.id ? this.id : nothing}
          .value=${this.color} ?disabled=${disabled}
          @input=${(e: Event) => e.stopPropagation()}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key !== "Enter" || e.isComposing) return;
            e.preventDefault();
            (e.target as HTMLInputElement).dispatchEvent(new Event("change"));
            if (!inline) this.confirm();
          }}
          @change=${(e: Event) => {
            e.stopPropagation();
            const input = e.target as HTMLInputElement;
            const value = parseColor(input.value);
            if (value) this.applyColor(value);
            else if (!input.value.trim()) {
              if (this.immediate) this.clear();
              else {
                this.sourceValue = this.value;
                this.draft = "";
                this.refresh();
              }
            }
            input.value = this.color;
          }} />
      </div>
      <label>${this.t("colorpicker.hue", "色相")}
        <input class="hue ${classes(this.hueSliderClass)}" type="range"
          style=${cssValue(this.hueSliderStyle)}
          min="0" max="359" .value=${String(hue)} ?disabled=${disabled}
          @input=${(e: Event) => {
            e.stopPropagation();
            this.lastHue = +(e.target as HTMLInputElement).value;
            this.applyColor(hueColor(this.lastHue, sv, v, channels[3]));
          }} />
        ${hue}°
      </label>
      ${channels.slice(0, alpha ? 4 : 3).map((value, i) => html`<label>${"RGBA"[i]}
        <input type="range" style="--channel:${["#ee5363", "#13a077", "#507be8", "#667085"][i]}"
          min="0" max="255" .value=${String(value)} ?disabled=${disabled}
          @input=${(e: Event) => {
            e.stopPropagation();
            channels[i] = +(e.target as HTMLInputElement).value;
            this.applyColor(channels);
          }} />${value}</label>`)}
      <div class="row">
        ${this.predefine.map(s => {
          const parsed = parseColor(s);
          if (!parsed) return nothing;
          const swatch = colorText(parsed, "hex", alpha);
          return html`<button style="background:${swatch}" aria-label=${s} type="button"
            ?disabled=${disabled} aria-pressed=${!this.empty && swatch === color}
            @click=${() => { this.applyColor(parsed); if (this.immediate) this.hide(); }}></button>`;
        })}
      </div>
      ${inline ? html`<slot name="footer"></slot>` : nothing}
    </div>`;
    if (inline) return content;
    return html`<button type="button" class="btn swatch-trigger" aria-label=${label} id=${this.id || nothing}
      tabindex=${this.str("tabindex", "0")} ?disabled=${disabled}
      aria-expanded=${this.opened} @click=${() => this.opened ? this.hide() : this.show()}>
      <span class="swatch" style="background:${this.empty ? "transparent" : color}"></span>${renderIcon("arrow-down", "14")}
    </button>${this.renderPanel ? html`<div class="popup palette ${classes(this.popperClass)}"
      style=${cssValue(this.popperStyle)} part="panel" role="dialog" aria-label=${label} popover="manual">
      ${content}
      <div class="palette-actions">
        ${this.str("clearable") === "false" ? nothing : html`<button type="button" class="btn"
          @click=${() => this.clear()}>${this.t("colorpicker.clear", "清空")}</button>`}
        ${this.immediate ? nothing : html`<button type="button" class="btn" @click=${() => this.hide()}>${this.t("colorpicker.cancel", "取消")}</button>`}
        <button type="button" class="btn primary" @click=${() => this.confirm()}>${this.immediate ? this.t("colorpicker.done", "完成") : this.t("colorpicker.confirm", "确定")}</button>
      </div>
    </div>` : nothing}`;
  }
}
for (const name of ["color-picker", "color-picker-panel"])
  define(name, class extends ColorPicker {}, "immediate persistent teleported append-to predefine show-alpha color-format popper-class popper-style hue-slider-class hue-slider-style empty-values value-on-clear aria-label tabindex border id validate-event");

declare global {
  interface HTMLElementTagNameMap {
    "csdn-calendar": Calendar;
    "csdn-time-select": TimeSelect;
    "csdn-color-picker": ColorPicker;
    "csdn-color-picker-panel": ColorPicker;
  }
}
