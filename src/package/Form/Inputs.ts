import { renderIcon } from "../../icons/lit";
import { CsdnElement, html, define, clamp, nothing } from "../../utils/CsdnElement";
import { noChange } from "lit-html";
import { live } from "lit-html/directives/live.js";
import css from "./Fields.css?inline";
class Input extends CsdnElement {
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
      if (max > 0 && this.count(raw) > max && this.count(raw) >= this.count(value)) {
        // 从插入点向前收回本次多输入的字符，保留光标右侧原有文本。
        const caret = raw === field.value ? field.selectionStart ?? raw.length : raw.length;
        let before = raw.slice(0, caret);
        const after = raw.slice(caret);
        if (this.count(value) > max) {
          field.value = display;
          if (field.selectionStart != null) field.setSelectionRange(caret - raw.length + value.length, caret - raw.length + value.length);
          return;
        }
        const units = typeof Intl.Segmenter === "function"
          ? Array.from(new Intl.Segmenter().segment(before), item => item.segment) : [...before];
        let low = 0, high = units.length;
        while (low < high) {
          const mid = Math.ceil((low + high) / 2);
          if (this.count(units.slice(0, mid).join("") + after) <= max) low = mid;
          else high = mid - 1;
        }
        before = units.slice(0, low).join("");
        raw = before + after;
        if (!this.formatter) {
          field.value = raw;
          if (field.selectionStart != null) field.setSelectionRange(before.length, before.length);
        }
        if (raw === value) return;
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
    const placeholder = this.str("placeholder", this.t("input.placeholder", "请输入"));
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
      ${this.has("clearable") && value && !this.has("readonly") ? html`<button ?disabled=${this.disabled} aria-label=${this.t("input.clear", "清空")} @click=${() => this.clear()}>${renderIcon(this.str("clear-icon", "close"))}</button>` : nothing}
      ${
        this.has("show-password")
          ? html`<button aria-label=${this.reveal ? this.t("input.hidePassword", "隐藏密码") : this.t("input.showPassword", "显示密码")}
        ?disabled=${this.disabled} @click=${() => {
          this.reveal = !this.reveal;
          this.refresh();
          this.focus();
        }}>
        <slot name="password-icon">${this.scopedSlot("password-icon", { visible: this.reveal },
          renderIcon(this.reveal ? "eye-off" : "eye", "17"))}</slot></button>`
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
abstract class InputGroup extends CsdnElement {
  get inputRefs() { return Array.from(this.shadowRoot?.querySelectorAll("input") ?? []); }
  focus(options?: FocusOptions | number) {
    const index = typeof options === "number" ? options : 0;
    this.inputRefs[index]?.focus(typeof options === "number" ? undefined : options);
  }
  blur() {
    const active = this.shadowRoot?.activeElement;
    if (active instanceof HTMLElement) active.blur();
  }
}
class NumberInput extends InputGroup {
  private draft?: string;
  get formatter(): ((value: number) => string) | undefined { return this.read("formatter", undefined); }
  set formatter(fn: (value: number) => string) { this.write("formatter", fn); }
  parser?: (value: string) => string | number;
  get valueOnClear() { return this.read("value-on-clear", null); }
  set valueOnClear(value: number | "min" | "max" | null) { this.write("value-on-clear", value); }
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
    const publish = (value: number | null, typing: boolean) => {
      const editing = this.draft !== undefined;
      if (!typing) this.draft = undefined;
      if (!typing && editing && Object.is(this.value, value)) this.emit("change", value);
      else this.commit(value, !typing);
    };
    const set = (n: number, typing = false) => {
      if (!Number.isFinite(n) || this.has("readonly")) return;
      if (this.has("step-strictly") && step > 0) n = Math.round(Number((n / step).toPrecision(15))) * step;
      const digits = !this.hasAttribute("precision") && !this.has("step-strictly") && typing
        ? Math.max(precision, Math.min(15, String(n).split(".")[1]?.length ?? 0)) : precision;
      publish(Number(clamp(n, min, max).toFixed(digits)), typing);
    };
    const control = (d: number) =>
      this.str("controls") !== "false"
        ? html`<button
            aria-label=${d < 0 ? this.t("input.decrease", "减少") : this.t("input.increase", "增加")}
            ?disabled=${this.disabled || this.has("readonly") || (d < 0 ? v <= min : v >= max)}
            @click=${() => set(v + d * step)}
          >
            <slot name=${d < 0 ? "decrease-icon" : "increase-icon"}>${renderIcon(d < 0 ? this.str("decrease-icon", "minus") : this.str("increase-icon", "plus"), "15")}</slot>
          </button>`
        : null;
    return html`<div class="field num ${this.size}">
      ${control(-1)}<slot name="prefix"></slot><input
        aria-label=${this.str("aria-label", this.str("label", this.t("input.number", "数值")))}
        type=${this.formatter ? "text" : "number"}
        inputmode=${this.str("inputmode", "decimal")}
        .value=${live(this.draft ?? (this.value == null ? "" : this.formatter ? this.formatter(v) : v.toFixed(precision)))}
        placeholder=${this.str("placeholder")}
        style="text-align:${this.str("align", "center")}"
        tabindex=${this.num("tabindex", 0)}
        ?readonly=${this.has("readonly")}
        @keydown=${(e: KeyboardEvent) => {
          if (e.isComposing || this.has("readonly")) return;
          if (this.has("disabled-scientific") && /^[eE]$/.test(e.key)) e.preventDefault();
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            set(v + (e.key === "ArrowUp" ? step : -step));
          }
        }}
        step=${step}
        min=${Number.isFinite(min) ? min : nothing}
        max=${Number.isFinite(max) ? max : nothing}
        ?disabled=${this.disabled}
        @input=${(e: InputEvent) => {
          e.stopPropagation();
          if (e.isComposing || this.disabled || this.has("readonly")) return;
          const raw = (e.target as HTMLInputElement).value;
          this.draft = raw;
          if (!raw.trim()) publish(null, true);
          else if (!this.has("disabled-scientific") || !/[eE]/.test(raw))
            set(Number(this.parser ? this.parser(raw) : raw), true);
        }}
        @blur=${() => { this.draft = undefined; this.refresh(); }}
        @change=${(e: Event) => {
          e.stopPropagation();
          const raw = (e.target as HTMLInputElement).value.trim();
          if (!raw) {
            const fallback = this.valueOnClear;
            const n = fallback === "min" ? min : fallback === "max" ? max : fallback;
            if (n == null || !Number.isFinite(+n)) publish(null, false);
            else set(+n);
          } else if (!this.has("disabled-scientific") || !/[eE]/.test(raw))
            set(Number(this.parser ? this.parser(raw) : raw));
          this.draft = undefined;
          this.refresh();
        }}
      /><slot name="suffix"></slot>${control(1)}
    </div>`;
  }
}
define(
  "input-number",
  NumberInput,
  "precision controls step-strictly increase-icon decrease-icon controls-position disabled-scientific align value-on-clear tabindex aria-label inputmode",
);
class Tags extends InputGroup {
  private dragging = -1;
  get delimiter(): string | RegExp { return this.read("delimiter"); }
  set delimiter(value: string | RegExp) { this.write("delimiter", value ?? ""); }
  protected styles = this.css(css);
  protected view() {
    const values: string[] = Array.isArray(this.value) ? this.value : [];
    const limit = this.has("collapse-tags") ? Math.max(1, this.num("max-collapse-tags", 1)) : Infinity;
    const add = (field: HTMLInputElement, text = field.value, requireDelimiter = false) => {
      if (this.disabled || this.has("readonly")) return;
      const parts = this.delimiter ? text.split(this.delimiter) : [text];
      if (requireDelimiter && parts.length < 2) return;
      const accepted = parts.map(text => text.trim()).filter(text => text &&
        text.length >= this.num("minlength", 0) && text.length <= this.num("maxlength", Infinity))
        .slice(0, Math.max(0, this.num("max", Infinity) - values.length));
      if (!accepted.length) return;
      field.value = "";
      this.commit([...values, ...accepted]);
      for (const text of accepted) this.emit("add-tag", text);
      return true;
    };
    const remove = (i: number) => {
      if (this.has("readonly") || this.disabled) return;
      this.commit(values.filter((_, j) => i !== j));
      this.emit("remove-tag", values[i]);
    };
    return html`<div class="field tags"><slot name="prefix"></slot>
      ${values.slice(0, limit).map(
        (text, i) =>
          html`<span class="pill ${this.str("tag-effect", this.str("effect"))} ${this.str("tag-type")}"
            draggable=${this.has("draggable") && !this.disabled && !this.has("readonly") ? "true" : "false"}
            @dragstart=${() => this.dragging = i}
            @dragover=${(event: DragEvent) => event.preventDefault()}
            @dragend=${() => this.dragging = -1}
            @drop=${(event: DragEvent) => {
              event.preventDefault();
              if (this.dragging < 0 || this.dragging === i || this.disabled || this.has("readonly")) return;
              const next = [...values];
              next.splice(i, 0, ...next.splice(this.dragging, 1));
              this.commit(next);
              this.emit("drag-tag", { from: this.dragging, to: i, value: next });
              this.dragging = -1;
            }}
            ><slot name=${i ? "tag-" + i : "tag"}>${this.scopedSlot("tag", { value: text, index: i }, text)}</slot><button
              aria-label="${this.t("input.remove", "移除")} ${text}"
              ?disabled=${this.disabled || this.has("readonly")}
              @click=${() => remove(i)}
            >
              ${renderIcon("close")}
            </button></span
          >`,
      )}
      ${values.length > limit ? html`<span class="pill" title=${this.has("collapse-tags-tooltip") ? values.slice(limit).join("、") : nothing}>+${values.length - limit}</span>` : nothing}
      <input
        aria-label=${this.str("aria-label", this.t("input.tag", "输入标签"))}
        tabindex=${this.num("tabindex", 0)}
        ?autofocus=${this.has("autofocus")}
        autocomplete=${this.str("autocomplete", "off")}
        ?readonly=${this.has("readonly")}
        maxlength=${this.str("maxlength") || nothing}
        minlength=${this.str("minlength") || nothing}
        @blur=${(e: Event) => { if (this.str("save-on-blur") !== "false") add(e.target as HTMLInputElement); }}
        placeholder=${this.str("placeholder", this.t("input.enter", "回车添加"))}
        ?disabled=${this.disabled}
        @paste=${(e: ClipboardEvent) => {
          const field = e.target as HTMLInputElement;
          const pasted = e.clipboardData?.getData("text");
          if (!pasted || !this.delimiter) return;
          const text = field.value.slice(0, field.selectionStart ?? 0) + pasted + field.value.slice(field.selectionEnd ?? 0);
          if (add(field, text, true)) e.preventDefault();
        }}
        @input=${(e: InputEvent) => {
          e.stopPropagation();
          if (!e.isComposing && this.delimiter) {
            const field = e.target as HTMLInputElement;
            add(field, field.value, true);
          }
        }}
        @keydown=${(e: KeyboardEvent) => {
          const field = e.target as HTMLInputElement;
          if (this.has("readonly") || e.isComposing) return;
          if (
            !e.isComposing &&
            (e.key === this.str("trigger", "Enter") || e.key === this.str("separator"))
          ) {
            e.preventDefault();
            add(field);
          }
          if (e.key === "Backspace" && !field.value && values.length) remove(values.length - 1);
        }}
      /><slot name="suffix"></slot>${this.has("clearable") && !this.has("readonly") && values.length ? html`<button aria-label=${this.t("input.clear", "清空")} ?disabled=${this.disabled} @click=${() => { this.commit([]); this.emit("clear"); }}>${renderIcon(this.str("clear-icon", "close"))}</button>` : nothing}
    </div>`;
  }
}
define("input-tag", Tags, "trigger separator clear-icon draggable delimiter collapse-tags max-collapse-tags collapse-tags-tooltip tag-type tag-effect effect save-on-blur minlength maxlength autocomplete autofocus tabindex aria-label");
class OTP extends InputGroup {
  validator?: (char: string, index: number) => boolean;
  get separator(): string | ((index: number) => string | Node) { return this.read("separator"); }
  set separator(value: OTP["separator"]) { this.write("separator", value ?? ""); }
  protected styles = this.css(css);
  protected view() {
    const n = clamp(this.num("length", 6), 1, 20),
      v = String(this.value ?? "").slice(0, n);
    const select = (i: number) => {
      const target = this.inputRefs[clamp(i, 0, n - 1)];
      target?.focus();
      target?.select();
    };
    const enter = (i: number, text: string) => {
      if (this.has("readonly") || this.disabled) return;
      const start = Math.min(i, v.length);
      let accepted = "";
      for (const char of text) {
        const position = start + accepted.length;
        if (position >= n) break;
        if (this.validator ? this.validator(char, position) :
          this.str("inputmode", "numeric") !== "numeric" || /\d/.test(char)) accepted += char;
      }
      this.inputRefs[i].value = v[i] ?? "";
      if (text && !accepted) return select(start);
      const next = v.slice(0, start) + accepted + v.slice(start + Math.max(1, accepted.length));
      if (next !== v) {
        this.commit(next);
        if (next.length === n) this.emit("finish", next);
      }
      select(start + accepted.length);
    };
    return html`<div class="otp">
      ${Array.from(
        { length: n },
        (_, i) =>
          html`${i ? this.scopedSlot("separator", { index: i - 1 }, html`<slot name="separator">${typeof this.separator === "function"
            ? this.separator(i - 1) : this.separator}</slot>`) : nothing}<input
            ?readonly=${this.has("readonly")}
            aria-label="${this.str("aria-label")}${this.t("input.digit", "第 {index} 位", { index: i + 1 })}"
            inputmode=${this.str("inputmode", "numeric")}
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
              const key = e.key || e.code;
              if (key === "Backspace" || key === "Delete") {
                if (this.has("readonly") || this.disabled) return;
                if (v[i]) enter(i, "");
                select(key === "Backspace" ? i - 1 : i);
              } else if (key === "ArrowLeft" || key === "ArrowUp") select(i - 1);
              else if (key === "ArrowRight" || key === "ArrowDown") select(i + 1);
              else return;
              e.preventDefault();
            }}
          />`,
      )}
    </div>`;
  }
}
define("input-otp", OTP, "length mask separator inputmode aria-label");

declare global {
  interface HTMLElementTagNameMap {
    "csdn-input": Input;
    "csdn-input-number": NumberInput;
    "csdn-input-tag": Tags;
    "csdn-input-otp": OTP;
  }
}
