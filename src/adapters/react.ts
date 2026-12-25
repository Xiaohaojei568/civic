import { createElement, forwardRef, useImperativeHandle, useLayoutEffect, useRef } from "react";
import type { CSSProperties, ReactNode, ForwardRefExoticComponent, RefAttributes } from "react";
import { release, syncElement } from "./bridge";
import { registerComponent } from "../utils/registry";

export interface CivicProps {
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

type ElementFor<T extends string> = T extends keyof HTMLElementTagNameMap
  ? HTMLElementTagNameMap[T]
  : HTMLElement;
type UploadHooks = Pick<HTMLElementTagNameMap["cv-upload"],
  "onChange" | "onPreview" | "onRemove" | "onExceed" | "onProgress" | "onSuccess" | "onError">;
type PropsFor<T extends string> = T extends "cv-upload"
  ? Omit<CivicProps, keyof UploadHooks> & UploadHooks
  : CivicProps;
export type CivicReact<T extends string> = ForwardRefExoticComponent<
  PropsFor<T> & RefAttributes<ElementFor<T>>
>;
export function reactComponent<T extends string>(tag: T): CivicReact<T> {
  const component = forwardRef<ElementFor<T>, CivicProps>((props, forwarded) => {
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
    const { className, style, slot, children } = props as CivicProps;
    return createElement(tag, { ref, class: className, style, slot }, children);
  });
  component.displayName = tag;
  return component as CivicReact<T>;
}
