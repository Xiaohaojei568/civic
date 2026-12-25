import { html, nothing, type TemplateResult } from "lit-html";
import { ref } from "@vue/reactivity";
import { CvComponent } from "./CvComponent";
import { declareElement } from "./registry";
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
  declareElement("cv-" + name, ctor);
}
export abstract class CvElement extends CvComponent {
  protected styles = base;
  protected css(extra: string) {
    return base + "\n" + extra;
  }
  private revision = ref(0);
  private supplied: Row = Object.create(null);
  private cancel?: AbortController;
  protected get signal() {
    return (this.cancel ??= new AbortController()).signal;
  }
  protected refresh() {
    this.revision.value++;
  }
  protected str(key: string, def = "") {
    return this.getAttribute(key) ?? def;
  }
  protected num(key: string, def: number) {
    const n = Number(this.getAttribute(key) ?? def);
    return Number.isFinite(n) ? n : def;
  }
  protected has(key: string) {
    return this.hasAttribute(key) && this.getAttribute(key)?.toLowerCase() !== "false";
  }
  protected get settings(): Element | null {
    return this.closest("cv-config-provider");
  }
  get size() {
    return this.str(
      "size",
      this.closest("cv-form-item[size],cv-form[size],cv-config-provider[size]")?.getAttribute(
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
          'cv-config-provider[disabled]:not([disabled="false"]),cv-form[disabled]:not([disabled="false"])',
        );
  }
  set disabled(v: boolean) {
    if (v) this.setAttribute("disabled", "");
    else this.removeAttribute("disabled");
  }
  protected read(k: string, def: any = "") {
    if (k in this.supplied) return this.supplied[k];
    const raw = this.getAttribute(k);
    if (raw === null) return def;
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
    const nodes = Array.from(this.children).filter((n) => n.matches("cv-option,option"));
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
        if (!e.composedPath().includes(this)) close();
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
    this.addEventListener("cv-config", () => this.refresh(), { signal: this.signal });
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
