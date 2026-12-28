import { createElement, forwardRef, useImperativeHandle, useLayoutEffect, useRef } from "react";
import type { CSSProperties, ReactNode, ForwardRefExoticComponent, RefAttributes } from "react";
import type { ScopedTag, slotRenderers } from "./scoped";
import type { UploadFile, UploadProps } from "../package/Form/Upload";
import { release, syncElement } from "./bridge";
import { registerComponent } from "../utils/registry";

export interface CsdnProps {
  children?: ReactNode;
  style?: CSSProperties;
  className?: string;
  slot?: string;
  value?: unknown;
  onValueChange?: (value: any) => void;
  onVisibleChange?: (value: boolean) => void;
  onOpenChange?: (value: boolean) => void;
  onCurrentPageChange?: (value: number) => void;
  onPageSizeChange?: (value: number) => void;
  onClick?: (event: MouseEvent) => void;
  onInput?: (event: CustomEvent) => void;
  onChange?: (event: CustomEvent) => void;
  [prop: string]: unknown;
}

export type ElementFor<T extends string> = T extends keyof HTMLElementTagNameMap
  ? HTMLElementTagNameMap[T]
  : HTMLElement;
type Renderer<T extends ScopedTag> = (typeof slotRenderers)[T][keyof (typeof slotRenderers)[T]];
type PropsFor<T extends string> = T extends "csdn-upload"
  ? Omit<CsdnProps, "onChange"> & UploadProps & {
      onFileListChange?: (files: UploadFile[]) => void;
      renderFile?: (scope: { file: UploadFile; index: number }) => ReactNode;
    }
  : T extends ScopedTag
    ? CsdnProps & Partial<Record<Renderer<T> & string, (scope: Record<string, any>) => ReactNode>>
    : CsdnProps;
export type CsdnReact<T extends string> = ForwardRefExoticComponent<
  PropsFor<T> & RefAttributes<ElementFor<T>>
>;

export function reactComponent<T extends string>(tag: T): CsdnReact<T> {
  const component = forwardRef<ElementFor<T>, CsdnProps>((props, forwarded) => {
    registerComponent(tag);
    const ref = useRef<ElementFor<T>>(null);
    useLayoutEffect(() => {
      syncElement(ref.current!, props, "react");
    });
    useLayoutEffect(() => {
      const el = ref.current!;
      return () => release(el);
    }, []);
    useImperativeHandle(forwarded, () => ref.current!, []);
    const { className, style, slot, children } = props as CsdnProps;
    return createElement(tag, { ref, class: className, style, slot }, children);
  });
  component.displayName = tag;
  return component as CsdnReact<T>;
}
