import { apply, modelEvents, targetName, valueFrom } from "../utils/model";

type Props = Record<string, any>;
const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const active = new WeakMap<HTMLElement, { keys: Set<string>; controller: AbortController }>();
const reactModels: Record<string, string> = {
  onFileListChange: "file-list",
  onValueChange: "model-value",
  onCurrentPageChange: "current-page",
  onPageSizeChange: "page-size",
  onVisibleChange: "visible",
  onOpenChange: "open",
};
const invoke = (listener: any, ...args: unknown[]) => {
  if (Array.isArray(listener)) listener.forEach((fn) => fn(...args));
  else if (typeof listener === "function") listener(...args);
};

// 表格的 Vue 回调使用位置参数，HTML 和 React 保留原始 DOM 事件。
function tableArgs(e: CustomEvent & { column?: unknown; sourceEvent?: Event }) {
  const d = e.detail;
  switch (e.type) {
    case "select": return [d.selection, d.row];
    case "select-all": case "selection-change": case "filter-change":
    case "sort-change": case "scroll": return [d];
    case "current-change": return [d.currentRow, d.oldCurrentRow];
    case "expand-change": return [d.row, d.expandedRows ?? d.expanded];
    case "row-click": return [d, e.column, e.sourceEvent];
    case "row-dblclick": case "row-contextmenu": return [d.row, d.column, d.event];
    case "cell-click": case "cell-dblclick": case "cell-contextmenu":
    case "cell-mouse-enter": case "cell-mouse-leave": return [d.row, d.column, d.cell, d.event];
    case "header-click": case "header-contextmenu": return [d.column, d.event];
    case "header-dragend": return [d.newWidth, d.oldWidth, d.column, d.event];
    default: return [e];
  }
}

// 原生入口统一发 CustomEvent。Vue 的组合事件在这里拆成各个回调参数。
function vueArgs(el: HTMLElement, e: CustomEvent & {
  sourceEvent?: Event; direction?: string; movedKeys?: unknown[]; previous?: number;
  data?: unknown; checked?: boolean; indeterminate?: boolean; indexPath?: string[]; item?: unknown;
}) {
  const d = e.detail;
  switch (el.localName) {
    case "csdn-table": return tableArgs(e);
    case "csdn-menu":
      if (e.type === "select") return [d, e.indexPath, e.item];
      if (e.type === "open" || e.type === "close") return [d, e.indexPath];
      break;
    case "csdn-dropdown":
      if (e.type === "command") return [d];
      break;
    case "csdn-tag":
      if (e.type === "close") {
        // 监听关闭时，由使用者决定是否从列表中移除标签。
        e.preventDefault();
        return [d];
      }
      break;
    case "csdn-tree":
    case "csdn-tree-v2": {
      const virtual = el.localName === "csdn-tree-v2";
      const tree = el as HTMLElementTagNameMap["csdn-tree"];
      switch (e.type) {
        case "node-click": return virtual ? [d, tree.getNode(d), e.sourceEvent] : [d, tree.getNode(d), tree, e.sourceEvent];
        case "node-contextmenu": return [d.event, d.data, tree.getNode(d.data), tree];
        case "node-collapse": case "node-expand": return virtual ? [d, tree.getNode(d)] : [d, tree.getNode(d), tree];
        case "current-change": return [d, d == null ? null : tree.getNode(d)];
        case "check-change": return virtual ? [e.data, e.checked] : [e.data, e.checked, e.indeterminate];
        case "check": return [d.data, d];
        case "node-drag-start": return [d.draggingNode, d.event];
        case "node-drop": case "node-drag-end": return [d.draggingNode, d.dropNode, d.type, d.event];
        case "node-drag-enter": case "node-drag-leave": case "node-drag-over": return [d.draggingNode, d.dropNode, d.event];
      }
      break;
    }
    case "csdn-transfer":
      if (e.type === "change") return [d, e.direction, e.movedKeys];
      if (e.type === "left-check-change" || e.type === "right-check-change") return [d.keys, d.moved];
      break;
    case "csdn-collapse":
    case "csdn-countdown":
    case "csdn-check-tag":
      if (e.type === "change") return [d];
      break;
    case "csdn-image":
    case "csdn-image-viewer":
      if (e.type === "switch" || e.type === "rotate") return [d];
      break;
    case "csdn-carousel":
    case "csdn-steps":
      if (e.type === "change") return [d, e.previous];
      break;
    case "csdn-splitter":
      if (e.type === "resize-start" || e.type === "resize-end") return [d, (el as HTMLElementTagNameMap["csdn-splitter"]).sizes];
      if (e.type === "resize") return [d.index, d.sizes];
      if (e.type === "collapse") return [d.index, d.type, d.sizes];
      break;
    case "csdn-scrollbar":
      if (e.type === "scroll" || e.type === "end-reached") return [d];
      break;
    case "csdn-drawer":
      if (["resize-start", "resize", "resize-end"].includes(e.type)) return [e.sourceEvent, d];
      break;
    case "csdn-pagination":
      if (e.type === "change") {
        const pager = el as HTMLElementTagNameMap["csdn-pagination"];
        return [pager.currentPage, pager.pageSize];
      }
      if (["size-change", "current-change", "prev-click", "next-click"].includes(e.type)) return [d];
      break;
    case "csdn-form":
      if (e.type === "validate") return [d.prop, d.valid, d.message];
      break;
  }
  return [e];
}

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
    const hook = kebab(name);
    if (el.localName === "csdn-upload" && /^on-(preview|remove|change|exceed|progress|success|error)$/.test(hook)) {
      values.set(hook, value);
    } else if (name.startsWith("onUpdate:")) {
      changes.set(kebab(name.slice(9)), value);
    } else if (framework === "react" && Object.hasOwn(reactModels, name)) {
      changes.set(reactModels[name], value);
    } else if (/^on[A-Z]/.test(name)) {
      const event = kebab(name.slice(2)).slice(1);
      listen(event, (e) => {
        if (!(e instanceof CustomEvent)) invoke(value, e);
        else if (e.target === el) invoke(value, ...(framework === "vue" ? vueArgs(el, e) : [e]));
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
    if (key === "value" && el.matches("csdn-radio,csdn-checkbox") && !el.hasAttribute("options")) {
      if (value == null) el.removeAttribute("value");
      else if (el.getAttribute("value") !== String(value)) el.setAttribute("value", String(value));
      if (value != null) (el as HTMLElementTagNameMap["csdn-radio"]).value = value;
    } else if (key !== "rules" || (el as any).rules !== value) apply(el, key, value);
  };
  if (el.localName === "csdn-popover" || el.localName === "csdn-tooltip") {
    const floating = el as HTMLElementTagNameMap["csdn-popover"];
    const visible = values.get("visible");
    const controlled = visible != null && !changes.has("visible");
    floating.controlledVisible = controlled ? visible !== false && visible !== "false" : undefined;
    if (controlled) {
      values.delete("visible");
      keys.add("popup-visible");
    }
  }
  for (const [name, value] of values) {
    if (name !== "model-value") write(targetName(el, name), value);
  }
  if (values.has("model-value")) write(targetName(el), values.get("model-value"));
  if (framework === "vue" && el.localName === "csdn-form" && values.get("model") && !values.has("model-value")) {
    for (const name of modelEvents("model"))
      listen(name, () => Object.assign(values.get("model"), (el as HTMLElementTagNameMap["csdn-form"]).model));
  }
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
