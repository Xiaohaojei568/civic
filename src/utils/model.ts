type Target = HTMLElement & Record<string, any>;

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
