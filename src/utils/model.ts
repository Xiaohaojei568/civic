type Target = HTMLElement & Record<string, any>;

export function targetName(el: Target, arg?: string) {
  if (arg === "visible" || arg === "open") {
    if (el.matches("cv-dialog,cv-drawer,cv-message-box,cv-tour")) return "open";
    if ("popupVisible" in el) return "popup-visible";
  }
  if (arg) return arg === "model-value" ? "value" : arg;
  if (el instanceof HTMLInputElement && ["checkbox", "radio"].includes(el.type)) return "checked";
  switch (el.localName) {
    case "cv-check-tag":
      return "checked";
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
  if (el.localName === "cv-badge" && key === "hidden") {
    el.setAttribute("hidden", String(!!value));
    return;
  }
  if ((el.localName === "cv-tabs" && key === "before-leave") ||
      (el.localName === "cv-collapse" && key === "before-collapse")) {
    el[field] = value;
    return;
  }
  if ((el.localName === "cv-pagination" && key === "append-size-to") ||
      (el.matches("cv-popover,cv-tooltip,cv-popconfirm") && ["append-to", "popper-options", "popper-style"].includes(key)) ||
      (el.localName === "cv-table-v2" &&
        ["header-class", "header-props", "header-cell-props", "row-class", "row-props", "row-event-handlers",
          "cell-props", "data-getter", "fixed-data"].includes(key)) ||
      (["append-to", "popper-options"].includes(key) &&
        el.matches("cv-select,cv-select-v2,cv-cascader,cv-tree-select,cv-autocomplete,cv-mention,cv-date-picker,cv-datetime-picker,cv-time-picker,cv-color-picker,cv-time-select")) ||
      (el.localName === "cv-config-provider" &&
        ["button", "link", "card", "dialog", "table", "message", "value-on-clear", "empty-values"].includes(key)) ||
      (el.localName === "cv-menu" && key === "router") ||
      (el.localName === "cv-menu-item" && key === "route") ||
      (el.localName === "cv-tour" && ["append-to", "content-style", "mask"].includes(key)) ||
      (el.localName === "cv-tour-step" && ["target", "content-style", "next-button-props", "prev-button-props"].includes(key)) ||
      (el.matches("cv-dialog,cv-drawer") && ["append-to", "transition", "resizable"].includes(key)) ||
      (el.matches("cv-select,cv-select-v2,cv-cascader,cv-tree-select,cv-autocomplete,cv-mention") &&
        ["value-on-clear", "empty-values", "popper-style"].includes(key)) ||
      (el.localName === "cv-calendar" && ["range", "formatter", "date-cell"].includes(key)) ||
      (el.matches("cv-time-select,cv-color-picker,cv-color-picker-panel") &&
        ["popper-style", "popper-class", "hue-slider-class", "hue-slider-style", "predefine", "value-on-clear", "empty-values"].includes(key))) {
    el[field] = value;
    return;
  }
  if ((el.localName === "cv-statistic" && key === "formatter") ||
      (el.localName === "cv-upload" && ["headers", "data", "before-upload", "before-remove", "http-request",
        "on-preview", "on-remove", "on-success", "on-error", "on-progress", "on-change", "on-exceed"].includes(key)) ||
      (el.localName === "cv-slider" && ["marks", "format-tooltip", "format-value-text"].includes(key)) ||
      (el.localName === "cv-transfer" && ["filter-method", "render-content", "format"].includes(key))) {
    el[field] = value;
    return;
  }
  if ((el.localName === "cv-dropdown" && key === "virtual-ref") ||
      (el.localName === "cv-anchor" && key === "container") || (el.localName === "cv-affix" && key === "target")) {
    if (typeof value !== "string") {
      el.removeAttribute(key);
      el[field] = value;
      return;
    }
    el[field] = undefined;
  }
  if (el.localName === "cv-table-column" && ["formatter", "render-header", "sort-method", "sort-by", "index",
    "selectable", "filter-method", "tooltip-formatter"].includes(key)) {
    if (typeof value === "function" || typeof el[field] === "function") {
      el[field] = typeof value === "function" ? value : undefined;
      (el.closest("cv-table,cv-table-v2") as HTMLElementTagNameMap["cv-table"] | null)?.doLayout();
      if (typeof value === "function") return;
    }
  }
  const dateControl = el.matches("cv-date-picker,cv-datetime-picker,cv-time-picker,cv-date-picker-panel");
  if (dateControl && [
    "disabled-date", "disabled-hours", "disabled-minutes", "disabled-seconds", "cell-class-name",
    "shortcuts", "default-value", "default-time", "value-on-clear", "popper-style", "empty-values",
  ].includes(key)) {
    el[field] = value;
    return;
  }
  if (el.matches("cv-tree,cv-tree-v2,cv-tree-select") && ["load", "allow-drag", "allow-drop", "render-content", "cache-data"].includes(key)) {
    el[field] = value;
    return;
  }
  if (el.matches("cv-table,cv-table-v2") && [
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
  if (el.localName === "cv-form-item" && key === "prop") {
    el.prop = value ?? "";
    return;
  }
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
  if (el.matches("cv-input,cv-input-number") && ["formatter", "parser", "count-graphemes"].includes(key)) {
    el[key === "count-graphemes" ? "countGraphemes" : key] = value;
    return;
  }
  if ((el.localName === "cv-input-otp" && key === "validator") ||
      (el.localName === "cv-input-number" && key === "value-on-clear")) {
    el[field] = value;
    return;
  }
  if (el.localName === "cv-switch" && key === "before-change") {
    el.beforeChange = value;
    return;
  }
  if (
    ["fetch-suggestions", "remote-method", "filter-method", "filter-option", "check-is-whole", "before-filter"].includes(key) &&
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
        : el.localName === "cv-checkbox" ? Object.is(el.trueValue, value) : !!value;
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
  if (key === "type" && (el.localName === "cv-button" || el.localName === "cv-button-group")) {
    el.type = value ?? "";
    return;
  }
  const explicitBoolean =
    key.startsWith("aria-") ||
    (el.localName === "cv-table" && key === "fit") ||
    (el.localName === "cv-tour" && key === "target-area-clickable") ||
    (["plain", "round", "dashed", "text", "auto-insert-space", "draggable", "align-center", "overflow",
      "show-overflow-tooltip"].includes(key) && !!el.closest("cv-config-provider")) ||
    (el.localName === "cv-select-v2" && key === "fit-input-width") ||
    (el.localName === "cv-color-picker-panel" && key === "border") ||
    (el.matches("cv-time-select,cv-color-picker") && ["editable", "clearable"].includes(key)) ||
    (dateControl && ["border", "editable", "automatic-dropdown", "show-footer", "show-confirm", "clearable", "save-on-blur", "show-now"].includes(key)) ||
    (el.localName === "cv-form-item" && key === "required") ||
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
    return el.localName === "cv-checkbox" ? (el.checked ? el.trueValue : el.falseValue) : el.checked;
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
