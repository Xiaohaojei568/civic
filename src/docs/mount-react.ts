import { createElement, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
const modules = import.meta.glob<ComponentType>("/examples/react/*.jsx", { import: "default" });
const samples = import.meta.glob<{ Component: ComponentType; code: string }[]>(
  "/examples/.variants/*/react.js",
  { import: "default" },
);

function renderSample(Component: ComponentType, node: HTMLElement) {
  const root = createRoot(node);
  flushSync(() => root.render(createElement(Component)));
  return () => root.unmount();
}
export async function mount(slug: string, node: HTMLElement) {
  return renderSample(await modules["/examples/react/" + slug + ".jsx"](), node);
}
export async function mountSamples(slug: string, nodes: HTMLElement[]) {
  const items = await samples["/examples/.variants/" + slug + "/react.js"]();
  return items.map(({ Component, code }, i) => {
    renderSample(Component, nodes[i]);
    return code;
  });
}
