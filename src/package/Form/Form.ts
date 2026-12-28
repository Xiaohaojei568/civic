import { renderIcon } from "../../icons/lit";
import { CsdnElement, html, define, type Row, nothing } from "../../utils/CsdnElement";
import itemStyles from "./FormItem.css?inline";
import formStyles from "./Form.css?inline";

import {
  assignField, fieldKey, lookup, report, validateRules,
  type FormRule, type FormItemProp, type FormValidateCallback, type ValidateError, type ValidateFieldsError,
} from "./validation";
export type * from "./validation";

type Keys = FormItemProp | FormItemProp[];
type Rules = FormRule | FormRule[];
type Field = CsdnElement & { checked?: boolean };
const controls =
  "input,textarea,select,csdn-input,csdn-input-number,csdn-input-otp,csdn-input-tag,csdn-select,csdn-select-v2,csdn-autocomplete,csdn-mention,csdn-cascader,csdn-tree-select,csdn-switch,csdn-date-picker,csdn-time-picker,csdn-time-select,csdn-datetime-picker,csdn-checkbox-group,csdn-radio-group,csdn-slider,csdn-rate,csdn-color-picker,csdn-segmented,csdn-checkbox,csdn-radio,csdn-transfer";
const focusable =
  "input:not([type=hidden]),textarea,select,[role=combobox],[role=switch],[role=radiogroup],[role=group],button";
const asList = (rules?: Rules) => (rules ? (Array.isArray(rules) ? rules : [rules]) : []);
const length = (v: string) => (/^\d+$/.test(v) ? v + "px" : v);
const clone = (v: any): any => Array.isArray(v) ? v.map(clone)
  : v instanceof Date ? new Date(v)
  : v && Object.getPrototypeOf(v) === Object.prototype
    ? Object.fromEntries(Object.entries(v).map(([k, value]) => [k, clone(value)])) : v;

class FormItem extends CsdnElement {
  protected styles = this.css(itemStyles);
  private version = 0;
  private initial: any;
  private initialKey = "";
  private captured = false;
  private problem = "";
  private get form() {
    return this.closest<Form>("csdn-form");
  }
  get prop(): FormItemProp {
    return this.read("prop", this.str("name"));
  }
  set prop(value: FormItemProp) {
    if (Array.isArray(value)) this.write("prop", value);
    else this.setAttribute("prop", value);
  }
  get key() {
    return fieldKey(this.prop);
  }
  get propString() {
    return this.key;
  }
  get control() {
    const id = this.str("for");
    if (id)
      return (
        this.querySelector<Field>("#" + CSS.escape(id)) ??
        (this.ownerDocument.getElementById(id) as Field | null)
      );
    return this.querySelector<Field>(controls) ?? this.querySelector<Field>(":scope > :not([slot])");
  }
  private get check() {
    return this.control?.matches('csdn-checkbox,csdn-radio,input[type="checkbox"]');
  }
  get fieldValue() {
    if (!this.control || !("value" in this.control)) return this.form?.readValue(this.key);
    return this.check ? this.control.checked : this.control.value;
  }
  set fieldValue(value: any) {
    const el = this.control;
    if (!el || !("value" in el)) {
      this.form?.writeValue(this.key, value);
      return;
    }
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
    this.initialKey = this.key;
    this.captured = true;
  }
  get validateState() {
    return this.str("validate-status") || (this.error ? "error" : this.status);
  }
  private status = "" as "" | "validating" | "success";
  private get checks() {
    const rules = [...asList(this.rules), ...asList(lookup(this.form?.rules ?? {}, this.key)?.value)];
    if (this.has("required") && !rules.some((rule) => rule.required))
      rules.unshift({ required: true, message: this.str("message") || undefined });
    if (this.str("required") === "false") return rules.map(rule => ({ ...rule, required: false }));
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
    this.addEventListener("csdn-config", () => this.accessibility(), { signal: this.signal });
  }
  disconnectedCallback() {
    this.version++;
    super.disconnectedCallback();
  }
  protected changed(name: string) {
    if (this.isConnected && this.captured && (name === "prop" || name === "name") && this.key !== this.initialKey) {
      // 复用表单项时，旧字段的重置值和异步校验结果都不能进入新字段。
      this.clearValidate();
      this.form?.initializeField(this);
    }
    if (
      this.isConnected &&
      ["label", "required", "error", "rules", "for", "validate-status"].includes(name)
    )
      this.accessibility();
  }
  capture(force = false) {
    if ((this.captured && !force) || !this.key) return;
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
    if (label && !el.matches("csdn-input-otp,[is-range],[type$=range]"))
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
    // 经表单统一回写绑定模型，避免下一次渲染把旧值写回已重置的控件。
    const form = this.form;
    if (form && this.key) form.resetFields(this.key);
    else this.restoreInitialValue();
  }
  restoreInitialValue() {
    if (this.captured) {
      this.fieldValue = clone(this.initial);
      this.form?.writeValue(this.key, this.fieldValue);
    }
    this.clearValidate();
  }
  async validate(trigger = "", callback?: FormValidateCallback) {
    const errors = await this.checkRules(trigger);
    return report(errors.length ? { [this.key]: errors } : {}, callback);
  }
  async checkRules(trigger = ""): Promise<ValidateError[]> {
    const rules = this.checks.filter(rule =>
      !trigger || !rule.trigger || (Array.isArray(rule.trigger)
        ? rule.trigger.includes(trigger) : rule.trigger === trigger));
    if (!rules.length && trigger) return [];
    const version = ++this.version;
    const value = this.fieldValue;
    this.status = "validating";
    this.error = "";
    const errors = await validateRules(this.key, this.str("label", this.key), value, this.form?.model ?? {}, rules, this.t.bind(this));
    if (version !== this.version || !Object.is(value, this.fieldValue)) {
      if (version === this.version) this.clearValidate();
      // 过期结果不能覆盖当前错误，也不能让较早的提交继续执行。
      return [{ field: this.key, fieldValue: value, message: this.t("form.changed", "字段值已变化，请重新校验") }];
    }
    this.status = errors.length ? "" : "success";
    this.error = errors[0]?.message ?? "";
    if (this.error && !errors.length)
      errors.push({ field: this.key, fieldValue: value, message: this.error });
    this.form?.fieldValidated(this.prop, !errors.length, this.error);
    return errors;
  }
  protected view() {
    const prop = (name: string, def = "") =>
      this.getAttribute(name) ?? this.form?.getAttribute(name) ?? def;
    const inline = prop("inline-message", "false") !== "false";
    const showIcon = prop("status-icon", "false") !== "false";
    const state = this.validateState;
    const position = prop("label-position", "right");
    const label = this.str("label");
    const caption = label ? label + prop("label-suffix") : "";
    const error = this.error;
    const show = prop("show-message", "true") !== "false";
    const required = this.required && prop("hide-required-asterisk", "false") === "false";
    return html`<div class="item ${position}" role="group" aria-label=${label || nothing}
      style="--caption:${length(prop("label-width", "96px"))}">
      <div class="caption" @click=${() => this.focus()}>
        ${required && prop("require-asterisk-position") !== "right" ? html`<b aria-hidden="true">*</b>` : nothing}
        <slot name="label">${this.scopedSlot("label", { label: caption }, caption)}</slot>
        ${required && prop("require-asterisk-position") === "right" ? html`<b class="right" aria-hidden="true">*</b>` : nothing}
      </div>
      <div class="body ${inline ? "inline" : ""}">
        <div class="controls"><slot @slotchange=${() => this.accessibility()}></slot>${showIcon && state ? html`<span class="state ${state}" aria-label=${state}>${renderIcon(state === "validating" ? "loading" : state)}</span>` : nothing}</div>
        ${error && show ? html`<div role="alert" class="error">
          <slot name="error">${this.scopedSlot("error", { error }, error)}</slot>
        </div>` : nothing}
      </div>
    </div>`;
  }
}

const layout =
  "label-width label-position label-suffix hide-required-asterisk show-message rules require-asterisk-position status-icon inline-message";
define("form-item", FormItem, "prop message error for validate-status " + layout);
class Form extends CsdnElement {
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
    for (const field of this.fields) {
      const initial = lookup(data, field.key);
      if (initial) field.setInitialValue(initial.value);
    }
  }
  private generation = 0;
  private observer = new MutationObserver(() => {
    for (const f of this.fields) if (!this.known.has(f)) this.initializeField(f);
  });
  private known = new WeakSet<FormItem>();
  private bound = new WeakSet<FormItem>();
  initializeField(f: FormItem) {
    const supplied = lookup(this.pending, f.key);
    if (supplied) {
      f.fieldValue = supplied.value;
      this.bound.add(f);
    }
    f.capture(true);
    this.known.add(f);
  }
  protected changed(key: string) {
    if (!this.isConnected) return;
    if (key === "rules") {
      if (this.previousRules && this.str("validate-on-rule-change") !== "false")
        queueMicrotask(() => {
          if (this.isConnected) void this.validateField(undefined, () => {});
        });
      this.previousRules = true;
    }
    const selector = ["size", "disabled"].includes(key) ? "*" : "csdn-form-item";
    this.querySelectorAll(selector).forEach((el) => el.dispatchEvent(new Event("csdn-config")));
  }
  get fields() {
    return Array.from(this.querySelectorAll<FormItem>("csdn-form-item")).filter(
      (f) => f.key && f.closest("csdn-form") === this,
    );
  }
  getField(prop: FormItemProp) {
    return this.fields.find(f => f.key === fieldKey(prop));
  }
  private selected(keys?: Keys) {
    if (!keys?.length) return this.fields;
    const paths = (Array.isArray(keys) ? keys : [keys]).map(fieldKey);
    const exact = this.fields.filter(f => paths.includes(f.key));
    if (!exact.length && Array.isArray(keys) && keys.every(k => typeof k === "string"))
      return this.fields.filter(f => f.key === fieldKey(keys as string[]));
    return exact;
  }
  readValue(key: string) {
    return lookup(this.pending, key)?.value;
  }
  writeValue(key: string, value: any) {
    this.pending = { ...this.pending };
    assignField(this.pending, key, value);
  }
  get model(): Row {
    const result = { ...this.pending };
    for (const field of this.fields) assignField(result, field.key, field.fieldValue);
    return result;
  }
  set model(data: Row) {
    this.pending = data ?? {};
    for (const f of this.fields) {
      const supplied = lookup(this.pending, f.key);
      if (supplied) {
        f.fieldValue = supplied.value;
        if (!this.bound.has(f)) {
          // 标签升级可能早于绑定，首次收到模型时记录真实的重置值。
          f.capture(true);
          this.bound.add(f);
        }
      }
      this.known.add(f);
    }
  }
  fieldValidated(prop: FormItemProp, valid: boolean, message: string) {
    this.emit("validate", { prop, valid, message });
  }
  async validateField(keys?: Keys, callback?: FormValidateCallback) {
    const fields = this.selected(keys);
    const results = await Promise.all(fields.map(field => field.checkRules()));
    const errors: ValidateFieldsError = Object.create(null);
    for (const issues of results) for (const error of issues)
      (errors[error.field] ??= []).push(error);
    if (this.has("scroll-to-error")) {
      const first = fields.find(f => f.error);
      first?.scrollIntoView(this.scrollIntoViewOptions);
      first?.focus({ preventScroll: true });
    }
    return report(errors, callback);
  }
  validate(callback?: FormValidateCallback) {
    return this.validateField(undefined, callback);
  }
  clearValidate(keys?: Keys) {
    this.selected(keys).forEach(f => f.clearValidate());
  }
  scrollToField(prop: FormItemProp) {
    this.getField(prop)?.scrollIntoView(this.scrollIntoViewOptions);
  }
  resetFields(keys?: Keys) {
    this.generation++;
    this.selected(keys).forEach(f => f.restoreInitialValue());
    this.emit("reset", this.model);
  }
  connectedCallback() {
    super.connectedCallback();
    this.previousRules = this.hasAttribute("rules") || Object.keys(this.rules).length > 0;
    this.observer.observe(this, { childList: true, subtree: true });
    queueMicrotask(() => {
      if (this.isConnected) for (const f of this.fields) if (!this.known.has(f)) this.initializeField(f);
    });
    const signal = this.signal;
    for (const name of ["input", "change", "focusout"] as const)
      this.addEventListener(
        name,
        (event) => {
          const field = (event.target as HTMLElement).closest<FormItem>("csdn-form-item");
          if (!field?.key || field.closest("csdn-form") !== this) return;
          if (field.control?.getAttribute("validate-event") === "false") return;
          if (name === "input") {
            this.generation++;
            field.clearValidate();
            if (
              !asList(lookup(this.rules, field.key)?.value)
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
            !asList(lookup(this.rules, field.key)?.value)
              .concat(asList(field.rules))
              .some((rule) => rule.trigger?.includes("blur"))
          )
            return;
          void field.checkRules(name === "focusout" ? "blur" : name);
        },
        { signal },
      );
    this.addEventListener(
      "click",
      async (event) => {
        const button = (event.target as HTMLElement).closest("csdn-button");
        if (
          !button ||
          button.closest("csdn-form") !== this ||
          event.defaultPrevented ||
          button.disabled ||
          this.disabled
        )
          return;
        if (button.nativeType === "reset") this.resetFields();
        if (button.nativeType === "submit") {
          const token = ++this.generation;
          if ((await this.validate(() => {})) && token === this.generation && this.isConnected)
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
    "csdn-form": Form;
    "csdn-form-item": FormItem;
  }
}
