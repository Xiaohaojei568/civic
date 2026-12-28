import { createApp, type Component } from "vue";
import type { ComponentType } from "react";

export type Mode = "html" | "vue" | "react";
export type Kind = "variants" | "combined";
export type Demo = {
  code: string;
  native?: string;
  mount: (element: HTMLElement) => () => void;
};
type HtmlSource = {
  code: string;
  native?: string;
  template: string;
  setup?: (element: HTMLElement) => (() => void) | undefined;
};
type Components<T> = Record<Kind, { code: string; Component: T }[]>;

// 只有页面挂载后才加载对应的浏览器组件和框架，服务端只读取标题和用法。
const html = import.meta.glob<Record<Kind, HtmlSource[]>>("/examples/.variants/*/html.js");
const vue = import.meta.glob<Components<Component>>("/examples/.variants/*/vue.js");
const react = import.meta.glob<Components<ComponentType>>("/examples/.variants/*/react.js");

export async function loadDemos(slug: string, mode: Mode, kind: Kind): Promise<Demo[]> {
  const path = `/examples/.variants/${slug}/${mode}.js`;
  if (mode === "html") {
    const samples = (await html[path]())[kind];
    return samples.map(({ code, native, template, setup }) => ({
      code, native,
      mount(element) {
        // 模板仅来自仓库内经过编译的示例，不执行文本形式的脚本。
        element.innerHTML = template;
        const dispose = setup?.(element);
        return () => {
          dispose?.();
          element.replaceChildren();
        };
      },
    }));
  }
  if (mode === "vue") {
    const samples = (await vue[path]())[kind];
    return samples.map(({ code, Component }) => ({
      code,
      mount(element) {
        const app = createApp(Component);
        app.mount(element);
        return () => app.unmount();
      },
    }));
  }
  const [samples, { createElement }, { createRoot }, { flushSync }] = await Promise.all([
    react[path](), import("react"), import("react-dom/client"), import("react-dom"),
  ]);
  return samples[kind].map(({ code, Component }) => ({
    code,
    mount(element) {
      const root = createRoot(element);
      flushSync(() => root.render(createElement(Component)));
      return () => root.unmount();
    },
  }));
}
