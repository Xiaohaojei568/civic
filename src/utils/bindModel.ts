import { reactive, watch, type Reactive } from "@vue/reactivity";
import { vLoading } from "../package/Feedback/Feedback";

type Dict = Record<string, any>;
type Target = HTMLElement & Dict;
type Root = HTMLElement | ShadowRoot | Document;

const scopes = new WeakMap<Node, { destroy(): void; refresh(): void }>();
const directive =
  /^(?:(v-model|v-module|v-bind|v-text|(?=:))(?::([a-z][\w-]*))?((?:\.(?:trim|number|lazy|json))*)|v-loading((?:\.(?:lock|fullscreen|body))*))$/;
const forbidden = new Set(["__proto__", "prototype", "constructor"]);

// 只解析属性路径，模板字符串不会作为 JavaScript 执行。
function pathParts(path: string) {
  const parts = path
    .trim()
    .replace(/\[(\d+)\]/g, ".$1")
    .split(".");
  if (parts.some((key) => forbidden.has(key) || !/^(?:[\p{L}_$][\p{L}\p{N}_$]*|\d+)$/u.test(key)))
    throw new TypeError(`无效的绑定路径：${path}`);
  return parts;
}
function read(state: Dict, parts: string[]) {
  let current: any = state;
  for (const key of parts) {
    if (current == null) return undefined;
    const value = current[key];
    if (!Object.hasOwn(current, key)) return undefined;
    current = value;
  }
  return current;
}
function assign(state: Dict, parts: string[], value: unknown) {
  let current = state;
  for (const [i, key] of parts.slice(0, -1).entries()) {
    if (!Object.hasOwn(current, key) || current[key] == null)
      current[key] = /^\d+$/.test(parts[i + 1]) ? [] : {};
    if (typeof current[key] !== "object")
      throw new TypeError(`绑定路径 ${parts.join(".")} 中 ${key} 不是对象`);
    current = current[key];
  }
  current[parts.at(-1)!] = value;
}

export function targetName(el: Target, arg?: string) {
  if (arg === "visible" || arg === "open") {
    if (el.matches("cv-dialog,cv-drawer,cv-message-box,cv-tour")) return "open";
    if ("popupVisible" in el) return "popup-visible";
  }
  if (arg) return arg === "model-value" ? "value" : arg;
  if (el instanceof HTMLInputElement && ["checkbox", "radio"].includes(el.type)) return "checked";
  switch (el.localName) {
    case "cv-checkbox":
    case "cv-radio":
      return el.querySelector("cv-option,option") ||
        el.options?.length ||
        el.hasAttribute("options") ||
        el.hasAttribute(":options") ||
        el.hasAttribute("v-bind:options")
        ? "value"
        : "checked";
    case "cv-message":
    case "cv-notification":
    case "cv-tooltip":
    case "cv-popover":
    case "cv-popconfirm":
      return "popup-visible";
    case "cv-splitter":
      return "sizes";
    case "cv-progress":
      return "percentage";
    case "cv-steps":
      return "active";
    case "cv-loading":
    case "cv-skeleton":
      return "loading";
    case "cv-form":
      return "model";
    case "cv-table":
    case "cv-table-v2":
      return "selection";
    case "cv-tree":
    case "cv-tree-v2":
      return el.hasAttribute("show-checkbox") && el.getAttribute("show-checkbox") !== "false"
        ? "checked-keys"
        : "value";
    case "cv-upload":
      return "file-list";
    case "cv-dialog":
    case "cv-drawer":
    case "cv-message-box":
    case "cv-tour":
      return "open";
    default:
      return "value";
  }
}

// 默认开启的属性需要显式的 "false" 才能关闭。
const enabledByDefault = new Set([
  "controls",
  "hide-on-click",
  "show-indicators",
  "show-arrow",
  "closable",
  "close-on-press-escape",
  "close-on-click-modal",
  "show-close",
  "pause-on-hover",
  "teleported",
  "persistent",
  "enterable",
  "show-cancel-button",
  "show-confirm-button",
  "modal",
  "lock-scroll",
  "with-header",
  "close-on-hash-change",
  "validate-event",
  "trigger-on-focus",
  "loop-navigation",
  "reserve-keyword",
  "validate-on-rule-change",
  "status-icon",
  "inline-message",
  "expand-on-click-node",
  "autoplay",
  "loop",
  "show-text",
  "show-message",
]);
const properties = new Set([
  "value",
  "active-value",
  "inactive-value",
  "checked",
  "model",
  "data",
  "options",
  "columns",
  "rules",
  "current-page",
  "page-size",
  "selection",
  "file-list",
  "popup-visible",
  "scroll-into-view-options",
  "sizes",
]);
const customEvents: Record<string, string> = {
  "popup-visible": "visible-change",
  "checked-keys": "check-change",
  selection: "selection-change",
  "page-size": "size-change",
  "current-page": "current-change",
};
function fallbackValue(key: string) {
  switch (key) {
    case "active-value":
      return true;
    case "inactive-value":
      return false;
    case "scroll-into-view-options":
      return { block: "center" };
    case "rules":
    case "model":
      return {};
    case "popup-visible":
    case "checked":
      return false;
    case "value":
      return "";
    case "current-page":
      return 1;
    case "page-size":
      return 10;
    default:
      return [];
  }
}
export function apply(el: Target, key: string, value: any) {
  if (
    el.matches("cv-message-box,cv-dialog,cv-drawer") &&
    ["input-validator", "input-pattern", "before-close"].includes(key)
  ) {
    el[key.replace(/-([a-z])/g, (_, s: string) => s.toUpperCase())] = value;
    return;
  }
  if (el.localName === "cv-progress" && (key === "color" || key === "format")) {
    el[key] = value;
    return;
  }
  if (el.matches("cv-message,cv-notification") && (key === "message" || key === "progress")) {
    el[key] = value;
    return;
  }
  if (key === "virtual-ref" && el.matches("cv-tooltip,cv-popover,cv-popconfirm")) {
    el.virtualRef = value;
    return;
  }
  if (el.localName === "cv-input" && ["formatter", "parser", "count-graphemes"].includes(key)) {
    el[key === "count-graphemes" ? "countGraphemes" : key] = value;
    return;
  }
  if (el.localName === "cv-switch" && key === "before-change") {
    el.beforeChange = value;
    return;
  }
  if (
    ["fetch-suggestions", "remote-method", "filter-method", "filter-option"].includes(key) &&
    el.matches("cv-select,cv-select-v2,cv-tree-select,cv-cascader,cv-autocomplete,cv-mention")
  ) {
    el[key.replace(/-([a-z])/g, (_, s: string) => s.toUpperCase())] = value;
    return;
  }
  if (key === "#text") {
    const text = String(value ?? "");
    if (el.textContent !== text) el.textContent = text;
    return;
  }
  if (key === "checked-keys" && el.setCheckedKeys) {
    el.setCheckedKeys(value ?? []);
    return;
  }
  if (key === "checked" && (el instanceof HTMLInputElement || el.matches("cv-checkbox,cv-radio"))) {
    const radio = el instanceof HTMLInputElement ? el.type === "radio" : isRadioOption(el);
    el.checked = radio
      ? String(value) === String(el.value)
      : Array.isArray(value)
        ? value.includes(el.value)
        : !!value;
    return;
  }
  if (key === "value" && el instanceof HTMLSelectElement && el.multiple) {
    for (const option of el.options)
      option.selected = Array.isArray(value) && value.includes(option.value);
    return;
  }
  if (key === "open" && el.matches("cv-dialog,cv-drawer,cv-message-box,cv-tour")) {
    if (!value) {
      el.removeAttribute("open");
      el.removeAttribute("visible");
    }
    el.value = !!value;
    return;
  }
  const prop = key.replace(/-([a-z])/g, (_, s: string) => s.toUpperCase());
  if (properties.has(key) && prop in el) {
    const next = value ?? fallbackValue(key);
    if (typeof next === "object" || !Object.is(el[prop], next)) el[prop] = next;
    return;
  }
  if (key === "type" && (el.localName === "cv-button" || el.localName === "cv-button-group")) {
    el.type = value ?? "";
    return;
  }
  const explicitBoolean =
    key.startsWith("aria-") ||
    (el.localName.startsWith("cv-") && enabledByDefault.has(key)) ||
    (key === "mask" && el.localName === "cv-tour") ||
    (key === "loading" && el.matches("cv-loading,cv-skeleton"));
  if (value == null || (value === false && !explicitBoolean)) el.removeAttribute(key);
  else {
    const raw =
      typeof value === "object"
        ? JSON.stringify(value)
        : value === true && !explicitBoolean
          ? ""
          : String(value);
    if (el.getAttribute(key) !== raw) el.setAttribute(key, raw);
  }
}
function isRadioOption(el: Target) {
  return (
    el.localName === "cv-radio" &&
    (el.hasAttribute("value") || el.hasAttribute(":value") || el.hasAttribute("v-bind:value"))
  );
}
export function valueFrom(el: Target, event: Event, key: string, old: any) {
  if (key === "model") return { ...old, ...el.model };
  if (key === "checked" && (el instanceof HTMLInputElement || el.matches("cv-checkbox,cv-radio"))) {
    if ((el instanceof HTMLInputElement && el.type === "radio") || isRadioOption(el))
      return el.checked ? el.value : old;
    if (Array.isArray(old))
      return el.checked ? [...new Set([...old, el.value])] : old.filter((x) => x !== el.value);
    return el.checked;
  }
  if (event instanceof CustomEvent) return event.detail;
  if (el instanceof HTMLSelectElement && el.multiple)
    return [...el.selectedOptions].map((o) => o.value);
  return el.value;
}
export function modelEvents(key: string) {
  return key === "model"
    ? ["input", "change", "reset"]
    : [customEvents[key] ?? "update:modelValue"];
}
function bind(el: Target, attr: Attr, state: Dict) {
  const found = directive.exec(attr.name);
  if (!found) return;
  const [, kind, arg, mods, loadingMods] = found;
  if (loadingMods !== undefined) {
    const modifiers = Object.fromEntries(loadingMods.split(".").filter(Boolean).map(k => [k, true]));
    const path = pathParts(attr.value);
    const stop = watch(() => read(state, path), value => vLoading.updated(el, { value, modifiers }), {
      immediate: true,
    });
    return () => {
      stop();
      vLoading.beforeUnmount(el);
    };
  }
  const model = kind === "v-model" || kind === "v-module";
  if (!model && kind !== "v-text" && !arg) return;
  const key = kind === "v-text" ? "#text" : targetName(el, arg);
  if (/^(on|srcdoc$|innerhtml$|outerhtml$)/i.test(key)) throw new TypeError("不支持绑定该属性");
  const path = pathParts(attr.value);
  const getter = () => read(state, path);
  const option =
    key === "checked" && el.matches("cv-checkbox,cv-radio")
      ? (el.getAttribute(":value") ?? el.getAttribute("v-bind:value"))
      : null;
  const optionPath = option && pathParts(option);
  const stop = watch(
    () => {
      // 选项的值变化时，即使选中项未变也需要重新判断勾选状态。
      if (optionPath) read(state, optionPath);
      return getter();
    },
    (value) => apply(el, key, key === "#text" && mods === ".json" ? JSON.stringify(value) : value),
    { deep: true, immediate: true },
  );
  const controller = new AbortController();
  const { signal } = controller;
  if (model) {
    const native = !el.localName.startsWith("cv-");
    const names = mods.includes(".lazy")
      ? ["change"]
      : native
        ? key === "checked" || el instanceof HTMLSelectElement
          ? ["change"]
          : ["input", "compositionend"]
        : modelEvents(key);
    const sync = (event: Event) => {
      if (event.target !== el && key !== "model") return;
      if (event instanceof InputEvent && event.isComposing) return;
      let next = valueFrom(el, event, key, getter());
      if (mods.includes(".trim") && typeof next === "string") next = next.trim();
      if (
        mods.includes(".number") &&
        typeof next === "string" &&
        next.trim() !== "" &&
        Number.isFinite(Number(next))
      )
        next = Number(next);
      assign(state, path, next);
    };
    for (const name of names) el.addEventListener(name, sync, { signal });
  }
  return () => {
    stop();
    controller.abort();
  };
}

function nearestScope(node: Node | null): Node | undefined {
  while (node) {
    if (scopes.has(node)) return node;
    node = node.parentNode;
  }
}
/** 绑定受信任的模板。通过 state 更新数据，卸载作用域时调用 destroy。 */
export function bindModel<T extends object>(root: Root | string, initial: T): {
  state: Reactive<T>;
  destroy(): void;
  refresh(): void;
} {
  const target = typeof root === "string" ? document.querySelector<HTMLElement>(root) : root;
  if (!target) throw new Error(`找不到绑定根节点：${root}`);
  scopes.get(target)?.destroy();
  const state = reactive(initial);
  const bound = new Map<HTMLElement, Array<() => void>>();
  const unbind = (el: HTMLElement) => {
    bound.get(el)?.forEach((dispose) => dispose());
    bound.delete(el);
  };
  const connect = (el: HTMLElement) => {
    if (bound.has(el) || nearestScope(el) !== target) return;
    const bindings: Array<() => void> = [];
    try {
      const directives = [...el.attributes].filter((attr) => directive.test(attr.name));
      const isModel = (attr: Attr) => Number(/^v-mod(el|ule)/.test(attr.name));
      // 先设置选项值和显示模式，避免 v-model 依赖 HTML 属性的书写顺序。
      for (const attr of directives.sort((a, b) => isModel(a) - isModel(b))) {
        const cleanup = bind(el, attr, state);
        if (cleanup) bindings.push(cleanup);
      }
    } catch (e) {
      bindings.forEach((stop) => stop());
      throw e;
    }
    if (bindings.length) bound.set(el, bindings);
  };
  function refresh() {
    for (const el of bound.keys()) if (nearestScope(el) !== target) unbind(el);
    if (target instanceof HTMLElement) connect(target);
    target!.querySelectorAll<HTMLElement>("*").forEach((el) => {
      if (el instanceof HTMLElement) connect(el);
    });
  }
  const observer = new MutationObserver((records) => {
    let dirty = false;
    for (const record of records) {
      if (record.type === "attributes" && directive.test(record.attributeName!)) {
        unbind(record.target as HTMLElement);
        dirty = true;
      }
      if (
        record.type === "childList" &&
        [...record.addedNodes, ...record.removedNodes].some((n) => n.nodeType === 1)
      )
        dirty = true;
    }
    if (dirty) refresh();
  });
  const parent = nearestScope(target.parentNode);
  function destroy() {
    if (scopes.get(target!) !== handle) return;
    observer.disconnect();
    for (const el of bound.keys()) unbind(el);
    scopes.delete(target!);
    if (parent) scopes.get(parent)?.refresh();
  }
  const handle = { state, destroy, refresh };
  scopes.set(target, handle);
  if (parent) scopes.get(parent)?.refresh();
  try {
    refresh();
  } catch (error) {
    destroy();
    throw error;
  }
  observer.observe(target, { subtree: true, attributes: true, childList: true });
  return handle;
}
