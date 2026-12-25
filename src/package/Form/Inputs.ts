import { renderIcon } from "../../icons/lit";
import { CvElement, html, define, clamp, nothing } from "../../utils/CvElement";
import { noChange } from "lit-html";
import { live } from "lit-html/directives/live.js";
import css from "./Fields.css?inline";
class Input extends CvElement {
  protected styles = this.css(css);
  private reveal = false;
  private composing = false;
  private observer?: ResizeObserver;
  get input() {
    return this.shadowRoot?.querySelector("input") ?? null;
  }
  get textarea() {
    return this.shadowRoot?.querySelector("textarea") ?? null;
  }
  get ref() {
    return this.input ?? this.textarea;
  }
  get textareaStyle() {
    return this.textarea?.style;
  }
  get isComposing() {
    return this.composing;
  }
  get passwordVisible() {
    return this.reveal;
  }
  get formatter(): ((value: string) => string) | undefined {
    return this.read("formatter", undefined);
  }
  set formatter(value: (value: string) => string) {
    this.write("formatter", value);
  }
  get parser(): ((value: string) => string) | undefined {
    return this.read("parser", undefined);
  }
  set parser(value: (value: string) => string) {
    this.write("parser", value);
  }
  get countGraphemes(): ((value: string) => number) | undefined {
    return this.read("count-graphemes", undefined);
  }
  set countGraphemes(value: (value: string) => number) {
    this.write("count-graphemes", value);
  }
  focus(opts?: FocusOptions) {
    this.ref?.focus(opts);
  }
  blur() {
    this.ref?.blur();
  }
  select() {
    this.ref?.select();
  }
  clear() {
    if (this.disabled || this.has("readonly")) return;
    this.commit("");
    this.emit("clear", "");
    this.focus();
  }
  connectedCallback() {
    super.connectedCallback();
    let lastWidth = -1;
    this.observer = new ResizeObserver(([entry]) => {
      if (lastWidth !== entry.contentRect.width) {
        lastWidth = entry.contentRect.width;
        this.resizeTextarea();
      }
    });
    this.observer.observe(this);
  }
  disconnectedCallback() {
    this.composing = false;
    this.observer?.disconnect();
    super.disconnectedCallback();
  }
  resizeTextarea() {
    const area = this.textarea;
    if (!area || !area.isConnected || !this.has("autosize")) return;
    const opts = this.read("autosize");
    const style = getComputedStyle(area);
    const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5;
    const border = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
    const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + border;
    const min = padding + Math.max(1, Number(opts?.minRows) || 1) * line;
    const max =
      padding + Math.max(Number(opts?.minRows) || 1, Number(opts?.maxRows) || Infinity) * line;
    area.style.height = "0px";
    const natural = area.scrollHeight + border;
    area.style.height = clamp(natural, min, max) + "px";
    area.style.overflowY = natural > max ? "auto" : "hidden";
  }
  private count(text: string) {
    return typeof this.countGraphemes === "function" ? this.countGraphemes(text) : text.length;
  }
  protected view() {
    const type = this.str("type", "text"),
      max = this.num("maxlength", 0);
    const value = String(this.value ?? "");
    const display = typeof this.formatter === "function" ? this.formatter(value) : value;
    const fieldValue = this.composing ? noChange : live(display);
    const syncValue = (event: Event) => {
      const field = event.currentTarget as HTMLInputElement | HTMLTextAreaElement;
      // 取消选词或浏览器在 compositionend 后补发相同的 input 时，无需重复回写。
      if (field.value === display) return;
      let raw = typeof this.parser === "function" ? this.parser(field.value) : field.value;
      if (max > 0 && this.count(raw) > max) {
        let count = 0;
        for (const letter of raw) {
          if (this.count(raw.slice(0, count + letter.length)) > max) break;
          count += letter.length;
        }
        raw = raw.slice(0, count);
      }
      const modifiers = this.read("model-modifiers", {});
      if (modifiers?.trim) raw = raw.trim();
      this.commit(
        modifiers?.number && raw !== "" && Number.isFinite(Number(raw)) ? Number(raw) : raw,
        false,
      );
    };
    const write = (event: InputEvent) => {
      event.stopPropagation();
      if (!this.composing && !event.isComposing) syncValue(event);
    };
    const done = (e: Event) => {
      e.stopPropagation();
      this.emit("change");
    };
    const start = () => {
      this.composing = true;
    };
    const end = (event: CompositionEvent) => {
      this.composing = false;
      // 部分输入法的最后一次 input 仍处在组词阶段，选词结束时直接读取完整内容。
      syncValue(event);
    };
    const placeholder = this.str("placeholder", "请输入");
    const label = this.str("aria-label", this.str("label", placeholder));
    const count = this.has("show-word-limit")
      ? html`<small class="count">${this.count(value)}${max ? "/" + max : ""}</small>`
      : nothing;
    const outer = this.str("word-limit-position") === "outside";
    const props = this.read("input-style");
    const style =
      props && typeof props === "object"
        ? Object.entries(props)
            .map(([k, v]) => k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()) + ":" + v)
            .join(";")
        : props;
    const limit =
      typeof this.countGraphemes === "function" || this.formatter ? nothing : max || nothing;
    if (type === "textarea") {
      queueMicrotask(() => this.resizeTextarea());
      return html`<textarea
        aria-label=${label} rows=${this.num("rows", 3)}
        name=${this.str("name") || nothing} form=${this.str("form") || nothing}
        maxlength=${limit} minlength=${this.str("minlength") || nothing}
        style="resize:${this.str("resize", "vertical")};${style}"
        ?disabled=${this.disabled} ?readonly=${this.has("readonly")} ?autofocus=${this.has("autofocus")}
        inputmode=${this.str("inputmode") || nothing} tabindex=${this.str("tabindex") || nothing}
        autocomplete=${this.str("autocomplete", "off")} placeholder=${placeholder}
        .value=${fieldValue} @compositionstart=${start} @compositionend=${end} @input=${write} @change=${done}></textarea>${count}`;
    }
    return html`<div class="field ${this.size}">
      <slot name="prepend"></slot>
      <slot name="prefix">${renderIcon(this.str("prefix-icon"))}</slot>
      <input
        type=${this.has("show-password") ? (this.reveal ? "text" : "password") : type}
        .value=${fieldValue} aria-label=${label} placeholder=${placeholder}
        name=${this.str("name") || nothing} form=${this.str("form") || nothing}
        inputmode=${this.str("inputmode") || nothing} tabindex=${this.str("tabindex") || nothing}
        maxlength=${limit} minlength=${this.str("minlength") || nothing}
        min=${this.str("min") || nothing} max=${this.str("max") || nothing} step=${this.str("step") || nothing}
        ?disabled=${this.disabled} ?readonly=${this.has("readonly")} ?autofocus=${this.has("autofocus")}
        style=${style || nothing} autocomplete=${this.str("autocomplete", "off")}
        @compositionstart=${start} @compositionend=${end} @input=${write} @change=${done}/>
      ${outer ? nothing : count}
      ${this.has("clearable") && value && !this.has("readonly") ? html`<button ?disabled=${this.disabled} aria-label="清空" @click=${() => this.clear()}>${renderIcon(this.str("clear-icon", "close"))}</button>` : nothing}
      ${
        this.has("show-password")
          ? html`<button aria-label=${this.reveal ? "隐藏密码" : "显示密码"}
        ?disabled=${this.disabled} @click=${() => {
          this.reveal = !this.reveal;
          this.refresh();
          this.focus();
        }}>
        <slot name="password-icon">${renderIcon(this.reveal ? "eye-off" : "eye", "17")}</slot></button>`
          : nothing
      }
      <slot name="suffix">${renderIcon(this.str("suffix-icon"))}</slot><slot name="append"></slot>
    </div>${outer ? count : nothing}`;
  }
}
define(
  "input",
  Input,
  "clear-icon rows maxlength minlength show-word-limit word-limit-position show-password autocomplete formatter parser model-modifiers prefix-icon suffix-icon count-graphemes autosize resize autofocus form inputmode tabindex input-style aria-label",
);
class NumberInput extends CvElement {
  protected styles = this.css(css);
  protected view() {
    const min = this.num("min", -Infinity),
      max = this.num("max", Infinity),
      step = this.num("step", 1),
      v = Number(this.value || 0);
    const precision = clamp(
      this.num(
        "precision",
        Math.max(String(step).split(".")[1]?.length ?? 0, String(v).split(".")[1]?.length ?? 0),
      ),
      0,
      15,
    );
    const set = (n: number) => {
      if (this.has("step-strictly") && step > 0) n = Math.round(n / step) * step;
      this.commit(Number(clamp(n, min, max).toFixed(precision)));
    };
    const control = (d: number) =>
      this.str("controls") !== "false"
        ? html`<button
            aria-label=${d < 0 ? "减少" : "增加"}
            ?disabled=${this.disabled || (d < 0 ? v <= min : v >= max)}
            @click=${() => set(v + d * step)}
          >
            ${renderIcon(d < 0 ? this.str("decrease-icon", "minus") : this.str("increase-icon", "plus"), "15")}
          </button>`
        : null;
    return html`<div class="field num ${this.size}">
      ${control(-1)}<slot name="prefix"></slot><input
        aria-label=${this.str("label", "数值")}
        type="number"
        .value=${live(v.toFixed(precision))}
        step=${step}
        min=${Number.isFinite(min) ? min : nothing}
        max=${Number.isFinite(max) ? max : nothing}
        ?disabled=${this.disabled}
        @input=${(e: Event) => e.stopPropagation()}
        @change=${(e: Event) => {
          e.stopPropagation();
          set(Number((e.target as HTMLInputElement).value));
          this.refresh();
        }}
      /><slot name="suffix"></slot>${control(1)}
    </div>`;
  }
}
define(
  "input-number",
  NumberInput,
  "precision controls step-strictly increase-icon decrease-icon controls-position",
);
class Tags extends CvElement {
  protected styles = this.css(css);
  protected view() {
    const values: string[] = Array.isArray(this.value) ? this.value : [];
    const remove = (i: number) => {
      this.commit(values.filter((_, j) => i !== j));
      this.emit("remove-tag", values[i]);
    };
    return html`<div class="field tags"><slot name="prefix"></slot>
      ${values.map(
        (text, i) =>
          html`<span class="pill"
            >${text}<button
              aria-label="移除 ${text}"
              ?disabled=${this.disabled}
              @click=${() => remove(i)}
            >
              ${renderIcon("close")}
            </button></span
          >`,
      )}
      <input
        aria-label="输入标签"
        placeholder=${this.str("placeholder", "回车添加")}
        ?disabled=${this.disabled}
        @input=${(e: Event) => e.stopPropagation()}
        @keydown=${(e: KeyboardEvent) => {
          const field = e.target as HTMLInputElement;
          const value = field.value.trim();
          if (
            !e.isComposing &&
            (e.key === this.str("trigger", "Enter") || e.key === this.str("separator"))
          ) {
            e.preventDefault();
            if (value && values.length < this.num("max", Infinity)) {
              this.commit([...values, value]);
              field.value = "";
              this.emit("add-tag", value);
            }
          }
          if (e.key === "Backspace" && !field.value && values.length) remove(values.length - 1);
        }}
      /><slot name="suffix"></slot>${this.has("clearable") && values.length ? html`<button aria-label="清空" ?disabled=${this.disabled} @click=${() => this.commit([])}>${renderIcon(this.str("clear-icon", "close"))}</button>` : nothing}
    </div>`;
  }
}
define("input-tag", Tags, "trigger separator clear-icon");
class OTP extends CvElement {
  protected styles = this.css(css);
  protected view() {
    const n = clamp(this.num("length", 6), 1, 20),
      v = String(this.value);
    const select = (i: number) => this.shadowRoot?.querySelectorAll("input")[i]?.select();
    const enter = (i: number, text: string) => {
      if (this.has("readonly")) return;
      const digits = text.replace(/\D/g, "");
      const next = (v.slice(0, i) + digits + v.slice(i + Math.max(1, digits.length))).slice(0, n);
      this.commit(next);
      select(Math.min(next.length, i + digits.length, n - 1));
      if (next.length === n) this.emit("finish", next);
    };
    return html`<div class="otp">
      ${Array.from(
        { length: n },
        (_, i) =>
          html`${i && i === Math.floor(n / 2) ? this.str("separator") : nothing}<input
            ?readonly=${this.has("readonly")}
            aria-label="第 ${i + 1} 位"
            inputmode="numeric"
            type=${this.has("mask") ? "password" : "text"}
            ?disabled=${this.disabled}
            .value=${live(v[i] ?? "")}
            @focus=${(e: Event) => (e.target as HTMLInputElement).select()}
            @paste=${(e: ClipboardEvent) => {
              e.preventDefault();
              enter(i, e.clipboardData?.getData("text") ?? "");
            }}
            @input=${(e: Event) => {
              e.stopPropagation();
              enter(i, (e.target as HTMLInputElement).value);
            }}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === "Backspace" && !v[i] && i > 0) {
                e.preventDefault();
                enter(i - 1, "");
              }
              if (e.key === "ArrowLeft") select(i - 1);
              if (e.key === "ArrowRight") select(i + 1);
            }}
          />`,
      )}
    </div>`;
  }
}
define("input-otp", OTP, "length mask separator");

declare global {
  interface HTMLElementTagNameMap {
    "cv-input": Input;
    "cv-input-number": NumberInput;
    "cv-input-tag": Tags;
    "cv-input-otp": OTP;
  }
}
