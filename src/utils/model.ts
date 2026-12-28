type Target = HTMLElement & Record<string, any>;

export function targetName(el: Target, arg?: string) {
  if (arg === "visible" || arg === "open") {
    if (el.matches("csdn-dialog,csdn-drawer,csdn-message-box,csdn-tour")) return "open";
    if ("popupVisible" in el) return "popup-visible";
  }
  if (arg) return arg === "model-value" ? "value" : arg;
  if (el instanceof HTMLInputElement && ["checkbox", "radio"].includes(el.type)) return "checked";
  switch (el.localName) {
    case "csdn-check-tag":
      return "checked";
    case "csdn-checkbox":
    case "csdn-radio":
      return el.querySelector("csdn-option,option") ||
        el.options?.length ||
        el.hasAttribute("options") ||
        el.hasAttribute(":options") ||
        el.hasAttribute("v-bind:options")
        ? "value"
        : "checked";
    case "csdn-message":
    case "csdn-notification":
    case "csdn-tooltip":
    case "csdn-popover":
    case "csdn-popconfirm":
      return "popup-visible";
    case "csdn-splitter":
      return "sizes";
    case "csdn-progress":
      return "percentage";
    case "csdn-steps":
      return "active";
    case "csdn-loading":
    case "csdn-skeleton":
      return "loading";
    case "csdn-form":
      return "model";
    case "csdn-table":
    case "csdn-table-v2":
      return "selection";
    case "csdn-tree":
    case "csdn-tree-v2":
      return el.hasAttribute("show-checkbox") && el.getAttribute("show-checkbox") !== "false"
        ? "checked-keys"
        : "value";
    case "csdn-upload":
      return "value";
    case "csdn-dialog":
    case "csdn-drawer":
    case "csdn-message-box":
    case "csdn-tour":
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
  "auto-upload",
  "reserve-keyword",
  "validate-on-rule-change",
  "status-icon",
  "inline-message",
  "expand-on-click-node",
  "auto-expand-parent",
  "check-on-click-leaf",
  "show-all-levels",
  "show-header",
  "show-zero",
  "show-file-list",
  "marker",
  "collapse-transition",
  "ellipsis",
  "show-tooltip",
  "show-input-controls",
  "allow-drag-last-column",
  "resizable",
  "select-on-indeterminate",
  "infinite",
  "autoplay",
  "loop",
  "show-text",
  "show-message",
]);
const properties = new Set([
  "value",
  "true-value",
  "false-value",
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
  "current",
  "steps",
]);
const customEvents: Record<string, string> = {
  "file-list": "update:file-list",
  "popup-visible": "visible-change",
  "checked-keys": "check-change",
  current: "update:current",
  size: "update:size",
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
  const field = key.replace(/-([a-z])/g, (_, s: string) => s.toUpperCase());
  if (el.localName === "csdn-option" && key === "value") {
    // 声明式选项没有构造函数。对象保留引用，数字和布尔值也不经过字符串转换。
    const previous = el.value;
    if (typeof value === "string" || value == null) {
      delete el.value;
      if (value == null) el.removeAttribute("value");
      else if (el.getAttribute("value") !== value) el.setAttribute("value", value);
    } else {
      el.value = value;
      el.removeAttribute("value");
    }
    if (!Object.is(previous, el.value)) el.dispatchEvent(new Event("csdn-option-change", { bubbles: true }));
    return;
  }
  if (el.localName === "csdn-page-header" && key === "icon" && (value === null || value === false)) {
    el.setAttribute("icon", "none");
    return;
  }
  if (el.localName === "csdn-badge" && key === "hidden") {
    el.setAttribute("hidden", String(!!value));
    return;
  }
  if ((el.localName === "csdn-tabs" && key === "before-leave") ||
      (el.localName === "csdn-collapse" && key === "before-collapse")) {
    el[field] = value;
    return;
  }
  if ((el.localName === "csdn-pagination" && key === "append-size-to") ||
      (el.matches("csdn-popover,csdn-tooltip,csdn-popconfirm") && ["append-to", "popper-options", "popper-style"].includes(key)) ||
      (el.localName === "csdn-table-v2" &&
        ["header-class", "header-props", "header-cell-props", "row-class", "row-props", "row-event-handlers",
          "cell-props", "data-getter", "fixed-data"].includes(key)) ||
      (["append-to", "popper-options"].includes(key) &&
        el.matches("csdn-select,csdn-select-v2,csdn-cascader,csdn-tree-select,csdn-autocomplete,csdn-mention,csdn-date-picker,csdn-datetime-picker,csdn-time-picker,csdn-color-picker,csdn-time-select")) ||
      (el.localName === "csdn-config-provider" &&
        ["locale", "button", "link", "card", "dialog", "table", "message", "value-on-clear", "empty-values"].includes(key)) ||
      (el.localName === "csdn-affix" && key === "append-to") ||
      (el.localName === "csdn-dropdown" && key === "button-props") ||
      (el.localName === "csdn-menu" && key === "router") ||
      (el.localName === "csdn-menu-item" && key === "route") ||
      (el.localName === "csdn-tour" && ["append-to", "content-style", "mask"].includes(key)) ||
      (el.localName === "csdn-tour-step" && ["target", "content-style", "next-button-props", "prev-button-props"].includes(key)) ||
      (el.matches("csdn-dialog,csdn-drawer") && ["append-to", "transition", "resizable"].includes(key)) ||
      (el.matches("csdn-select,csdn-select-v2,csdn-cascader,csdn-tree-select,csdn-autocomplete,csdn-mention") &&
        ["value-on-clear", "empty-values", "popper-style"].includes(key)) ||
      (el.localName === "csdn-calendar" && ["range", "formatter", "date-cell"].includes(key)) ||
      (el.matches("csdn-time-select,csdn-color-picker,csdn-color-picker-panel") &&
        ["popper-style", "popper-class", "hue-slider-class", "hue-slider-style", "predefine", "value-on-clear", "empty-values"].includes(key))) {
    el[field] = value;
    return;
  }
  if ((el.localName === "csdn-statistic" && key === "formatter") ||
      (el.localName === "csdn-upload" && ["headers", "data", "before-upload", "before-remove", "http-request",
        "on-preview", "on-remove", "on-success", "on-error", "on-progress", "on-change", "on-exceed"].includes(key)) ||
      (el.localName === "csdn-slider" && ["marks", "format-tooltip", "format-value-text"].includes(key)) ||
      (el.localName === "csdn-transfer" && ["filter-method", "render-content", "format"].includes(key))) {
    el[field] = value;
    return;
  }
  if ((el.localName === "csdn-dropdown" && key === "virtual-ref") ||
      (el.localName === "csdn-anchor" && key === "container") || (el.matches("csdn-affix,csdn-backtop") && key === "target")) {
    if (typeof value !== "string") {
      el.removeAttribute(key);
      el[field] = value;
      return;
    }
    el[field] = undefined;
  }
  if (el.localName === "csdn-table-column" && ["formatter", "cell-renderer", "render-header", "render-expand", "render-filter-icon", "sort-method", "sort-by", "index",
    "selectable", "filter-method", "tooltip-formatter"].includes(key)) {
    if (typeof value === "function" || typeof el[field] === "function") {
      el[field] = typeof value === "function" ? value : undefined;
      (el.closest("csdn-table,csdn-table-v2") as HTMLElementTagNameMap["csdn-table"] | null)?.doLayout();
      if (typeof value === "function") return;
    }
  }
  const dateControl = el.matches("csdn-date-picker,csdn-datetime-picker,csdn-time-picker,csdn-date-picker-panel");
  if (dateControl && [
    "disabled-date", "disabled-hours", "disabled-minutes", "disabled-seconds", "cell-class-name",
    "shortcuts", "default-value", "default-time", "value-on-clear", "popper-style", "empty-values",
  ].includes(key)) {
    el[field] = value;
    return;
  }
  if (el.matches("csdn-tree,csdn-tree-v2,csdn-tree-select") && ["load", "allow-drag", "allow-drop", "render-content", "cache-data"].includes(key)) {
    el[field] = value;
    return;
  }
  if (el.matches("csdn-table,csdn-table-v2") && [
    "load", "header-row-class-name", "header-cell-class-name", "header-row-style", "header-cell-style",
    "row-key", "row-class-name", "row-style", "cell-class-name", "cell-style", "summary-method",
    "span-method", "row-expandable", "tooltip-formatter",
  ].includes(key)) {
    if (typeof value === "function") {
      el.removeAttribute(key);
      el[field] = value;
      return;
    }
    if (typeof el[field] === "function") el[field] = undefined;
  }
  if (el.localName === "csdn-form-item" && key === "prop") {
    el.prop = value ?? "";
    return;
  }
  if (
    el.matches("csdn-message-box,csdn-dialog,csdn-drawer") &&
    ["input-validator", "input-pattern", "before-close"].includes(key)
  ) {
    el[key.replace(/-([a-z])/g, (_, s: string) => s.toUpperCase())] = value;
    return;
  }
  if (el.localName === "csdn-progress" && (key === "color" || key === "format")) {
    el[key] = value;
    return;
  }
  if (el.matches("csdn-message,csdn-notification") && (key === "message" || key === "progress")) {
    el[key] = value;
    return;
  }
  if (key === "virtual-ref" && el.matches("csdn-tooltip,csdn-popover,csdn-popconfirm")) {
    el.virtualRef = value;
    return;
  }
  if (el.matches("csdn-input,csdn-input-number") && ["formatter", "parser", "count-graphemes"].includes(key)) {
    el[key === "count-graphemes" ? "countGraphemes" : key] = value;
    return;
  }
  if ((el.localName === "csdn-input-otp" && ["validator", "separator"].includes(key)) ||
      (el.localName === "csdn-input-tag" && key === "delimiter") ||
      (el.localName === "csdn-input-number" && key === "value-on-clear")) {
    el[field] = value;
    return;
  }
  if (el.localName === "csdn-switch" && key === "before-change") {
    el.beforeChange = value;
    return;
  }
  if (
    ["fetch-suggestions", "remote-method", "filter-method", "filter-option", "check-is-whole", "before-filter"].includes(key) &&
    el.matches("csdn-select,csdn-select-v2,csdn-tree-select,csdn-cascader,csdn-autocomplete,csdn-mention")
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
  if (key === "checked" && (el instanceof HTMLInputElement || el.matches("csdn-checkbox,csdn-radio"))) {
    const radio = el instanceof HTMLInputElement ? el.type === "radio" : isRadioOption(el);
    el.checked = radio
      ? String(value) === String(el.value)
      : Array.isArray(value)
        ? value.includes(el.value)
        : el.localName === "csdn-checkbox" ? Object.is(el.trueValue, value) : !!value;
    return;
  }
  if (key === "value" && el instanceof HTMLSelectElement && el.multiple) {
    for (const option of el.options)
      option.selected = Array.isArray(value) && value.includes(option.value);
    return;
  }
  if (key === "open" && el.matches("csdn-dialog,csdn-drawer,csdn-message-box,csdn-tour")) {
    if (!value) {
      el.removeAttribute("open");
      el.removeAttribute("visible");
    }
    el.value = !!value;
    return;
  }
  const prop = field;
  if (["props", "filter-node-method", "filter-method"].includes(key) && prop in el) {
    el[prop] = value;
    return;
  }
  if (properties.has(key) && prop in el) {
    const next = value ?? fallbackValue(key);
    if (typeof next === "object" || !Object.is(el[prop], next)) el[prop] = next;
    return;
  }
  if (key === "type" && (el.localName === "csdn-button" || el.localName === "csdn-button-group")) {
    el.type = value ?? "";
    return;
  }
  const explicitBoolean =
    key.startsWith("aria-") ||
    (el.localName === "csdn-button" && key === "disabled") ||
    (el.localName === "csdn-infinite-scroll" && key === "immediate") ||
    (el.localName === "csdn-table-column" && ["filter-multiple", "show-overflow-tooltip"].includes(key)) ||
    (el.localName === "csdn-table" && key === "fit") ||
    (el.localName === "csdn-link" && key === "underline") ||
    (el.localName === "csdn-tour" && key === "target-area-clickable") ||
    (["plain", "round", "dashed", "text", "auto-insert-space", "draggable", "align-center", "overflow",
      "show-overflow-tooltip"].includes(key) && !!el.closest("csdn-config-provider")) ||
    (el.localName === "csdn-select-v2" && key === "fit-input-width") ||
    (el.localName === "csdn-color-picker-panel" && key === "border") ||
    (el.matches("csdn-time-select,csdn-color-picker") && ["editable", "clearable"].includes(key)) ||
    (dateControl && ["border", "editable", "automatic-dropdown", "show-footer", "show-confirm", "clearable", "save-on-blur", "show-now"].includes(key)) ||
    (el.localName === "csdn-form-item" && key === "required") ||
    (el.localName === "csdn-input-tag" && key === "save-on-blur") ||
    (el.localName.startsWith("csdn-") && enabledByDefault.has(key)) ||
    (key === "mask" && el.localName === "csdn-tour") ||
    (key === "loading" && el.matches("csdn-loading,csdn-skeleton"));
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
    el.localName === "csdn-radio" &&
    (el.hasAttribute("value") || el.hasAttribute(":value") || el.hasAttribute("v-bind:value"))
  );
}
export function valueFrom(el: Target, event: Event, key: string, old: any) {
  if (key === "model") return { ...old, ...el.model };
  if (key === "checked" && (el instanceof HTMLInputElement || el.matches("csdn-checkbox,csdn-radio"))) {
    if ((el instanceof HTMLInputElement && el.type === "radio") || isRadioOption(el))
      return el.checked ? el.value : old;
    if (Array.isArray(old))
      return el.checked ? [...new Set([...old, el.value])] : old.filter((x) => x !== el.value);
    return el.localName === "csdn-checkbox" ? (el.checked ? el.trueValue : el.falseValue) : el.checked;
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
