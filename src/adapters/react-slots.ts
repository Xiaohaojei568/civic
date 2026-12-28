import { createElement, forwardRef, Fragment, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { createPortal } from "react-dom";
import type { CsdnElement, Row } from "../utils/CsdnElement";
import { setColumnSlots } from "../utils/columnSlots";
import { reactComponent, type CsdnProps, type CsdnReact, type ElementFor } from "./react";
import { slotsFor } from "./scoped";

type Renderers = Record<string, (scope: Row) => ReactNode>;
type Target = { name: string; scope: Row; key: number };
type ContentProps = { host: RefObject<CsdnElement | null>; renderers: Renderers };

// 只让插槽子树订阅目标节点变化，避免一次 Portal 更新又触发宿主属性回写。
function ScopedContent({ host, renderers }: ContentProps) {
  const [targets, setTargets] = useState(new Map<Element, Target>());
  const names = Object.keys(renderers).join(",");
  useLayoutEffect(() => {
    const element = host.current!;
    const ids = new WeakMap<Element, number>();
    let next = 0, live = true, queued = false;
    const pending = new Map<Element, Target>();
    const handlers = Object.fromEntries(names.split(",").map(name => [
      name, (node: Element, scope?: Row) => {
        if (!live) return;
        if (scope) {
          if (!ids.has(node)) ids.set(node, ++next);
          pending.set(node, { name, scope, key: ids.get(node)! });
        } else pending.delete(node);
        if (!queued) {
          queued = true;
          queueMicrotask(() => {
            queued = false;
            if (live) setTargets(new Map(pending));
          });
        }
      },
    ]));
    const column = element.localName === "csdn-table-column";
    if (column) setColumnSlots(element, handlers);
    else element.setScopeHandlers(handlers);
    return () => {
      live = false;
      if (column) setColumnSlots(element);
      else element.setScopeHandlers(undefined);
    };
  }, [host, names]);
  return Array.from(targets, ([node, { name, scope, key }]) =>
    createPortal(renderers[name]?.(scope), node, String(key)));
}

// 自定义整行拿到的是可直接组合的 React 节点。没有行模板时仍由表格处理布局。
function virtualRenderers(renderers: Renderers, columns: Row[]) {
  for (const header of [false, true]) {
    const name = header ? "header" : "row";
    const part = header ? "header-cell" : "cell";
    const key = header ? "headerCellRenderer" : "cellRenderer";
    const renderRow = renderers[name];
    const renderCell = renderers[part] ?? ((scope: Row) => {
      const column = scope.column;
      if (column[key]) return column[key](scope);
      if (header) return column.label ?? column.title ?? column.dataKey ?? column.key;
      if (column.formatter) return column.formatter(scope.rowData, column, scope.cellData, scope.rowIndex);
      return String(scope.cellData ?? "");
    });
    if (columns.some(column => typeof column[key] === "function")) renderers[part] = renderCell;
    if (renderRow) renderers[name] = scope => renderRow({
      ...scope,
      cells: scope.cells.map((cell: Row) => {
        const { width, key } = cell.column;
        return createElement("div", {
          key: key ?? cell.columnIndex, role: header ? "columnheader" : "cell",
          style: {
            flex: width == null ? "1 1 0" : "0 0 " + (typeof width === "number" ? width + "px" : width),
            minWidth: 0, paddingInline: "12px", boxSizing: "border-box",
          },
        }, renderCell(cell));
      }),
    });
  }
}

export function slottedComponent<T extends string>(tag: T): CsdnReact<T> {
  const Host = reactComponent<string>(tag);
  const entries = Object.entries(slotsFor(tag));
  const component = forwardRef<ElementFor<T>, CsdnProps>((input, forwarded) => {
    const props: CsdnProps = { ...input };
    const host = useRef<ElementFor<T>>(null);
    useImperativeHandle(forwarded, () => host.current!, []);
    const renderers: Renderers = {};
    for (const [slot, name] of entries) {
      const render = props[name];
      if (typeof render === "function") renderers[slot] = render as Renderers[string];
      delete props[name];
    }
    if (tag === "csdn-table-v2") virtualRenderers(renderers, Array.isArray(props.columns) ? props.columns : []);
    return createElement(Fragment, null,
      createElement(Host, { ...props, ref: host }),
      Object.keys(renderers).length ? createElement(ScopedContent, {
        key: Object.keys(renderers).join(","), host: host as RefObject<CsdnElement | null>, renderers,
      }) : null);
  });
  component.displayName = tag;
  return component as CsdnReact<T>;
}
