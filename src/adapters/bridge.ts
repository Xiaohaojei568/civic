import { apply, modelEvents, targetName, valueFrom } from "../utils/bindModel";

type Props = Record<string, any>;
const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const active = new WeakMap<HTMLElement, { keys: Set<string>; controller: AbortController }>();
const reactModels: Record<string, string> = {
  onValueChange: "model-value",
  onCurrentPageChange: "current-page",
  onPageSizeChange: "page-size",
  onVisibleChange: "visible",
  onOpenChange: "open",
};
const invoke = (listener: any, value: unknown) => {
  if (Array.isArray(listener)) listener.forEach((fn) => fn(value));
  else if (typeof listener === "function") listener(value);
};

export function release(el: HTMLElement) {
  active.get(el)?.controller.abort();
  active.delete(el);
}

// 由框架管理 children、样式与 DOM 引用。对象、布尔值与模型回写共用 HTML 的映射。
export function syncElement(el: HTMLElement, props: Props, framework: "vue" | "react") {
  const previous = active.get(el);
  previous?.controller.abort();
  const controller = new AbortController();
  const keys = new Set<string>();
  active.set(el, { keys, controller });
  const values = new Map<string, any>();
  const changes = new Map<string, any>();
  const listen = (name: string, fn: EventListener) =>
    el.addEventListener(name, fn, { signal: controller.signal });
  for (const [name, value] of Object.entries(props)) {
    if (
      ["class", "className", "style", "children", "ref", "key", "slot", "modelModifiers"].includes(
        name,
      )
    )
      continue;
    if (name.startsWith("onUpdate:")) {
      changes.set(kebab(name.slice(9)), value);
    } else if (framework === "react" && Object.hasOwn(reactModels, name)) {
      changes.set(reactModels[name], value);
    } else if (/^on[A-Z]/.test(name)) {
      const event = kebab(name.slice(2)).slice(1);
      listen(event, (e) => {
        if (e.target === el || !(e instanceof CustomEvent)) invoke(value, e);
      });
    } else if (!/^on|^(?:innerHTML|outerHTML|srcdoc|dangerouslySetInnerHTML)$/i.test(name)) {
      const prop =
        framework === "react" && name === "value" && props.onValueChange
          ? "model-value"
          : kebab(name);
      values.set(prop, value);
    }
  }
  const write = (key: string, value: any) => {
    keys.add(key);
    // 子项的 value 是供父组读取的选项键，不是自身的模型。
    if (key === "value" && el.matches("cv-radio,cv-checkbox") && !el.hasAttribute("options")) {
      if (value == null) el.removeAttribute("value");
      else if (el.getAttribute("value") !== String(value)) el.setAttribute("value", String(value));
      if (value != null) (el as HTMLElementTagNameMap["cv-radio"]).value = value;
    } else apply(el, key, value);
  };
  for (const [name, value] of values) {
    if (name !== "model-value") write(targetName(el, name), value);
  }
  if (values.has("model-value")) write(targetName(el), values.get("model-value"));
  for (const key of previous?.keys ?? []) if (!keys.has(key)) apply(el, key, undefined);
  for (const [name, listener] of changes) {
    const key = targetName(el, name === "model-value" ? undefined : name);
    for (const event of modelEvents(key)) {
      listen(event, (e) => {
        if (e.target !== el && key !== "model") return;
        const next = valueFrom(el, e, key, values.get(name));
        invoke(listener, next);
      });
    }
  }
}
