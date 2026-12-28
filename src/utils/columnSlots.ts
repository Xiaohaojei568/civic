import type { Row } from "./CsdnElement";

export type ColumnSlot = "default" | "header" | "expand" | "filter-icon";
export type ColumnHeaderScope = { column: Row; columnIndex: number; $index: number };
export type ColumnFilterScope = ColumnHeaderScope & { filterOpened: boolean; filteredValue: unknown[] };
export type ColumnScope<T = Row> = ColumnHeaderScope & {
  row: T;
  rowIndex: number;
  cellData: unknown;
  expanded: boolean;
  expandable: boolean;
};
type ColumnHandlers = Partial<Record<ColumnSlot, (target: Element, scope?: Row) => void>>;

declare global {
  interface HTMLElementTagNameMap {
    "csdn-table-column": HTMLElement & {
      cellRenderer?: (scope: ColumnScope) => unknown;
      renderHeader?: (scope: ColumnHeaderScope) => unknown;
      renderExpand?: (scope: ColumnScope) => unknown;
      renderFilterIcon?: (scope: ColumnFilterScope) => unknown;
    };
  }
}

// 声明列由表格统一渲染。用列元素区分同字段列和没有 prop 的操作列。
const handlers = new WeakMap<Element, ColumnHandlers>();
export const getColumnSlots = (column: Element) => handlers.get(column);
export function setColumnSlots(column: HTMLElement, slots?: ColumnHandlers) {
  if (slots) handlers.set(column, slots);
  else if (!handlers.delete(column)) return;
  const table = column.closest("csdn-table,csdn-table-v2") as HTMLElementTagNameMap["csdn-table"] | null;
  table?.doLayout();
}
