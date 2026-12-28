import { Children, createElement, forwardRef, isValidElement, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { reactComponent, type CsdnProps, type CsdnReact } from "./react";

type PaneElement = HTMLElementTagNameMap["csdn-tab-pane"];
const Pane = reactComponent("csdn-tab-pane");

// 标签在父组件的 Shadow DOM 内。通过 Portal 保留 React 的事件委托、上下文和卸载行为。
export const CsdnTabPane: CsdnReact<"csdn-tab-pane"> = forwardRef<PaneElement, CsdnProps>((input, forwarded) => {
  const { label, children, ...props } = input as CsdnProps;
  const ref = useRef<PaneElement>(null);
  const [target, setTarget] = useState<Element | null>(null);
  const labels: ReactNode[] = [], body: ReactNode[] = [];
  for (const child of Children.toArray(children)) {
    if (isValidElement<{ slot?: string }>(child) && child.props.slot === "label") labels.push(child);
    else body.push(child);
  }
  const custom = labels.length > 0 || isValidElement(label);
  useImperativeHandle(forwarded, () => ref.current!, []);
  useLayoutEffect(() => {
    if (!custom) return;
    const el = ref.current!;
    el.setScopeHandlers({ label(node, scope) { setTarget(scope ? node : null); } });
    return () => el.setScopeHandlers(undefined);
  }, [custom]);
  return createElement(Pane, { ...props, ref, label: isValidElement(label) ? undefined : label },
    body, custom && target ? createPortal(labels.length ? labels : label as ReactNode, target) : null);
});
CsdnTabPane.displayName = "CsdnTabPane";
