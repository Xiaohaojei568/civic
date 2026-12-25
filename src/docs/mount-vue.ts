import { createApp, type Component } from "vue";
const modules = import.meta.glob<Component>("/examples/vue/*.vue", { import: "default" });
const samples = import.meta.glob<{ Component: Component; code: string }[]>(
  "/examples/.variants/*/vue.js",
  { import: "default" },
);

function renderSample(Component: Component, node: HTMLElement) {
  const app = createApp(Component);
  app.mount(node);
  return () => app.unmount();
}
export async function mount(slug: string, node: HTMLElement) {
  return renderSample(await modules["/examples/vue/" + slug + ".vue"](), node);
}
export async function mountSamples(slug: string, nodes: HTMLElement[]) {
  const items = await samples["/examples/.variants/" + slug + "/vue.js"]();
  return items.map(({ Component, code }, i) => {
    renderSample(Component, nodes[i]);
    return code;
  });
}
