import { apply, modelEvents, targetName, valueFrom } from "./model";
import { reactive, watch } from "@vue/reactivity";
import { vLoading } from "./loadingDirective";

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
    key === "checked" && el.matches("csdn-checkbox,csdn-radio")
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
    const native = !el.localName.startsWith("csdn-");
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
  state: T;
  destroy(): void;
  refresh(): void;
} {
  const target = typeof root === "string" ? document.querySelector<HTMLElement>(root) : root;
  if (!target) throw new Error(`找不到绑定根节点：${root}`);
  scopes.get(target)?.destroy();
  // 原生模板接收普通数据，公开类型沿用调用方传入的字段。
  const state = reactive(initial) as T;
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
