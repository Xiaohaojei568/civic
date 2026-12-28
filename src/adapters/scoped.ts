// 同一份映射用于 Vue 插槽、React 渲染函数和按需入口。
export const slotRenderers = {
  "csdn-space": { spacer: "renderSpacer" },
  "csdn-form-item": { label: "renderLabel", error: "renderError" },
  "csdn-popconfirm": { actions: "renderActions" },
  "csdn-progress": { default: "renderProgress" },
  "csdn-badge": { content: "renderContent" },
  "csdn-image": { progress: "renderProgress", toolbar: "renderToolbar", "viewer-error": "renderViewerError" },
  "csdn-image-viewer": { progress: "renderProgress", toolbar: "renderToolbar", "viewer-error": "renderViewerError" },
  "csdn-skeleton": { template: "renderTemplate" },
  "csdn-tour": { indicators: "renderIndicators" },
  "csdn-collapse-item": { title: "renderTitle", icon: "renderIcon" },
  "csdn-tab-pane": { label: "renderLabel" },
  "csdn-input-otp": { separator: "renderSeparator" },
  "csdn-input": { "password-icon": "renderPasswordIcon" },
  "csdn-input-tag": { tag: "renderTag" },
  "csdn-upload": { file: "renderFile" },
  "csdn-calendar": { "date-cell": "renderDateCell", header: "renderHeader" },
  "csdn-dialog": { header: "renderHeader" },
  "csdn-drawer": { header: "renderHeader" },
  "csdn-date-picker": { default: "renderDateCell" },
  "csdn-datetime-picker": { default: "renderDateCell" },
  "csdn-date-picker-panel": { default: "renderDateCell" },
  "csdn-transfer": { default: "renderOption" },
  "csdn-segmented": { default: "renderOption" },
  "csdn-tree": { default: "renderNode" },
  "csdn-tree-v2": { default: "renderNode" },
  "csdn-table": { header: "renderHeader", expand: "renderExpand" },
  "csdn-table-column": { default: "renderCell", header: "renderHeader", expand: "renderExpand", "filter-icon": "renderFilterIcon" },
  "csdn-table-v2": { cell: "renderCell", "header-cell": "renderHeaderCell", row: "renderRow", header: "renderHeader", "expand-icon": "renderExpandIcon" },
  "csdn-mention": { label: "renderLabel" },
  "csdn-autocomplete": { default: "renderOption" },
  "csdn-tree-select": { default: "renderNode", label: "renderLabel", tag: "renderTag" },
  "csdn-cascader": { "suggestion-item": "renderSuggestionItem", tag: "renderTag", default: "renderOption" },
  "csdn-select": { label: "renderLabel", tag: "renderTag", "suggestion-item": "renderOption" },
  "csdn-select-v2": { label: "renderLabel", tag: "renderTag", default: "renderOption" },
} as const;

export type ScopedTag = keyof typeof slotRenderers;
export function slotsFor(tag: string): Record<string, string> {
  return slotRenderers[tag as ScopedTag] ?? {};
}
