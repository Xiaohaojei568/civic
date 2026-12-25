import { renderIcon } from "../../icons/lit";
import { html, nothing, dateKey, define } from "../../utils/CvElement";
import { PopupElement } from "../../utils/PopupElement";
import styles from "./Pickers.css?inline";

const pad = (n: number) => String(n).padStart(2, "0");
const timeOf = (date: Date) => pad(date.getHours()) + ":" + pad(date.getMinutes());
const atNoon = (day: string) => new Date(day + "T12:00:00");
const offset = (date: Date) => (date.getDay() + 6) % 7;

export function dayGrid(month: Date, cell: (date: Date, key: string) => ReturnType<typeof html>) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = 1 - offset(first);
  return html`<div class="days">
    ${[..."一二三四五六日"].map((s) => html`<small>${s}</small>`)}
    ${Array.from({ length: 42 }, (_, i) => {
      const date = new Date(first.getFullYear(), first.getMonth(), start + i);
      return cell(date, dateKey(date));
    })}
  </div>`;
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
function valid(value: string, mode: string) {
  if (!value) return true;
  const time = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  if (mode === "time") return time.test(value);
  if (mode === "year") return /^[1-9]\d{3}$/.test(value);
  if (mode === "month") return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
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

class DateField extends PopupElement {
  protected styles = this.css(styles);
  private active = 0;
  private cursor = new Date();
  private draft = "";
  private page: "days" | "months" | "years" = "days";
  private get mode() {
    if (this.localName === "cv-time-picker") return "time";
    if (this.localName === "cv-datetime-picker") return "datetime";
    return this.str("type").replace(/range$/, "") || "date";
  }
  private get range() {
    return (
      this.str("type").includes("range") || this.has("is-range prefix-icon default-value format")
    );
  }
  private get values() {
    const value = this.value;
    return (this.range ? (Array.isArray(value) ? [value[0], value[1]] : ["", ""]) : [value]).map(
      (v) => String(v ?? "").replace(" ", "T"),
    );
  }
  private limits(index = this.active) {
    const [from, to] = this.values;
    const min = this.str("min").replace(" ", "T");
    const max = this.str("max").replace(" ", "T");
    return {
      min: index && from && from > min ? from : min,
      max: this.range && !index && to && (!max || to < max) ? to : max,
    };
  }
  private allowed(value: string, index = this.active) {
    const { min, max } = this.limits(index);
    return !value || ((!min || value >= min) && (!max || value <= max));
  }
  private clampDraft(value: string) {
    const { min, max } = this.limits();
    return min && value < min ? min : max && value > max ? max : value;
  }
  private forDay(date: Date) {
    const day = dateKey(date);
    switch (this.mode) {
      case "time":
        return timeOf(date);
      case "datetime":
        return day + "T" + timeOf(date);
      case "year":
        return day.slice(0, 4);
      case "month":
        return day.slice(0, 7);
      case "week":
        return weekKey(date);
      default:
        return day;
    }
  }
  private display(value: string) {
    return value.replace("T", " ").replaceAll("-", this.str("format").includes("/") ? "/" : "-");
  }
  private prepare(i: number) {
    this.active = i;
    const mode = this.mode;
    const value = this.values[i];
    const preferred = this.str("default-value");
    const fallback =
      i && this.range && this.values[0] ? this.values[0] : valid(preferred, mode) ? preferred : "";
    this.draft = this.clampDraft(
      value && valid(value, mode) ? value : fallback || this.forDay(new Date()),
    );
    const date = this.draft.slice(0, 10);
    this.cursor =
      mode === "week"
        ? weekStart(+date.slice(0, 4), +date.slice(6))
        : mode === "month"
          ? atNoon(date + "-01")
          : mode === "year"
            ? atNoon(date + "-01-01")
            : mode === "time"
              ? new Date()
              : atNoon(date);
    if (!Number.isFinite(+this.cursor)) this.cursor = new Date();
    this.page = mode === "year" ? "years" : mode === "month" ? "months" : "days";
  }
  protected show(i = 0) {
    if (this.disabled || this.has("readonly")) return;
    this.prepare(i);
    if (this.opened) this.refresh();
    else super.show();
    this.centerTime();
  }
  private centerTime() {
    this.panel?.querySelectorAll<HTMLElement>(".time-list").forEach((list) => {
      const active = list.querySelector<HTMLElement>(".active");
      if (active) list.scrollTop = active.offsetTop - (list.clientHeight - active.offsetHeight) / 2;
    });
  }
  private save(value: string, index = this.active, advance = true) {
    if (!valid(value, this.mode) || !this.allowed(value, index)) return false;
    this.commit(this.range ? this.values.map((v, i) => (i === index ? value : v)) : value);
    if (advance && this.range && !index && value) {
      this.shadowRoot?.querySelectorAll("input")[1]?.focus({ preventScroll: true });
      this.show(1);
    } else this.hide();
    return true;
  }
  private selectDay(key: string) {
    if (this.mode !== "datetime") return this.save(key);
    this.draft = this.clampDraft(key + "T" + this.draft.slice(11));
    this.cursor = atNoon(key);
    this.refresh();
    this.centerTime();
  }
  private calendar() {
    const year = this.cursor.getFullYear(),
      month = this.cursor.getMonth();
    const years = this.page === "years",
      months = this.page === "months";
    const base = year - (year % 10);
    const label = years ? "十年" : months ? "一年" : "个月";
    const step = (delta: number) => {
      this.cursor = new Date(year, month + delta * (years ? 120 : months ? 12 : 1), 1);
      this.refresh();
    };
    const switchPage = (page: typeof this.page) => {
      this.page = page;
      this.refresh();
    };
    const { min, max } = this.limits();
    const [from, to] = this.values;
    const today = dateKey(new Date());
    return html`<div class="pick-calendar">
      <div class="pick-heading">
        <button type="button" aria-label=${"上" + label} @click=${() => step(-1)}>${renderIcon("arrow-left", "17")}</button>
        <strong>${
          years
            ? `${base} – ${base + 9} 年`
            : html`
          <button type="button" @click=${() => switchPage("years")}>${year} 年</button>
          ${months ? nothing : html`<button type="button" @click=${() => switchPage("months")}>${month + 1} 月</button>`}`
        }
        </strong>
        <button type="button" aria-label=${"下" + label} @click=${() => step(1)}>${renderIcon("arrow-right", "17")}</button>
      </div>
      ${
        years || months
          ? html`<div class="periods">
        ${Array.from({ length: years ? 10 : 12 }, (_, i) => {
          const key = years ? String(base + i) : year + "-" + pad(i + 1);
          const final = this.mode === (years ? "year" : "month");
          return html`<button type="button" class=${this.draft.startsWith(key) ? "active" : ""}
            ?disabled=${!!((min && key < min.slice(0, key.length)) || (max && key > max.slice(0, key.length)))}
            @click=${() => {
              if (final) return this.save(key);
              this.cursor = new Date(years ? base + i : year, years ? month : i, 1);
              switchPage(years ? "months" : "days");
            }}>${years ? base + i : i + 1 + " 月"}</button>`;
        })}
      </div>`
          : dayGrid(this.cursor, (date, day) => {
              const key = this.mode === "week" ? weekKey(date) : day;
              const selected = this.draft.startsWith(key);
              const inside =
                this.range && from && to && key > from.slice(0, 10) && key < to.slice(0, 10);
              const endpoint =
                this.range && (key === from.slice(0, 10) || key === to?.slice(0, 10));
              return html`<button type="button" aria-label=${key} aria-pressed=${selected}
          class="${date.getMonth() !== month ? "muted" : ""} ${inside ? "inside" : ""} ${day === today ? "today" : ""} ${selected || endpoint ? "active" : ""}"
          ?disabled=${!!((min && key < min.slice(0, 10)) || (max && key > max.slice(0, 10)))}
          @click=${() => this.selectDay(key)}>${date.getDate()}<slot name=${day}></slot></button>`;
            })
      }
    </div>`;
  }
  private clock() {
    const time = this.draft.slice(-5);
    const prefix = this.mode === "datetime" ? this.draft.slice(0, 11) : "";
    const { min, max } = this.limits();
    return html`<div class="clock">
      ${["时", "分"].map(
        (unit, index) => html`<div>
        <small>${unit}</small>
        <div class="time-list" role="listbox" aria-label=${unit}>
          ${Array.from({ length: index ? 60 : 24 }, (_, i) => {
            const n = pad(i);
            const selected = n === time.split(":")[index];
            const next = prefix + (index ? time.slice(0, 3) + n : n + time.slice(2));
            const blocked = index
              ? !this.allowed(next)
              : !!((min && prefix + n + ":59" < min) || (max && prefix + n + ":00" > max));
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
                this.draft = this.clampDraft(next);
                this.refresh();
                this.centerTime();
              }}>${n}</button>`;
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
    const now = this.forDay(new Date());
    const hint = this.str(
      "placeholder",
      mode === "time" ? "选择时间" : mode === "datetime" ? "选择日期时间" : "选择日期",
    );
    return html`<div class="field dates ${this.size} ${this.range ? "range" : ""}" aria-expanded=${this.opened}
      @click=${(e: MouseEvent) => {
        if (e.target === e.currentTarget) this.show();
      }}>
      <button type="button" class="trigger" aria-label="打开选择面板" ?disabled=${blocked}
        @click=${() => (this.opened ? this.hide() : this.show())}>${renderIcon(this.str("prefix-icon", mode === "time" ? "clock" : "calendar"), "17")}</button>
      ${values.map(
        (value, i) => html`${i ? html`<span class="muted">至</span>` : nothing}
        <input type="text" role="combobox" autocomplete="off" aria-expanded=${this.opened && this.active === i}
          aria-haspopup="dialog" aria-label=${this.range ? (i ? "结束" : "开始") : this.str("label", hint)}
          placeholder=${this.range ? (i ? "结束" : "开始") : hint}
          .value=${this.display(value)} ?disabled=${this.disabled} ?readonly=${this.has("readonly")}
          class=${this.opened && i === this.active ? "editing" : ""}
          @click=${() => this.show(i)}
          @keydown=${(e: KeyboardEvent) => {
            const input = e.target as HTMLInputElement;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              this.show(i);
              this.panel
                ?.querySelector<HTMLButtonElement>(
                  ".active:enabled, .days button:enabled, .periods button:enabled",
                )
                ?.focus();
            } else if (e.key === "Enter") {
              e.preventDefault();
              if (!this.save(input.value.trim().replaceAll("/", "-").replace(" ", "T"), i, false))
                input.value = this.display(value);
            } else if (e.key === "Escape") input.value = this.display(value);
          }}
          @input=${(e: Event) => e.stopPropagation()}
          @change=${(e: Event) => {
            e.stopPropagation();
            const input = e.target as HTMLInputElement;
            if (!this.save(input.value.trim().replaceAll("/", "-").replace(" ", "T"), i, false))
              input.value = this.display(value);
          }}/>`,
      )}
      ${
        this.has("clearable") && values.some(Boolean)
          ? html`<button type="button" aria-label="清空" ?disabled=${blocked}
        @click=${() => {
          this.hide();
          this.commit(this.range ? ["", ""] : "");
          this.emit("clear");
        }}>${renderIcon("close", "15")}</button>`
          : nothing
      }
    </div>
    ${
      this.opened
        ? html`<div class="popup picker" popover="manual" part="panel" role="dialog" aria-label=${hint}
      @mousedown=${(e: MouseEvent) => {
        if ((e.target as Element).closest("button")) e.preventDefault();
      }}>
      <div class="picker-body">
        ${mode === "time" ? nothing : this.calendar()}
        ${hasTime ? this.clock() : nothing}
      </div>
      <footer>
        <button type="button" class="quick" ?disabled=${!this.allowed(now)} @click=${() => this.save(this.forDay(new Date()))}>${hasTime ? "此刻" : "今天"}</button>
        ${
          hasTime
            ? html`<button type="button" @click=${() => this.hide()}>取消</button>
          <button type="button" class="btn primary" @click=${() => this.save(this.draft)}>确定</button>`
            : html`<span class="muted">${this.range ? (this.active ? "选择结束" : "选择开始") : this.draft}</span>`
        }
      </footer>
    </div>`
        : nothing
    }`;
  }
}
for (const name of ["date-picker", "datetime-picker", "time-picker"])
  define(name, class extends DateField {}, "is-range");

declare global {
  interface HTMLElementTagNameMap {
    "cv-date-picker": DateField;
    "cv-datetime-picker": DateField;
    "cv-time-picker": DateField;
  }
}
