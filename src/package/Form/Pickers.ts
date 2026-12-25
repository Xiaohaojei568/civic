import { PopupElement } from "../../utils/PopupElement";
import { dayGrid } from "./DateField";
import { Select } from "./Select";
import { renderIcon } from "../../icons/lit";
import { CvElement, html, define, dateKey, clamp, nothing } from "../../utils/CvElement";
import styles from "./Pickers.css?inline";

class Calendar extends CvElement {
  protected styles = this.css(styles);
  private month = new Date();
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
    return !this.disabled && key >= this.str("min") && key <= (this.str("max") || "9999-12-31");
  }
  selectDate(key: string) {
    if (this.disabled || (key === "today" && !this.selectable(dateKey(new Date())))) return;
    const d = this.month;
    if (key === "today") {
      this.month = new Date();
      this.commit(dateKey(this.month));
    } else
      this.month = new Date(d.getFullYear(), d.getMonth() + (key === "prev-month" ? -1 : 1), 1);
    this.emit("panel-change", dateKey(this.month));
    this.refresh();
  }
  protected view() {
    const year = this.month.getFullYear(),
      m = this.month.getMonth();
    const today = dateKey(new Date());
    return html`<section class="calendar">
      <header>
        <strong>${year} 年 ${m + 1} 月</strong>
        <div class="row">
          <button aria-label="上个月" ?disabled=${this.disabled} @click=${() => this.selectDate("prev-month")}>
            ${renderIcon("arrow-left")}</button
          ><button ?disabled=${!this.selectable(today)} @click=${() => this.selectDate("today")}>今天</button
          ><button aria-label="下个月" ?disabled=${this.disabled} @click=${() => this.selectDate("next-month")}>
            ${renderIcon("arrow-right")}
          </button>
        </div>
      </header>
      ${dayGrid(this.month, (d, key) => {
        const active = key === this.selected;
        return html`<button
            class="${active ? "active" : ""} ${d.getMonth() !== m ? "muted" : ""} ${
              key === today ? "today" : ""
            }"
            aria-label=${key}
            aria-pressed=${active}
            ?disabled=${!this.selectable(key)}
            @click=${() => {
              this.month = d;
              this.commit(key);
              this.emit("select", key);
            }}
          >
            ${d.getDate()}<slot name=${key}></slot>
          </button>`;
      })}
    </section>`;
  }
}
define("calendar", Calendar);
define("date-picker-panel", class extends Calendar {});
class TimeSelect extends Select {
  get items() {
    const minutes = (s: string) => {
      const [h, m] = s.split(":").map(Number);
      return h * 60 + m;
    };
    const start = clamp(minutes(this.str("start", "09:00")), 0, 1439),
      end = Math.min(1439, minutes(this.str("end", "18:00"))),
      step = Math.max(1, minutes(this.str("step", "00:30")));
    const times = [];
    for (let i = start; i <= end; i += step)
      times.push(
        `${String(Math.floor(i / 60)).padStart(2, "0")}:${String(i % 60).padStart(2, "0")}`,
      );
    return times.map((t) => ({
      label:
        this.str("format") === "hh:mm A"
          ? String(Number(t.slice(0, 2)) % 12 || 12).padStart(2, "0") +
            t.slice(2) +
            (t < "12:00" ? " AM" : " PM")
          : t,
      value: t,
      disabled: t < this.str("min-time") || t > this.str("max-time", "23:59"),
    }));
  }
}
define("time-select", TimeSelect, "format start end min-time max-time");
class ColorPicker extends PopupElement {
  protected styles = this.css(styles);
  protected view() {
    const alpha = this.has("show-alpha");
    const valid = (s: string) => /^#[a-f0-9]{6}$/i.test(s) || (alpha && /^#[a-f0-9]{8}$/i.test(s));
    const color = valid(this.value) ? String(this.value) : "#409eff";
    const choices = this.read("predefine", [
      "#409eff",
      "#67c23a",
      "#e6a23c",
      "#f56c6c",
      "#6554c0",
      "#303133",
    ]);
    const inline = this.localName === "cv-color-picker-panel";
    const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
    if (alpha) rgb.push(parseInt(color.slice(7) || "ff", 16));
    const content = html`<div class="colors stack">
      <div class="row">
        <span class="swatch" style="background:${color}"></span>
        <input
          style="flex:1"
          aria-label="十六进制颜色"
          .value=${color}
          ?disabled=${this.disabled}
          @change=${(e: Event) => {
            e.stopPropagation();
            const s = (e.target as HTMLInputElement).value;
            if (valid(s)) this.commit(s);
            else (e.target as HTMLInputElement).value = color;
          }}
        />
      </div>
      ${rgb.map(
        (v, i) =>
          html`<label
            >${"RGBA"[i]}
            <input
              type="range"
              style="--channel:${["#ee5363", "#13a077", "#507be8", "#667085"][i]}"
              min="0"
              max="255"
              .value=${String(v)}
              ?disabled=${this.disabled}
              @input=${(e: Event) => {
                e.stopPropagation();
                rgb[i] = +(e.target as HTMLInputElement).value;
                this.commit("#" + rgb.map((n) => n.toString(16).padStart(2, "0")).join(""));
              }}
            />${v}</label
          >`,
      )}
      <div class="row">
        ${choices.map(
          (s: string) =>
            html`<button
              style="background:${s}"
              aria-label=${s}
              ?disabled=${this.disabled}
              aria-pressed=${s === color}
              @click=${() => {
                this.commit(s);
                this.hide();
              }}
            ></button>`,
        )}
      </div>
    </div>`;
    if (inline) return content;
    return html`<button type="button" class="btn swatch-trigger" aria-label="选择颜色"
      ?disabled=${this.disabled} aria-expanded=${this.opened} @click=${() => (this.opened ? this.hide() : this.show())}>
      <span class="swatch" style="background:${color}"></span>${renderIcon("arrow-down", "14")}
    </button>${
      this.opened
        ? html`<div class="popup palette" part="panel" role="dialog" aria-label="选择颜色" popover="manual">
      ${content}
      <button class="btn primary" @click=${() => this.hide()}>完成</button>
    </div>`
        : nothing
    }`;
  }
}
for (const name of ["color-picker", "color-picker-panel"])
  define(name, class extends ColorPicker {}, "predefine show-alpha");

declare global {
  interface HTMLElementTagNameMap {
    "cv-calendar": Calendar;
    "cv-date-picker-panel": Calendar;
    "cv-time-select": TimeSelect;
    "cv-color-picker": ColorPicker;
    "cv-color-picker-panel": ColorPicker;
  }
}
