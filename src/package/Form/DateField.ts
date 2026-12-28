import { renderIcon } from "../../icons/lit";
import { styleMap } from "lit-html/directives/style-map.js";
import { html, nothing, dateKey, define } from "../../utils/CsdnElement";
import { getLocale, startOfWeek, translate, type Locale } from "../../utils/locale";
import { PopupElement } from "../../utils/PopupElement";
import styles from "./Pickers.css?inline";

const pad = (n: number) => String(n).padStart(2, "0");
const timeOf = (date: Date) => pad(date.getHours()) + ":" + pad(date.getMinutes());
const atNoon = (day: string) => new Date(day + "T12:00:00");
const offset = (date: Date) => (date.getDay() + 6) % 7;

const days = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

export function weekdays(locale: Locale, first = startOfWeek(locale)) {
  return days.map((_, i) => {
    const day = (first + i) % 7;
    return translate(locale, "datepicker.weeks." + days[day], "日一二三四五六"[day]);
  });
}

export function monthName(locale: Locale, index: number) {
  return translate(locale, "datepicker.months." + months[index], (index + 1) + " 月");
}

export function dayGrid(month: Date, cell: (date: Date, key: string) => ReturnType<typeof html>, weeks = false, locale = getLocale()) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = 1 - (first.getDay() + 7 - startOfWeek(locale)) % 7;
  return html`<div class="days ${weeks ? "with-weeks" : ""}">
    ${weeks ? html`<small>${translate(locale, "datepicker.week", "周")}</small>` : nothing}
    ${weekdays(locale).map((s) => html`<small>${s}</small>`)}
    ${Array.from({ length: 42 }, (_, i) => {
      const date = new Date(first.getFullYear(), first.getMonth(), start + i);
      const content = cell(date, dateKey(date));
      return weeks && !(i % 7) ? html`<small>${gridWeek(date, locale).slice(-2)}</small>${content}` : content;
    })}
  </div>`;
}

export type CalendarMove = "today" | "prev-month" | "next-month" | "prev-year" | "next-year";
export function shiftedDay(date: Date, key: CalendarMove) {
  if (key === "today") return new Date();
  const amount = key.endsWith("year") ? 12 : 1;
  // 先定位到目标月的最后一天，避免 31 日切到短月时越过目标月。
  const last = new Date(date);
  last.setMonth(date.getMonth() + (key.startsWith("prev") ? -amount : amount) + 1, 0);
  last.setDate(Math.min(date.getDate(), last.getDate()));
  return last;
}

export function validatedDateRange(start: Date, end: Date, weekStart = 0): [Date, Date][] {
  const dates: [Date, Date][] = [];
  if (!Number.isFinite(+start) || !Number.isFinite(+end) || start > end) return dates;
  const delta = (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth();
  if (delta > 1) return dates;
  const first = new Date(start), last = new Date(end);
  const column = (date: Date) => (date.getDay() + 7 - weekStart) % 7;
  first.setDate(first.getDate() - column(first));
  last.setDate(last.getDate() + 6 - column(last));
  let cursor = first;
  while (cursor <= last) {
    const boundary = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
    boundary.setDate(boundary.getDate() + 6 - column(boundary));
    dates.push([cursor, boundary < last ? boundary : last]);
    cursor = new Date(boundary);
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}

// ISO 周以周一为起点，第一周包含 1 月 4 日。
function weekStart(year: number, week: number) {
  const day = new Date(year, 0, 4, 12);
  day.setDate(4 - offset(day) + 7 * (week - 1));
  return day;
}
function weekKey(date: Date) {
  const thursday = new Date(date);
  thursday.setDate(date.getDate() + 3 - offset(date));
  const year = thursday.getFullYear();
  return year + "-W" + pad(1 + Math.floor((+thursday - +weekStart(year, 1)) / 604800000));
}
// 以每行的星期四确定 ISO 周号。切换首日后同一行仍对应同一个周值。
function gridWeek(date: Date, locale: Locale) {
  const first = startOfWeek(locale);
  const index = (date.getDay() + 7 - first) % 7;
  return weekKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() - index + (11 - first) % 7));
}
function valid(value: string, mode: string) {
  if (!value) return true;
  const time = /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/;
  if (mode === "time") return time.test(value);
  if (mode === "year") return /^[1-9]\d{3}$/.test(value);
  if (mode === "month") return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
  if (mode === "quarter") return /^\d{4}-Q[1-4]$/.test(value);
  if (mode === "week")
    return (
      /^\d{4}-W\d{2}$/.test(value) &&
      weekKey(weekStart(+value.slice(0, 4), +value.slice(6))) === value
    );
  const day = value.slice(0, 10);
  return (
    dateKey(atNoon(day)) === day &&
    (mode === "datetime" ? value[10] === "T" && time.test(value.slice(11)) : day === value)
  );
}

type DateInput = string | number | Date;
type InitialDate = DateInput | DateInput[];
type Shortcut = { text: string; value: InitialDate | (() => InitialDate) };
type DisabledHours = (role: string, other?: Date) => number[];
type DisabledMinutes = (hours: number, role: string, other?: Date) => number[];
type DisabledSeconds = (hours: number, minutes: number, role: string, other?: Date) => number[];
type DisabledDate = (date: Date) => boolean;
type CellClass = (date: Date) => string;
type CalendarPage = "days" | "months" | "years" | "quarters";
const tokens = /\[[^\]]*\]|YYYY|MM?|DD?|HH?|hh?|mm?|ss?|Q|A|a|./g;

export function printDate(date: Date, mask: string) {
  if (mask === "x") return String(+date);
  if (mask === "X") return String(Math.floor(+date / 1000));
  const M = date.getMonth() + 1, D = date.getDate(), H = date.getHours();
  const m = date.getMinutes(), s = date.getSeconds(), h = H % 12 || 12;
  const values: Record<string, string | number> = {
    YYYY: date.getFullYear(), M, MM: pad(M), D, DD: pad(D), Q: Math.ceil(M / 3),
    H, HH: pad(H), h, hh: pad(h), m, mm: pad(m), s, ss: pad(s),
    A: H < 12 ? "AM" : "PM", a: H < 12 ? "am" : "pm",
  };
  return mask.replace(tokens, token => String(values[token] ?? token.replace(/^\[|\]$/g, "")));
}

// 按格式逐段读取数字，拒绝自动进位的无效日期，如 2 月 30 日。
function parseDate(text: string, mask: string): Date | undefined {
  if (!mask || !text) return;
  if (mask === "x" || mask === "X") {
    if (/^-?\d+$/.test(text)) return new Date(+text * (mask === "X" ? 1000 : 1));
    return;
  }
  const values: Record<string, number> = {};
  for (const token of mask.match(tokens) ?? []) {
    const key = token[0];
    if ("YMDHhmsQ".includes(key) && token !== "Y") {
      const part = token.length === 1 ? text.match(/^\d{1,2}/)?.[0] : text.slice(0, token.length);
      if (!part || part.length < token.length || !/^\d+$/.test(part)) return;
      text = text.slice(part.length);
      values[key] = +part;
    } else if (key === "A" || key === "a") {
      if (!/^[ap]m/i.test(text)) return;
      values.pm = Number(text[0].toLowerCase() === "p");
      text = text.slice(2);
    } else {
      const literal = token.replace(/^\[|\]$/g, "");
      if (!text.startsWith(literal)) return;
      text = text.slice(literal.length);
    }
  }
  if (text) return;
  const { Y = new Date().getFullYear(), Q = 1, M = 3 * Q - 2, D = 1, h, m = 0, s = 0 } = values;
  if (h != null && (h < 1 || h > 12)) return;
  const H = h == null ? values.H ?? 0 : h % 12 + (values.pm ?? 0) * 12;
  const d = new Date(Y, M - 1, D, H, m, s);
  if (d.getFullYear() === Y && d.getMonth() + 1 === M && d.getDate() === D &&
      d.getHours() === H && d.getMinutes() === m && d.getSeconds() === s) return d;
}

class DateField extends PopupElement {
  protected styles = this.css(styles);
  protected inline = false;
  protected active = 0;
  protected cursor = new Date();
  private rightCursor = new Date();
  private rightPage: CalendarPage = "days";
  private pendingRange?: { start: string; previous: string[] };
  private hovered = "";
  private draft = "";
  private batch: string[] = [];
  private page: CalendarPage = "days";
  private callback<T>(key: string): T | undefined {
    const value = this.read(key);
    return typeof value === "function" ? value : undefined;
  }
  get disabledDate(): DisabledDate | undefined { return this.callback("disabled-date"); }
  get validateEvent() { return this.str("validate-event") !== "false"; }
  set validateEvent(value: boolean) { this.setAttribute("validate-event", String(value)); }
  set disabledDate(value: DisabledDate | undefined) { this.write("disabled-date", value); }
  get disabledHours(): DisabledHours | undefined { return this.callback("disabled-hours"); }
  set disabledHours(value: DisabledHours | undefined) { this.write("disabled-hours", value); }
  get disabledMinutes(): DisabledMinutes | undefined { return this.callback("disabled-minutes"); }
  set disabledMinutes(value: DisabledMinutes | undefined) { this.write("disabled-minutes", value); }
  get disabledSeconds(): DisabledSeconds | undefined { return this.callback("disabled-seconds"); }
  set disabledSeconds(value: DisabledSeconds | undefined) { this.write("disabled-seconds", value); }
  get cellClassName(): CellClass | undefined { return this.callback("cell-class-name"); }
  set cellClassName(value: CellClass | undefined) { this.write("cell-class-name", value); }
  get shortcuts(): Shortcut[] { return this.read("shortcuts", []); }
  set shortcuts(value: Shortcut[]) { this.write("shortcuts", value ?? []); }
  get defaultValue(): InitialDate { return this.read("default-value"); }
  set defaultValue(value: InitialDate) { this.write("default-value", value); }
  get defaultTime(): InitialDate { return this.read("default-time"); }
  set defaultTime(value: InitialDate) { this.write("default-time", value); }
  get popperStyle(): string | Record<string, string> { return this.read("popper-style"); }
  set popperStyle(value: string | Record<string, string>) { this.write("popper-style", value ?? ""); }
  get emptyValues(): unknown[] { return this.read("empty-values", []); }
  set emptyValues(value: unknown[]) { this.write("empty-values", value ?? []); }
  get valueOnClear(): unknown { return this.read("value-on-clear", this.range ? ["", ""] : this.many ? [] : ""); }
  set valueOnClear(value: unknown) { this.write("value-on-clear", value); }
  private get many() { return /^(dates|months|years|quarters)$/.test(this.str("type")); }
  private get footer() {
    return this.mode === "time" || this.str("show-footer", this.inline ? "false" : "true") !== "false";
  }
  private get confirm() {
    return this.mode === "time" || (this.footer && this.str("show-confirm", this.inline ? "false" : "true") !== "false");
  }
  private get saveOnBlur() {
    return this.mode === "time" && this.str("save-on-blur") !== "false";
  }
  private get mode() {
    if (this.localName === "csdn-time-picker") return "time";
    if (this.localName === "csdn-datetime-picker") return "datetime";
    return this.str("type").replace(/(range|s)$/, "") || "date";
  }
  private get range() {
    return (
      !this.many && (this.str("type").endsWith("range") || this.has("is-range"))
    );
  }
  private get modelValues() {
    const value = this.value;
    const list = Array.isArray(value) ? value : [];
    return (this.range ? [list[0], list[1]] : this.many ? list : [value])
      .map(v => this.emptyValues.includes(v) ? "" : this.normalizeValue(v, this.str("value-format")));
  }
  protected get values() {
    return this.pendingRange ? [this.pendingRange.start, ""] : this.modelValues;
  }
  private get dual() {
    return this.range && this.mode !== "time" && !this.has("single-panel");
  }
  private get initialPage(): CalendarPage {
    return this.mode === "year" ? "years" : this.mode === "month" ? "months" :
      this.mode === "quarter" ? "quarters" : "days";
  }
  private span(page: CalendarPage) {
    return page === "years" ? 120 : page === "days" ? 1 : 12;
  }
  // 用月份序号比较，年月、季度和十年视图也能共用相邻面板运算。
  private period(date: Date) {
    return Math.floor((date.getFullYear() * 12 + date.getMonth()) / this.span(this.initialPage));
  }
  private adjacent(date: Date, direction: number) {
    return new Date(date.getFullYear(), date.getMonth() + this.span(this.initialPage) * direction, 1);
  }
  private resetPanels() {
    this.page = this.rightPage = this.initialPage;
    if (!this.dual) return;
    const dates = this.values.map((value, i) => {
      const fallback = Array.isArray(this.defaultValue) ? this.defaultValue[i] : this.defaultValue;
      const key = value || this.normalizeValue(fallback);
      return key && valid(key, this.mode) ? this.asDate(key) : undefined;
    });
    const [start, end] = dates;
    if (this.has("unlink-panels") && start && end && this.period(start) < this.period(end)) {
      this.cursor = start;
      this.rightCursor = end;
    } else if (this.active && end && (!start || this.period(start) < this.period(end))) {
      this.rightCursor = end;
      this.cursor = this.adjacent(end, -1);
    } else {
      this.cursor = start ?? this.cursor;
      this.rightCursor = this.adjacent(this.cursor, 1);
    }
  }
  private movePanel(right: boolean, date: Date, page: CalendarPage) {
    if (right) {
      this.rightCursor = date;
      this.rightPage = page;
    } else {
      this.cursor = date;
      this.page = page;
    }
    if (this.dual && page === this.initialPage &&
        (!this.has("unlink-panels") || this.period(this.cursor) >= this.period(this.rightCursor))) {
      if (right) {
        this.page = this.initialPage;
        this.cursor = this.adjacent(date, -1);
      } else {
        this.rightPage = this.initialPage;
        this.rightCursor = this.adjacent(date, 1);
      }
    }
    this.hovered = "";
    this.refresh();
  }
  private get seconds() {
    return this.str("format").includes("s") || this.str("time-format").includes("s") ||
      this.str("value-format").includes("s") ||
      [this.value].flat().some(v => typeof v === "string" && /\d\d:\d\d:\d\d$/.test(v));
  }
  private normalizeValue(value: DateInput | undefined, mask = ""): string {
    if (value == null || value === "") return "";
    const date = value instanceof Date ? value : typeof value === "number" && !mask
      ? new Date(value) : parseDate(String(value), mask);
    if (date && Number.isFinite(+date)) return this.forDay(date);
    const raw = String(value).replace(" ", "T").replaceAll("/", "-");
    if (this.seconds && /^(?:\d{4}-\d\d-\d\dT)?\d\d:\d\d$/.test(raw)) return raw + ":00";
    return raw;
  }
  protected asDate(value: string) {
    const mode = this.mode;
    if (mode === "week") return weekStart(+value.slice(0, 4), +value.slice(6));
    if (mode === "quarter") return new Date(+value.slice(0, 4), 3 * (+value.slice(-1) - 1), 1);
    if (mode === "year" || mode === "month") return new Date(value + (mode === "year" ? "-01" : "") + "-01T00:00:00");
    if (mode === "time") return new Date(dateKey(new Date()) + "T" + value);
    return new Date(value + (mode === "datetime" ? "" : "T00:00:00"));
  }
  private output(value: string, index = 0) {
    if (!value) return "";
    const format = this.str("value-format");
    const date = this.asDate(value);
    if (format) return printDate(date, format);
    const previous = Array.isArray(this.value) ? this.value[index] ?? this.value[0] : this.value;
    if (previous instanceof Date) {
      if (this.mode === "time") date.setFullYear(previous.getFullYear(), previous.getMonth(), previous.getDate());
      return date;
    }
    if (typeof previous === "number") return +date;
    return value;
  }
  private limits(index = this.active) {
    const [from, to] = this.values;
    const min = this.normalizeValue(this.str("min"));
    const max = this.normalizeValue(this.str("max"));
    // 重新选择起点时允许跨过旧区间。日期区间在选定第二个端点后统一排序。
    if (this.range && this.mode !== "time" && (!index || this.pendingRange)) return { min, max };
    return {
      min: index && from && from > min ? from : min,
      max: this.range && !index && to && (!max || to < max) ? to : max,
    };
  }
  private periodDisabled(date: Date, months: number) {
    const blocked = this.disabledDate;
    if (!blocked) return false;
    const end = new Date(date.getFullYear(), date.getMonth() + months, 1);
    for (const day = new Date(date); day < end; day.setDate(day.getDate() + 1))
      if (!blocked(new Date(day))) return false;
    return true;
  }
  private dateBlocked(value: string) {
    if (this.mode === "time" || !this.disabledDate) return false;
    const date = this.asDate(value);
    const months = this.mode === "year" ? 12 : this.mode === "quarter" ? 3 : this.mode === "month" ? 1 : 0;
    return months ? this.periodDisabled(date, months) : this.disabledDate(date);
  }
  private allowed(value: string, index = this.active) {
    const { min, max } = this.limits(index);
    if (!value) return true;
    if ((min && value < min) || (max && value > max)) return false;
    if (this.dateBlocked(value)) return false;
    if (this.mode !== "time" && this.mode !== "datetime") return true;
    return !this.timeBlocked(value, index);
  }
  private timeBlocked(value: string, index = this.active, depth = 2) {
    if (!this.disabledHours && !this.disabledMinutes && !this.disabledSeconds) return false;
    const [h, m, s = 0] = value.split("T").at(-1)!.split(":").map(Number);
    const role = this.range ? (index ? "end" : "start") : "start";
    const other = this.range ? this.values[1 - index] : "";
    const compare = other ? this.asDate(other) : undefined;
    return this.disabledHours?.(role, compare)?.includes(h) ||
      (depth >= 1 && this.disabledMinutes?.(h, role, compare)?.includes(m)) ||
      (depth >= 2 && this.seconds && this.disabledSeconds?.(h, m, role, compare)?.includes(s));
  }
  private clampDraft(value: string) {
    const { min, max } = this.limits();
    return min && value < min ? min : max && value > max ? max : value;
  }
  protected forDay(date: Date) {
    const day = dateKey(date);
    const clock = timeOf(date) + (this.seconds ? ":" + pad(date.getSeconds()) : "");
    switch (this.mode) {
      case "time":
        return clock;
      case "datetime":
        return day + "T" + clock;
      case "quarter":
        return day.slice(0, 4) + "-Q" + Math.ceil((date.getMonth() + 1) / 3);
      case "year":
        return day.slice(0, 4);
      case "month":
        return day.slice(0, 7);
      case "week":
        return gridWeek(date, getLocale(this));
      default:
        return day;
    }
  }
  private get displayFormat() {
    if (this.hasAttribute("format")) return this.str("format");
    if (this.mode === "date") return this.str("date-format");
    if (this.mode === "time") return this.str("time-format");
    if (this.mode !== "datetime") return "";
    return this.str("date-format", "YYYY-MM-DD") + " " + this.str("time-format", this.seconds ? "HH:mm:ss" : "HH:mm");
  }
  private display(value: string) {
    const format = this.displayFormat;
    return value && format && valid(value, this.mode) ? printDate(this.asDate(value), format)
      : value.replace("T", " ");
  }
  private prepare(i: number) {
    this.active = i;
    const mode = this.mode;
    const value = this.values[i];
    const preferred = this.normalizeValue(Array.isArray(this.defaultValue) ? this.defaultValue[i] : this.defaultValue);
    const fallback =
      i && this.range && this.values[0] ? this.values[0] : valid(preferred, mode) ? preferred : "";
    this.draft = this.clampDraft(
      value && valid(value, mode) ? value : fallback || this.forDay(new Date()),
    );
    if (mode === "datetime" && !value) {
      const base = Array.isArray(this.defaultTime) ? this.defaultTime[i] : this.defaultTime;
      const time = base instanceof Date ? this.forDay(base).slice(11) : String(base || "00:00");
      if (time && valid(time, "time"))
        this.draft = this.clampDraft(this.normalizeValue(this.draft.slice(0, 11) + time));
    }
    if (this.dual && this.pendingRange) {
      // 选完起点时保留用户正在查看的两个月份。
      this.page = this.rightPage = this.initialPage;
    } else {
      this.cursor = this.asDate(this.draft);
      if (!Number.isFinite(+this.cursor)) this.cursor = new Date();
      this.resetPanels();
    }
    if (this.many) this.batch = this.values.filter(Boolean);
  }
  protected show(i = 0) {
    if (this.disabled || this.has("readonly")) return;
    if (this.opened && this.active === i) return;
    if (!i) this.discardRange();
    this.prepare(i);
    if (this.inline || this.opened) this.refresh();
    else super.show();
    this.centerTime();
  }
  private discardRange() {
    this.pendingRange = undefined;
    this.hovered = "";
  }
  private cancelEdit() {
    if (this.inline) {
      this.discardRange();
      this.prepare(0);
      this.refresh();
      this.centerTime();
    } else this.hide();
  }
  protected hide() {
    if (!this.inline) this.discardRange();
    super.hide();
  }
  private commitTimeOnBlur() {
    if (!this.opened || !this.saveOnBlur || this.disabled || this.has("readonly")) return;
    const value = this.values[this.active] ?? "";
    const input = this.shadowRoot?.querySelectorAll("input")[this.active];
    const displayed = this.display(this.allowed(this.draft) ? this.draft : value);
    if (input && input.value !== displayed) {
      this.edit(input, this.active, displayed);
      return;
    }
    if (this.draft && this.draft !== value && this.allowed(this.draft))
      this.save(this.draft, this.active, false);
  }
  blur() {
    this.commitTimeOnBlur();
    super.blur();
  }
  protected changed(name: string, value: string | null) {
    super.changed(name, value);
    if (["type", "is-range", "format", "value-format", "readonly", "disabled"].includes(name)) {
      this.discardRange();
      this.hide();
    }
    if (name === "single-panel" || name === "unlink-panels") {
      this.discardRange();
      if (this.opened || this.inline) this.prepare(0);
    }
    if (name === "value" || name === "model-value") {
      const pending = this.pendingRange;
      if (pending && this.modelValues.some((v, i) => v !== pending.previous[i])) this.discardRange();
    }
    if (this.inline && this.isConnected && [
      "type", "is-range", "format", "time-format", "value-format", "value", "model-value",
      "default-value", "default-time", "min", "max",
    ].includes(name)) this.prepare(this.range ? this.active : 0);
  }
  connectedCallback() {
    if (this.inline) this.prepare(0);
    if (this.localName === "csdn-time-picker") {
      // 外部点击先于原生 blur 发生，面板关闭前需要读取尚未确认的时间。
      const signal = this.signal;
      document.addEventListener("pointerdown", event => {
        if (!event.composedPath().includes(this)) this.commitTimeOnBlur();
      }, { capture: true, signal });
      this.addEventListener("focusout", () => this.commitTimeOnBlur(), { signal });
    }
    super.connectedCallback();
    if (this.inline) this.centerTime();
  }
  disconnectedCallback() {
    this.discardRange();
    super.disconnectedCallback();
  }
  private centerTime() {
    this.panel?.querySelectorAll<HTMLElement>(".time-list").forEach((list) => {
      const active = list.querySelector<HTMLElement>(".active");
      if (active) list.scrollTop = active.offsetTop - (list.clientHeight - active.offsetHeight) / 2;
    });
  }
  protected save(value: string, index = this.active, advance = true) {
    if (this.disabled || this.has("readonly") || !valid(value, this.mode) || !this.allowed(value, index)) return false;
    if (this.many) {
      this.batch = this.batch.includes(value) ? this.batch.filter(v => v !== value) : [...this.batch, value];
      if (!this.confirm)
        this.commit(this.batch.map((v, i) => this.output(v, i)));
      this.refresh();
      return true;
    }
    if (this.range) {
      if (this.mode !== "time" && advance && !index && value) {
        this.pendingRange = { start: value, previous: this.modelValues };
        this.emit("calendar-change", [this.asDate(value), null]);
        this.show(1);
        if (!this.inline) this.shadowRoot?.querySelectorAll("input")[1]?.focus({ preventScroll: true });
        return true;
      }
      const next = this.values.map((v, i) => i === index ? value : v);
      if (next[0] && next[1] && next[0] > next[1]) {
        if (!this.pendingRange) return false;
        next.reverse();
      }
      this.discardRange();
      this.commit(next.map((v, i) => this.output(v, i)));
      this.emit("calendar-change", next.map(v => v ? this.asDate(v) : null));
    } else this.commit(this.output(value));
    if (this.inline && value) this.emit("select", value);
    if (advance && this.range && !index && value) {
      if (!this.inline) this.shadowRoot?.querySelectorAll("input")[1]?.focus({ preventScroll: true });
      this.show(1);
    } else if (this.inline && this.range && index && advance) {
      this.prepare(0);
      this.refresh();
    } else this.hide();
    return true;
  }
  private shortcut(item: Shortcut) {
    const raw = typeof item.value === "function" ? item.value() : item.value;
    const list = (Array.isArray(raw) ? raw : [raw]).map(v => this.normalizeValue(v));
    if (!this.many && list.length !== (this.range ? 2 : 1)) return;
    if (this.range && list[0] > list[1]) return;
    const min = this.normalizeValue(this.str("min")), max = this.normalizeValue(this.str("max"));
    if (list.some((v, i) => !v || !valid(v, this.mode) || (min && v < min) || (max && v > max)
      || this.dateBlocked(v)
      || ((this.mode === "time" || this.mode === "datetime") && this.timeBlocked(v, i)))) return;
    const values = list.map((v, i) => this.output(v, i));
    this.discardRange();
    this.commit(this.many || this.range ? values : values[0]);
    if (this.range) this.emit("calendar-change", list.map(v => this.asDate(v)));
    this.hide();
  }
  private clear() {
    const value = this.valueOnClear;
    this.discardRange();
    this.hide();
    this.commit(typeof value === "function" ? value() : value);
    this.emit("clear");
  }
  private edit(input: HTMLInputElement, index: number, previous: string) {
    if (this.disabled || this.has("readonly") || this.str("editable") === "false" || this.many) {
      input.value = previous;
      return;
    }
    const text = input.value.trim();
    if (text === previous) return;
    if (!text && !this.range) return this.clear();
    if (!text && this.mode === "time") {
      input.value = previous;
      return;
    }
    if (!this.save(this.normalizeValue(text, this.displayFormat), index, false)) input.value = previous;
    else input.value = this.display(this.values[index] ?? "");
  }
  private selectDay(key: string) {
    if (this.mode !== "datetime") return this.save(key);
    this.draft = this.clampDraft(key + "T" + this.draft.slice(11));
    if (!this.dual) this.cursor = atNoon(key);
    // 日期时间区间先连续选两天，最后一次确认提交完整区间。
    if (!this.confirm || (this.range && this.active === 0)) this.save(this.draft);
    this.refresh();
    this.centerTime();
  }
  private moveFocus(event: KeyboardEvent, stepPanel: (date: Date) => void) {
    const button = event.target;
    if (!(button instanceof HTMLButtonElement) || !button.closest(".days, .periods")) return;
    const cells = Array.from(button.parentElement!.querySelectorAll("button"));
    const width = button.closest(".days") ? 7 : 3;
    const index = cells.indexOf(button);
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const first = index - index % width;
      const row = cells.slice(first, first + width).filter(cell => !cell.disabled);
      row.at(event.key === "Home" ? 0 : -1)?.focus();
      return;
    }
    if (button.dataset.day && (event.key === "PageUp" || event.key === "PageDown")) {
      event.preventDefault();
      const prev = event.key === "PageUp";
      const next = shiftedDay(atNoon(button.dataset.day), event.shiftKey
        ? prev ? "prev-year" : "next-year" : prev ? "prev-month" : "next-month");
      const key = dateKey(next);
      const { min, max } = this.limits();
      if (this.mode !== "week" && ((min && key < min.slice(0, 10)) || (max && key > max.slice(0, 10)))) return;
      if (this.disabledDate?.(next)) return;
      const container = button.closest(".pick-calendar")!;
      stepPanel(next);
      container.querySelector<HTMLButtonElement>('[data-day="' + key + '"]:enabled')?.focus();
      return;
    }
    const delta: Record<string, number> = {
      ArrowLeft: -1, ArrowRight: 1, ArrowUp: -width, ArrowDown: width,
    };
    const step = delta[event.key];
    if (!step) return;
    event.preventDefault();
    for (let i = index + step; cells[i]; i += step) {
      if (!cells[i].disabled) {
        cells[i].focus();
        break;
      }
    }
  }
  private preview(key: string) {
    if (this.pendingRange && key !== this.hovered) {
      this.hovered = key;
      this.refresh();
    }
  }
  private calendar(right = false) {
    const cursor = right ? this.rightCursor : this.cursor;
    const page = right ? this.rightPage : this.page;
    const year = cursor.getFullYear(), month = cursor.getMonth();
    const years = page === "years", months = page === "months", quarters = page === "quarters";
    const base = year - (year % 10);
    const unit = years ? "Decade" : months || quarters ? "Year" : "Month";
    const label = years ? "十年" : months || quarters ? "一年" : "个月";
    const locale = getLocale(this);
    const step = (target: Date) => {
      this.movePanel(right, target, page);
      const date = this.dual ? [new Date(this.cursor), new Date(this.rightCursor)] : new Date(target);
      this.emit("panel-change", this.inline ? dateKey(target) :
        { date, mode: page === "days" ? "month" : "year", view: page });
    };
    const switchPage = (view: CalendarPage) => this.movePanel(right, cursor, view);
    const { min, max } = this.limits();
    const [from, to] = this.values.map(v => v.slice(0, 10));
    const endpoint = (key: string) => this.range && (key === from || key === to);
    const inside = (key: string) => {
      const end = this.pendingRange ?
        this.hovered || (this.mode === "datetime" ? this.draft.slice(0, 10) : "") : to;
      return this.range && !!from && !!end && (from < end ? key > from && key < end : key > end && key < from);
    };
    const today = dateKey(new Date());
    const nav = (delta: number) => {
      const name = (delta < 0 ? "prev-" : "next-") + (years || months || quarters ? "year" : "month");
      const target = new Date(year, month + delta * this.span(page), 1);
      const overlap = this.dual && this.has("unlink-panels") && page === this.initialPage &&
        (right ? this.period(target) <= this.period(this.cursor) : this.period(target) >= this.period(this.rightCursor));
      return html`<button type="button" aria-label=${this.t((delta < 0 ? "datepicker.prev" : "datepicker.next") + unit, (delta < 0 ? "上" : "下") + label)}
        ?disabled=${overlap} @click=${() => step(target)}>
        <slot name=${name}>${renderIcon(delta < 0 ? "arrow-left" : "arrow-right", "17")}</slot>
      </button>`;
    };
    return html`<div class="pick-calendar" role="group" aria-label=${this.dual ? right ? this.t("datepicker.right", "右侧日期") : this.t("datepicker.left", "左侧日期") : this.t("datepicker.date", "日期")}
      @keydown=${(event: KeyboardEvent) => this.moveFocus(event, step)}>
      <header class="pick-heading">
        ${nav(-1)}
        <strong>${
          years
            ? this.t("datepicker.year", "{year} 年", { year: `${base} – ${base + 9}` })
            : html`
          <button type="button" @click=${() => switchPage("years")}>${this.t("datepicker.year", "{year} 年", { year })}</button>
          ${months || quarters ? nothing : html`<button type="button" @click=${() => switchPage("months")}>${monthName(locale, month)}</button>`}`
        }
        </strong>
        ${nav(1)}
      </header>
      ${
        years || months || quarters
          ? html`<div class="periods">
        ${Array.from({ length: years ? 10 : quarters ? 4 : 12 }, (_, i) => {
          const key = years ? String(base + i) : quarters ? year + "-Q" + (i + 1) : year + "-" + pad(i + 1);
          const final = this.mode === (years ? "year" : quarters ? "quarter" : "month");
          const selected = this.many ? this.batch.includes(key) : this.range && final ? endpoint(key) : this.draft.startsWith(key);
          const date = new Date(years ? base + i : year, years ? 0 : quarters ? i * 3 : i, 1);
          const disabled = final ? !this.allowed(key) : !!((min && key < min.slice(0, key.length)) ||
            (max && key > max.slice(0, key.length)) || this.periodDisabled(date, years ? 12 : 1));
          const renderText = years ? base + i : quarters ? this.t("datepicker.quarter", "第 {quarter} 季度", { quarter: i + 1 }) : monthName(locale, i);
          const current = today.startsWith(key);
          return html`<button type="button" class=${selected ? "active" : final && inside(key) ? "inside" : ""}
            aria-pressed=${selected} aria-label=${key}
            ?disabled=${disabled}
            @mouseenter=${() => final && this.preview(key)}
            @focus=${() => final && this.preview(key)}
            @click=${() => {
              if (final) return this.save(key);
              this.movePanel(right, new Date(years ? base + i : year, years ? month : i, 1),
                years ? (this.mode === "quarter" ? "quarters" : "months") : "days");
            }}>${this.scopedSlot("default", {
              date, text: years ? base + i : i, renderText, isCurrent: selected, disabled,
              type: current ? "today" : "normal", inRange: inside(key),
            }, renderText)}</button>`;
        })}
      </div>`
          : dayGrid(cursor, (date, day) => {
              if (this.dual && date.getMonth() !== month &&
                  this.period(date) === this.period(right ? this.cursor : this.rightCursor))
                return html`<button type="button" disabled aria-hidden="true" class="placeholder"></button>`;
              const key = this.mode === "week" ? gridWeek(date, locale) : day;
              const selected = this.many ? this.batch.includes(key) : this.range ?
                endpoint(key) || (this.mode === "datetime" && this.draft.startsWith(key)) : this.draft.startsWith(key);
              const disabled = !!((min && key < min.slice(0, 10)) || (max && key > max.slice(0, 10)) || this.disabledDate?.(new Date(date)));
              return html`<button type="button" data-day=${day} aria-label=${key} aria-pressed=${selected}
          class="${date.getMonth() !== month ? "muted" : ""} ${inside(key) ? "inside" : ""} ${day === today ? "today" : ""} ${selected ? "active" : ""} ${this.cellClassName?.(new Date(date)) ?? ""}"
          ?disabled=${disabled}
          @mouseenter=${() => this.preview(key)} @focus=${() => this.preview(key)}
          @click=${() => this.selectDay(key)}>${this.scopedSlot("default", {
            date: new Date(date), text: date.getDate(), isCurrent: selected, disabled, inRange: inside(key),
            type: date.getMonth() === month ? day === today ? "today" : "normal" : date < cursor ? "prev-month" : "next-month",
          }, date.getDate())}<slot name=${day}></slot></button>`;
            }, this.has("show-week-number"), locale)
      }
    </div>`;
  }
  private clock() {
    const parts = this.draft.split("T").at(-1)!.split(":");
    const prefix = this.mode === "datetime" ? this.draft.slice(0, 11) : "";
    const { min, max } = this.limits();
    const units = this.seconds ? [this.t("datepicker.hour", "时"), this.t("datepicker.minute", "分"), this.t("datepicker.second", "秒")] : [this.t("datepicker.hour", "时"), this.t("datepicker.minute", "分")];
    const meridiem = this.displayFormat.replace(/\[[^\]]*\]/g, "").match(/[Aa]/)?.[0];
    const clockText = (index: number, part: string) => {
      if (index || !meridiem) return part;
      const suffix = +part >= 12 ? "PM" : "AM";
      return pad(+part % 12 || 12) + " " + (meridiem === "a" ? suffix.toLowerCase() : suffix);
    };
    const choose = (next: string) => {
      this.draft = this.clampDraft(next);
      if (!this.confirm) {
        if (this.inline) this.save(this.draft, this.active, false);
        else if (this.allowed(this.draft)) {
          const next = this.range ? this.values.map((v, i) => i === this.active ? this.draft : v) : [this.draft];
          if (!this.range || !next[1] || next[0] <= next[1])
            this.commit(this.range ? next.map((v, i) => this.output(v, i)) : this.output(this.draft));
        }
      }
      this.refresh();
      this.centerTime();
    };
    const candidate = (index: number, n: string) => {
      const values = parts.map((v, i) => i === index ? n : v);
      const next = prefix + values.join(":");
      const low = prefix + values.map((v, i) => i > index ? "00" : v).join(":");
      const high = prefix + values.map((v, i) => i > index ? "59" : v).join(":");
      const blocked = !!((min && high < min) || (max && low > max) ||
        this.timeBlocked(next, this.active, index));
      return { next, blocked };
    };
    const arrow = (index: number, delta: number) => {
      const size = index ? 60 : 24;
      for (let i = 1; i < size; i++) {
        const { next, blocked } = candidate(index, pad((+parts[index] + delta * i + size) % size));
        if (!blocked) return choose(next);
      }
    };
    if (this.has("arrow-control")) {
      return html`<div class="clock arrows">
        ${units.map((unit, index) => html`<div>
          <button type="button" aria-label=${this.t("datepicker.increase", "增加{unit}", { unit })} @click=${() => arrow(index, 1)}>${renderIcon("arrow-up")}</button>
          <b>${clockText(index, parts[index])}</b><small>${unit}</small>
          <button type="button" aria-label=${this.t("datepicker.decrease", "减少{unit}", { unit })} @click=${() => arrow(index, -1)}>${renderIcon("arrow-down")}</button>
        </div>`)}
      </div>`;
    }
    return html`<div class="clock">
      ${units.map(
        (unit, index) => html`<div>
        <small>${unit}</small>
        <div class="time-list" role="listbox" aria-label=${unit}>
          ${Array.from({ length: index ? 60 : 24 }, (_, i) => {
            const n = pad(i);
            const selected = n === parts[index];
            const { next, blocked } = candidate(index, n);
            return html`<button type="button" role="option" aria-selected=${selected}
              tabindex=${selected ? 0 : -1} ?disabled=${blocked} class=${selected ? "active" : ""}
              @keydown=${(e: KeyboardEvent) => {
                if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
                e.preventDefault();
                const buttons = [
                  ...(
                    e.currentTarget as Element
                  ).parentElement!.querySelectorAll<HTMLButtonElement>("button:enabled"),
                ];
                const target =
                  buttons[
                    buttons.indexOf(e.currentTarget as HTMLButtonElement) +
                      (e.key === "ArrowDown" ? 1 : -1)
                  ];
                target?.click();
                target?.focus({ preventScroll: true });
              }}
              @click=${() => {
                choose(next);
              }}>${clockText(index, n)}</button>`;
          })}
        </div>
      </div>`,
      )}
    </div>`;
  }
  protected view() {
    const mode = this.mode;
    const hasTime = mode === "datetime" || mode === "time";
    const blocked = this.disabled || this.has("readonly");
    const values = this.values;
    const fields = values.map(value => this.display(value));
    if (this.opened && mode === "time" && this.allowed(this.draft))
      fields[this.active] = this.display(this.draft);
    const names = this.read("name");
    const ids = this.read("id");
    const labels = [this.str("start-placeholder", this.t("datepicker.start", "开始")), this.str("end-placeholder", this.t("datepicker.end", "结束"))];
    const now = this.forDay(new Date());
    const hint = this.str(
      "placeholder",
      mode === "time" ? this.t("datepicker.selectTime", "选择时间") : mode === "datetime" ? this.t("datepicker.selectDateTime", "选择日期时间") : this.t("datepicker.selectDate", "选择日期"),
    );
    const editor = html`<div class="field dates ${this.size} ${this.range ? "range" : ""}" aria-expanded=${this.opened}
      @click=${(e: MouseEvent) => {
        if (e.target === e.currentTarget) this.show();
      }}>
      ${this.inline ? nothing : html`<button type="button" class="trigger" aria-label=${this.t("datepicker.open", "打开选择面板")} ?disabled=${blocked}
        @click=${() => (this.opened ? this.hide() : this.show())}>${renderIcon(this.str("prefix-icon", mode === "time" ? "clock" : "calendar"), "17")}</button>`}
      ${(this.many ? [fields.join("、")] : fields).map(
        (value, i) => html`${i ? html`<span class="muted"><slot name="range-separator">${this.str("range-separator", this.t("datepicker.to", "至"))}</slot></span>` : nothing}
        <input type="text" role="combobox" autocomplete="off" aria-expanded=${this.opened && this.active === i}
          aria-haspopup="dialog" aria-label=${this.range ? labels[i] : this.str("aria-label", this.str("label", hint))}
          id=${(Array.isArray(ids) ? ids[i] : i && ids ? ids + "-end" : ids) || nothing}
          name=${(Array.isArray(names) ? names[i] : names) || nothing}
          tabindex=${this.num("tabindex", 0)} placeholder=${this.range ? labels[i] : hint}
          .value=${value} ?disabled=${this.disabled}
          ?readonly=${this.has("readonly") || this.str("editable") === "false" || this.many}
          class=${(this.opened || (this.inline && this.range)) && i === this.active ? "editing" : ""}
          @focus=${() => {
            if (this.str("automatic-dropdown") !== "false") this.show(i);
          }}
          @click=${() => this.show(i)}
          @keydown=${(e: KeyboardEvent) => {
            const input = e.target as HTMLInputElement;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              this.show(i);
              const panel = this.panel;
              const target = panel?.querySelector<HTMLButtonElement>(".active:enabled") ??
                panel?.querySelector<HTMLButtonElement>(".days button:enabled, .periods button:enabled, .clock button:enabled");
              target?.focus();
            } else if (e.key === "Enter" && !e.isComposing) {
              e.preventDefault();
              if (mode === "time" && this.opened && input.value === value) this.save(this.draft, i);
              else this.edit(input, i, value);
            } else if (e.key === "Escape") {
              this.cancelEdit();
              input.value = this.many ? this.values.map(v => this.display(v)).join("、") : this.display(this.values[i]);
            }
          }}
          @input=${(e: Event) => e.stopPropagation()}
          @change=${(e: Event) => {
            e.stopPropagation();
            const input = e.target as HTMLInputElement;
            if (mode === "time" && !this.saveOnBlur) {
              const time = this.normalizeValue(input.value.trim(), this.displayFormat);
              if (this.opened && time && valid(time, mode) && this.allowed(time, i)) {
                this.draft = time;
                this.refresh();
                this.centerTime();
              }
              input.value = this.opened ? this.display(this.draft) : value;
            } else this.edit(input, i, value);
          }}/>`,
      )}
      ${
        this.str("clearable") !== "false" && values.some(Boolean)
          ? html`<button type="button" aria-label=${this.t("datepicker.clear", "清空")} ?disabled=${blocked}
        @click=${() => this.clear()}>${renderIcon(this.str("clear-icon", "close"), "15")}</button>`
          : nothing
      }
    </div>`;
    const content = () => html`
      ${this.shortcuts.length ? html`<nav class="shortcuts">
        ${this.shortcuts.map(item => html`<button type="button" @click=${() => this.shortcut(item)}>${item.text}</button>`)}
      </nav>` : nothing}
      <div class="picker-body ${this.dual ? "dual" : ""}" @mouseleave=${() => this.preview("")}>
        ${mode === "time" ? nothing : this.calendar()}
        ${this.dual ? this.calendar(true) : nothing}
        ${hasTime ? this.clock() : nothing}
      </div>
      ${!this.footer ? nothing : html`<footer>
        ${hasTime && this.str("show-now") === "false" ? nothing :
          html`<button type="button" class="quick" ?disabled=${!this.allowed(now)} @click=${() => this.save(this.forDay(new Date()))}>${hasTime ? this.t("datepicker.now", "此刻") : this.t("datepicker.today", "今天")}</button>`}
        ${
          this.many
            ? html`<span class="muted">${this.t("datepicker.selected", "已选 {count} 项", { count: this.batch.length })}</span>
              ${!this.confirm ? nothing : html`<button type="button" class="btn primary" @click=${() => {
                this.commit(this.batch.map((v, i) => this.output(v, i)));
                this.hide();
              }}>${this.t("datepicker.confirm", "确定")}</button>`}`
            : hasTime && this.confirm
            ? html`<button type="button" @click=${() => this.cancelEdit()}>${this.t("datepicker.cancel", "取消")}</button>
          <button type="button" class="btn primary" ?disabled=${!this.allowed(this.draft)} @click=${() => this.save(this.draft)}>${this.t("datepicker.confirm", "确定")}</button>`
            : html`<span class="muted">${this.range ? (this.active ? this.t("datepicker.selectEnd", "选择结束") : this.t("datepicker.selectStart", "选择开始")) : this.draft}</span>`
        }
      </footer>`}`;
    if (this.inline) return html`<fieldset ?disabled=${blocked}
      class="picker inline-picker" part="panel" aria-label=${hint}>${editor}${content()}</fieldset>`;
    return html`${editor}${
      this.opened
        ? html`<div class="popup picker ${this.str("popper-class")}" popover="manual" part="panel" role="dialog" aria-label=${hint}
      style=${typeof this.popperStyle === "string" ? this.popperStyle : styleMap(this.popperStyle)}
      @mousedown=${(e: MouseEvent) => {
        if ((e.target as Element).closest("button")) e.preventDefault();
      }}>
      ${content()}
    </div>`
        : nothing
    }`;
  }
}
class DatePanel extends DateField {
  protected inline = true;
  get selectedDay() {
    const value = this.values[this.active];
    return value ? this.asDate(value) : new Date(this.cursor);
  }
  pickDay(day: Date | string | { toDate(): Date }) {
    const date = typeof day === "string" ? atNoon(day.slice(0, 10)) : day instanceof Date ? day : day.toDate();
    if (Number.isFinite(+date)) this.save(this.forDay(date));
  }
  calculateValidatedDateRange(start: Date, end: Date) {
    return validatedDateRange(start, end);
  }
  selectDate(key: CalendarMove) {
    if (this.disabled || this.has("readonly")) return;
    this.pickDay(shiftedDay(this.cursor, key));
    this.emit("panel-change", dateKey(this.cursor));
  }
}
const attributes = "is-range single-panel unlink-panels prefix-icon clear-icon default-value default-time format date-format time-format value-format " +
    "start-placeholder end-placeholder range-separator editable automatic-dropdown show-week-number show-footer show-confirm " +
    "shortcuts popper-class popper-style placement offset arrow-control tabindex aria-label empty-values value-on-clear " +
    "id validate-event show-now save-on-blur";
for (const name of ["date-picker", "datetime-picker", "time-picker"])
  define(name, class extends DateField {}, attributes);
define("date-picker-panel", DatePanel, attributes + " border");

declare global {
  interface HTMLElementTagNameMap {
    "csdn-date-picker": DateField;
    "csdn-date-picker-panel": DatePanel;
    "csdn-datetime-picker": DateField;
    "csdn-time-picker": DateField;
  }
}
