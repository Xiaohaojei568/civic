import { html, nothing, type TemplateResult } from "lit-html";
import { shallowRef, triggerRef } from "@vue/reactivity";
import { ref as elementRef } from "lit-html/directives/ref.js";
import { CsdnComponent } from "./CsdnComponent";
import { getLocale, translate, type LocaleParams } from "./locale";
import { declareElement } from "./registry";
import { tagPrefix } from "./useNamespace";
import base from "../styles/controls.css?inline";

export { html, nothing };
export type Row = Record<string, any>;
export type Option = {
  label: string;
  value: any;
  disabled?: boolean;
  indeterminate?: boolean;
  children?: Option[];
};
export function options(items: any[]): Option[] {
  return items.map((item) =>
    typeof item === "object" && item !== null
      ? {
          ...item,
          label: String(item.label ?? item.name ?? item.value ?? item.id),
          value: item.value ?? item.id ?? item.label ?? item.name,
        }
      : { label: String(item), value: item },
  );
}
function parse(raw: string | null, fallback: any = "") {
  if (raw === null) return fallback;
  if (/^[\[{]/.test(raw.trim())) {
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }
  return raw;
}
export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
export function dateKey(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function define(name: string, ctor: CustomElementConstructor, extra = "") {
  const shared =
    "value model-value disabled readonly size type placeholder name label required clearable multiple min max step options data columns color loading active direction height width title placement open visible closable show-close";
  Object.defineProperty(ctor, "observedAttributes", {
    value: [...new Set((shared + " " + extra).trim().split(/\s+/))],
  });
  declareElement(tagPrefix + name, ctor);
}
// 只有实际消费配置的组件和属性才向上查找，避免普通字段触发 DOM 遍历。
const inheritedFields: Record<string, Record<string, string>> = {
  "csdn-link": { type: "type", underline: "underline" },
  "csdn-card": { shadow: "shadow" },
  "csdn-dialog": { "align-center": "alignCenter", draggable: "draggable", overflow: "overflow", transition: "transition" },
  "csdn-table": {
    "show-overflow-tooltip": "showOverflowTooltip", tooltipFormatter: "tooltipFormatter",
    "tooltip-effect": "tooltipEffect", "tooltip-options": "tooltipOptions",
  },
  "csdn-message": { "show-close": "showClose", placement: "placement", offset: "offset", duration: "duration" },
};
inheritedFields["csdn-table-v2"] = inheritedFields["csdn-table"];
export abstract class CsdnElement extends CsdnComponent {
  protected t(key: string, fallback: string, params?: LocaleParams) {
    return translate(getLocale(this), key, fallback, params);
  }
  protected styles = base;
  protected css(extra: string) {
    return base + "\n" + extra;
  }
  private revision = shallowRef<void>();
  private scopeHandlers?: Record<string, (el: Element, scope?: Row) => void>;
  // 框架负责渲染插槽内容，Lit 负责容器及其增删。节点回收时同步释放插槽。
  setScopeHandlers(handlers?: Record<string, (el: Element, scope?: Row) => void>) {
    this.scopeHandlers = handlers;
    this.refresh();
  }
  protected hasScope(name: string) { return !!this.scopeHandlers?.[name]; }
  protected scopedSlot(name: string, scope: Row, fallback: unknown, handler = this.scopeHandlers?.[name]) {
    if (!handler) return fallback;
    let current: Element | undefined;
    return html`<span style="display:contents" ${elementRef(el => {
      if (current) handler(current);
      current = el;
      if (el) handler(el, scope);
    })}></span>`;
  }
  private supplied: Row = Object.create(null);
  private cancel?: AbortController;
  protected get signal() {
    return (this.cancel ??= new AbortController()).signal;
  }
  protected refresh() {
    // 父组件渲染时可能正在创建子元素，避免把父组件订阅到子元素的刷新信号。
    triggerRef(this.revision);
  }
  private configValue(key: string, fallback?: any): any {
    const scope = this.localName;
    if (scope === "csdn-config-provider") return fallback;
    if (key === "z-index" && scope !== "csdn-watermark") return this.settings?.zIndex ?? fallback;
    if ((key === "empty-values" || key === "value-on-clear") && scope !== "csdn-input-number") {
      const provider = this.settings;
      if (!provider) return fallback;
      const setting = key === "empty-values" ? provider.emptyValues : provider.valueOnClear;
      return setting === undefined ? fallback : setting;
    }
    const field = inheritedFields[scope]?.[key];
    if (!field) return fallback;
    const group = scope === "csdn-table-v2" ? "table" : scope.slice(tagPrefix.length);
    const config = (this.settings as Row | null)?.[group];
    return config?.[field] ?? fallback;
  }
  protected str(key: string, def = ""): string {
    return this.getAttribute(key) ?? String(this.configValue(key, def));
  }
  protected num(key: string, def: number) {
    const n = Number(this.getAttribute(key) ?? this.configValue(key, def));
    return Number.isFinite(n) ? n : def;
  }
  protected has(key: string) {
    const value = this.getAttribute(key);
    if (value !== null) return value.toLowerCase() !== "false";
    const inherited = this.configValue(key, false);
    return !!inherited && inherited !== "false";
  }
  protected get settings(): HTMLElementTagNameMap["csdn-config-provider"] | null {
    return this.parentElement?.closest("csdn-config-provider") ?? null;
  }
  get size() {
    return this.str(
      "size",
      this.closest("csdn-form-item[size],csdn-form[size],csdn-config-provider[size]")?.getAttribute(
        "size",
      ) ?? "default",
    );
  }
  set size(v: string) {
    this.setAttribute("size", v);
  }
  get disabled() {
    return this.hasAttribute("disabled")
      ? this.has("disabled")
      : !!this.closest(
          'csdn-config-provider[disabled]:not([disabled="false"]),csdn-form[disabled]:not([disabled="false"])',
        );
  }
  set disabled(v: boolean) {
    if (v) this.setAttribute("disabled", "");
    else this.removeAttribute("disabled");
  }
  protected read(k: string, ...fallback: [any?]) {
    // 未提供默认值时按文本读取。显式 undefined 表示可选的函数或对象属性。
    const def = fallback.length ? fallback[0] : "";
    if (k in this.supplied) return this.supplied[k];
    const raw = this.getAttribute(k);
    if (raw === null) return this.configValue(k, def);
    return (this.supplied[k] = parse(raw, def));
  }
  protected write(k: string, v: any) {
    this.supplied[k] = v;
    this.changed(k, null);
    this.refresh();
  }
  get value(): any {
    return this.read("value", parse(this.getAttribute("model-value")));
  }
  set value(v: any) {
    this.write("value", v);
  }
  get modelValue(): any {
    return this.value;
  }
  set modelValue(v: any) {
    this.value = v;
  }
  get data(): Row[] {
    return this.read("data", []);
  }
  set data(v: Row[]) {
    this.write("data", v);
  }
  get options(): any[] {
    return this.read("options", []);
  }
  set options(v: any[]) {
    this.write("options", v);
  }
  get columns(): Row[] {
    return this.read("columns", []);
  }
  set columns(v: Row[]) {
    this.write("columns", v);
  }
  get items() {
    const nodes = Array.from(this.children).filter((n) => n.matches("csdn-option,option"));
    return options(
      nodes.length
        ? nodes.map((n) => ({
            label: n.getAttribute("label") ?? n.textContent,
            value: n.getAttribute("value") ?? n.textContent,
            disabled: n.hasAttribute("disabled"),
          }))
        : this.options,
    );
  }
  protected emit(name: string, detail: any = this.value) {
    return this.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true, cancelable: true }),
    );
  }
  protected commit(value: any, change = true) {
    if (this.disabled || this.has("readonly")) return;
    this.value = value;
    this.emit("update:modelValue", value);
    this.emit("input", value);
    if (change) this.emit("change", value);
  }
  protected get panel() {
    return this.shadowRoot?.querySelector<HTMLElement>("[part=panel]");
  }
  protected watchOutside(close: () => void) {
    document.addEventListener(
      "pointerdown",
      (e) => {
        if (!e.composedPath().includes(this) && !(this.panel && e.composedPath().includes(this.panel))) close();
      },
      { signal: this.signal },
    );
    this.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape") close();
      },
      { signal: this.signal },
    );
  }
  attributeChangedCallback(name: string, old: string | null, value: string | null) {
    if (old === value) return;
    delete this.supplied[name === "model-value" ? "value" : name];
    this.changed(name, value);
    this.refresh();
  }
  protected changed(_name: string, _value: string | null) {}
  connectedCallback() {
    super.connectedCallback();
    this.addEventListener("csdn-config", (event) => {
      this.refresh();
      if (this.localName === "csdn-message" && (event as CustomEvent).detail === "message") {
        this.changed("duration", null);
        this.changed("placement", null);
      }
    }, { signal: this.signal });
  }
  disconnectedCallback() {
    this.cancel?.abort();
    this.cancel = undefined;
    super.disconnectedCallback();
  }
  render() {
    this.revision.value;
    return this.view();
  }
  protected abstract view(): TemplateResult;
}
