import { renderIcon } from "../../icons/lit";
import { CvElement, html, define, type Row, nothing } from "../../utils/CvElement";
import itemStyles from "./FormItem.css?inline";
import formStyles from "./Form.css?inline";

export interface FormRule {
  required?: boolean;
  type?: "number" | "integer" | "email" | "string" | "array" | "boolean";
  min?: number;
  max?: number;
  pattern?: string | RegExp;
  message?: string;
  trigger?: "blur" | "change" | "input" | ("blur" | "change" | "input")[];
  validator?: (value: any, model: Row) => unknown | Promise<unknown>;
}
type Rules = FormRule | FormRule[];
type Field = CvElement & { checked?: boolean };
const controls =
  "input,textarea,select,cv-input,cv-input-number,cv-input-otp,cv-input-tag,cv-select,cv-select-v2,cv-autocomplete,cv-mention,cv-cascader,cv-tree-select,cv-switch,cv-date-picker,cv-time-picker,cv-time-select,cv-datetime-picker,cv-checkbox-group,cv-radio-group,cv-slider,cv-rate,cv-color-picker,cv-segmented,cv-checkbox,cv-radio,cv-transfer";
const focusable =
  "input:not([type=hidden]),textarea,select,[role=combobox],[role=switch],[role=radiogroup],[role=group],button";
const asList = (rules?: Rules) => (rules ? (Array.isArray(rules) ? rules : [rules]) : []);
const length = (v: string) => (/^\d+$/.test(v) ? v + "px" : v);
const clone = (v: any): any => (Array.isArray(v) ? v.map(clone) : v);

function matches(value: any, rule: FormRule) {
  if (
    value == null ||
    (typeof value === "string" && !value.trim()) ||
    (Array.isArray(value) && !value.length)
  )
    return !rule.required;
  if (rule.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) return false;
  if (rule.type === "number" && !Number.isFinite(value)) return false;
  if (rule.type === "integer" && !Number.isInteger(value)) return false;
  if (rule.type === "string" && typeof value !== "string") return false;
  if (rule.type === "boolean" && typeof value !== "boolean") return false;
  if (rule.type === "array" && !Array.isArray(value)) return false;
  const n =
    rule.type === "number" || rule.type === "integer"
      ? value
      : Array.isArray(value)
        ? value.length
        : String(value).length;
  return !(
    (rule.min != null && n < rule.min) ||
    (rule.max != null && n > rule.max) ||
    (rule.pattern && !new RegExp(rule.pattern).test(value))
  );
}

class FormItem extends CvElement {
  protected styles = this.css(itemStyles);
  private version = 0;
  private initial: any;
  private captured = false;
  private problem = "";
  private get form() {
    return this.closest<Form>("cv-form");
  }
  get key() {
    return this.str("prop", this.str("name"));
  }
  get control() {
    const id = this.str("for");
    if (id)
      return (
        this.querySelector<Field>("#" + CSS.escape(id)) ??
        (this.ownerDocument.getElementById(id) as Field | null)
      );
    return this.querySelector<Field>(controls) ?? (this.firstElementChild as Field | null);
  }
  private get check() {
    return this.control?.matches('cv-checkbox,cv-radio,input[type="checkbox"]');
  }
  get fieldValue() {
    return this.check ? this.control?.checked : this.control?.value;
  }
  set fieldValue(value: any) {
    const el = this.control;
    if (!el) return;
    if (this.check) el.checked = !!value;
    else if (!Object.is(el.value, value)) el.value = value;
  }
  get rules(): Rules {
    return this.read("rules", []);
  }
  set rules(v: Rules) {
    this.write("rules", v);
  }
  get error() {
    return this.str("error") || this.problem;
  }
  set error(v: string) {
    this.problem = v;
    this.refresh();
    this.accessibility();
  }
  get validateMessage() {
    return this.error;
  }
  setInitialValue(value: any) {
    this.initial = clone(value);
    this.captured = true;
  }
  get validateState() {
    return this.str("validate-status") || (this.error ? "error" : this.status);
  }
  private status = "" as "" | "validating" | "success";
  private get checks() {
    const rules = [...asList(this.form?.rules?.[this.key]), ...asList(this.rules)];
    if (this.has("required") && !rules.some((rule) => rule.required))
      rules.unshift({ required: true, message: this.str("message") });
    return rules;
  }
  private get required() {
    return this.checks.some((rule) => rule.required);
  }
  connectedCallback() {
    super.connectedCallback();
    queueMicrotask(() => {
      if (this.isConnected) {
        this.capture();
        this.accessibility();
      }
    });
    this.addEventListener("cv-config", () => this.accessibility(), { signal: this.signal });
  }
  disconnectedCallback() {
    this.version++;
    super.disconnectedCallback();
  }
  protected changed(name: string) {
    if (
      this.isConnected &&
      ["label", "required", "error", "rules", "for", "validate-status"].includes(name)
    )
      this.accessibility();
  }
  capture(force = false) {
    if ((this.captured && !force) || !this.key || !this.control) return;
    this.setInitialValue(this.fieldValue);
  }
  private get target() {
    const el = this.control;
    return el?.shadowRoot?.querySelector<HTMLElement>(focusable) ?? el;
  }
  private accessibility() {
    const el = this.control;
    const target = this.target;
    if (!el || !target || !this.key) return;
    const label = el.getAttribute("label") || el.getAttribute("aria-label") || this.str("label");
    if (label && !el.matches("cv-input-otp,[is-range],[type$=range]"))
      target.setAttribute("aria-label", label);
    target.setAttribute("aria-required", String(this.required));
    const invalid = this.validateState === "error";
    target.setAttribute("aria-invalid", String(invalid));
    el.toggleAttribute("invalid", invalid);
  }
  focus(options?: FocusOptions) {
    const field = this.control;
    const node = field?.shadowRoot?.querySelector<HTMLElement>(
      "input:enabled,textarea:enabled,select:enabled,[role=combobox]:enabled,button:enabled",
    );
    (node ?? field)?.focus(options);
  }
  clearValidate() {
    this.version++;
    this.status = "";
    this.error = "";
  }
  resetField() {
    if (this.captured) this.fieldValue = clone(this.initial);
    this.clearValidate();
  }
  async validate(trigger?: "change" | "blur" | "input") {
    const el = this.control;
    if (!el) return true;
    const rules = this.checks.filter(
      (rule) =>
        !trigger ||
        !rule.trigger ||
        (Array.isArray(rule.trigger) ? rule.trigger.includes(trigger) : rule.trigger === trigger),
    );
    if (!rules.length && trigger) return !this.error;
    const version = ++this.version;
    this.status = "validating";
    this.refresh();
    const value = this.fieldValue;
    let problem = "";
    for (const rule of rules) {
      try {
        if (!matches(value, rule))
          problem = rule.message || "请填写有效的" + this.str("label", this.key);
        else if (rule.validator) {
          const result = await rule.validator(value, this.form?.model ?? {});
          if (result === false) problem = rule.message || "校验未通过";
          if (typeof result === "string") problem = result;
        }
      } catch (error) {
        problem = error instanceof Error ? error.message : String(error);
      }
      if (problem || version !== this.version) break;
    }
    if (version !== this.version || !Object.is(value, this.fieldValue)) return false;
    this.status = problem ? "" : "success";
    this.error = problem;
    return !this.error;
  }
  protected view() {
    const prop = (name: string, def = "") =>
      this.getAttribute(name) ?? this.form?.getAttribute(name) ?? def;
    const inline = prop("inline-message", "false") !== "false";
    const showIcon = prop("status-icon", "false") !== "false";
    const state = this.validateState;
    const position = prop("label-position", "right");
    const label = this.str("label");
    const error = this.error;
    const show = prop("show-message", "true") !== "false";
    const required = this.required && prop("hide-required-asterisk", "false") === "false";
    return html`<div class="item ${position}" role="group" aria-label=${label || nothing}
      style="--caption:${length(prop("label-width", "96px"))}">
      <div class="caption" @click=${() => this.focus()}>
        ${required && prop("require-asterisk-position") !== "right" ? html`<b aria-hidden="true">*</b>` : nothing}
        <slot name="label">${label}${label ? prop("label-suffix") : ""}</slot>
        ${required && prop("require-asterisk-position") === "right" ? html`<b class="right" aria-hidden="true">*</b>` : nothing}
      </div>
      <div class="body ${inline ? "inline" : ""}">
        <div class="controls"><slot @slotchange=${() => this.accessibility()}></slot>${showIcon && state ? html`<span class="state ${state}" aria-label=${state}>${renderIcon(state === "validating" ? "loading" : state)}</span>` : nothing}</div>
        ${error && show ? html`<div role="alert" class="error"><slot name="error">${error}</slot></div>` : nothing}
      </div>
    </div>`;
  }
}

const layout =
  "label-width label-position label-suffix hide-required-asterisk show-message rules require-asterisk-position status-icon inline-message";
define("form-item", FormItem, "prop message error for validate-status " + layout);
class Form extends CvElement {
  protected styles = this.css(formStyles);
  get rules(): Record<string, Rules> {
    return this.read("rules", {});
  }
  set rules(rules: Record<string, Rules>) {
    this.write("rules", rules);
  }
  private pending: Row = {};
  private previousRules = false;
  get scrollIntoViewOptions(): ScrollIntoViewOptions | boolean {
    const options = this.read("scroll-into-view-options", { block: "center" });
    if (typeof options === "string") return options !== "false";
    return options;
  }
  set scrollIntoViewOptions(value: ScrollIntoViewOptions | boolean) {
    this.write("scroll-into-view-options", value);
  }
  setInitialValues(data: Row) {
    for (const field of this.fields)
      if (Object.hasOwn(data, field.key)) field.setInitialValue(data[field.key]);
  }
  private generation = 0;
  private observer = new MutationObserver(() => {
    for (const f of this.fields) if (!this.known.has(f)) this.initialize(f);
  });
  private known = new WeakSet<FormItem>();
  private bound = new WeakSet<FormItem>();
  private initialize(f: FormItem) {
    if (Object.hasOwn(this.pending, f.key)) {
      f.fieldValue = this.pending[f.key];
      this.bound.add(f);
    }
    f.capture(this.bound.has(f));
    this.known.add(f);
  }
  protected changed(key: string) {
    if (!this.isConnected) return;
    if (key === "rules") {
      if (this.previousRules && this.str("validate-on-rule-change") !== "false")
        queueMicrotask(() => {
          if (this.isConnected) void this.validateField();
        });
      this.previousRules = true;
    }
    const selector = ["size", "disabled"].includes(key) ? "*" : "cv-form-item";
    this.querySelectorAll(selector).forEach((el) => el.dispatchEvent(new Event("cv-config")));
  }
  get fields() {
    return Array.from(this.querySelectorAll<FormItem>("cv-form-item")).filter(
      (f) => f.key && f.control && f.closest("cv-form") === this,
    );
  }
  getField(prop: string) {
    return this.fields.find((f) => f.key === prop);
  }
  private selected(keys?: string | string[]) {
    return keys == null
      ? this.fields
      : this.fields.filter((f) => (Array.isArray(keys) ? keys.includes(f.key) : keys === f.key));
  }
  get model() {
    return Object.fromEntries(this.fields.map((f) => [f.key, f.fieldValue]));
  }
  set model(data: Row) {
    this.pending = data ?? {};
    for (const f of this.fields) {
      if (Object.hasOwn(this.pending, f.key)) {
        f.fieldValue = this.pending[f.key];
        if (!this.bound.has(f)) {
          // 标签升级可能早于绑定，首次收到模型时记录真实的重置值。
          f.capture(true);
          this.bound.add(f);
        }
      }
      this.known.add(f);
    }
  }
  async validateField(keys?: string | string[]) {
    const fields = this.selected(keys);
    const ok = (await Promise.all(fields.map((field) => field.validate()))).every(Boolean);
    if (!ok && this.has("scroll-to-error")) {
      const first = fields.find((f) => f.error);
      first?.scrollIntoView(this.scrollIntoViewOptions);
      first?.focus({ preventScroll: true });
    }
    return ok;
  }
  async validate(callback?: (ok: boolean) => void) {
    const ok = await this.validateField();
    callback?.(ok);
    this.emit("validate", ok);
    return ok;
  }
  clearValidate(keys?: string | string[]) {
    this.selected(keys).forEach((f) => f.clearValidate());
  }
  scrollToField(prop: string) {
    this.getField(prop)?.scrollIntoView(this.scrollIntoViewOptions);
  }
  resetFields(keys?: string | string[]) {
    this.generation++;
    this.selected(keys).forEach((f) => f.resetField());
    this.emit("reset", this.model);
  }
  connectedCallback() {
    super.connectedCallback();
    this.previousRules = this.hasAttribute("rules") || Object.keys(this.rules).length > 0;
    this.observer.observe(this, { childList: true, subtree: true });
    queueMicrotask(() => {
      if (this.isConnected) for (const f of this.fields) if (!this.known.has(f)) this.initialize(f);
    });
    const signal = this.signal;
    for (const name of ["input", "change", "focusout"] as const)
      this.addEventListener(
        name,
        (event) => {
          const field = (event.target as HTMLElement).closest<FormItem>("cv-form-item");
          if (!field?.key || field.closest("cv-form") !== this) return;
          if (field.control?.getAttribute("validate-event") === "false") return;
          if (name === "input") {
            this.generation++;
            field.clearValidate();
            if (
              !asList(this.rules[field.key])
                .concat(asList(field.rules))
                .some((rule) => rule.trigger?.includes("input"))
            )
              return;
          }
          if (
            name === "focusout" &&
            event instanceof FocusEvent &&
            event.relatedTarget instanceof Node &&
            field.contains(event.relatedTarget)
          )
            return;
          if (
            name === "focusout" &&
            !asList(this.rules[field.key])
              .concat(asList(field.rules))
              .some((rule) => rule.trigger?.includes("blur"))
          )
            return;
          void field.validate(name === "focusout" ? "blur" : name);
        },
        { signal },
      );
    this.addEventListener(
      "click",
      async (event) => {
        const button = (event.target as HTMLElement).closest("cv-button");
        if (
          !button ||
          button.closest("cv-form") !== this ||
          event.defaultPrevented ||
          button.disabled ||
          this.disabled
        )
          return;
        if (button.nativeType === "reset") this.resetFields();
        if (button.nativeType === "submit") {
          const token = ++this.generation;
          if ((await this.validate()) && token === this.generation && this.isConnected)
            this.emit("submit", this.model);
        }
      },
      { signal },
    );
  }
  disconnectedCallback() {
    this.observer.disconnect();
    this.generation++;
    super.disconnectedCallback();
  }
  protected view() {
    return html`<div role="form" aria-label=${this.str("label") || nothing} class=${this.has("inline") ? "inline" : ""}><slot></slot></div>`;
  }
}
define(
  "form",
  Form,
  layout + " inline scroll-to-error scroll-into-view-options validate-on-rule-change",
);
declare global {
  interface HTMLElementTagNameMap {
    "cv-form": Form;
    "cv-form-item": FormItem;
  }
}
