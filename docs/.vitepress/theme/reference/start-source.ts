import { name as packageName, version } from "../../../../package.json";
import browserSource from "../../../examples/html/start.html?raw";
import vueSource from "../../../examples/vue/start.vue?raw";
import reactSource from "../../../examples/react/start.jsx?raw";
import { componentName, componentTags, services } from "../../../data/api/registry";
import { frameworkCdn } from "./framework-cdn";

export type Mode = "html" | "vue" | "react";
export type Delivery = "cdn" | "vite" | "static";
export type ImportKind = "full" | "partial" | "direct";

export const vueMount = `import { createApp } from "vue";
import App from "./App.vue";

createApp(App).mount("#app");`;

export const reactMount = `import { createRoot } from "react-dom/client";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(<App />);`;

export const vueInstall = `import { createApp } from "vue";
import CsdnUI from "${packageName}/vue";
import App from "./App.vue";

const app = createApp(App);
app.use(CsdnUI);
app.mount("#app");`;

function entryPath(mode: Mode, delivery: Delivery, slug?: string) {
  const folder = mode === "html" ? (slug ? "/components" : "") : "/" + mode;
  if (delivery === "vite") return packageName + folder + (slug ? "/" + slug : "");
  const root = delivery === "cdn" ? `https://unpkg.com/${packageName}@${version}` : "/" + packageName;
  return `${root}${folder}/${slug || "index"}.js`;
}

export function buttonSample(delivery: Delivery, full: boolean) {
  const path = entryPath("html", delivery, full ? undefined : "button");
  return `<script type="module" src="${path}"></script>
<csdn-button type="primary">保存</csdn-button>`;
}

export function exportNames(mode: Mode, slug: string) {
  const names = componentTags(slug).map(componentName);
  if (services[slug]) names.push(services[slug]);
  if (mode === "vue" && slug === "loading") names.push("vLoading");
  return names;
}

export function componentImport(mode: Mode, delivery: Delivery, slug: string, names?: string[], direct = false) {
  const path = entryPath(mode, delivery, mode === "html" || delivery === "cdn" || direct ? slug : undefined);
  const selected = mode === "html" ? services[slug] : (names ?? exportNames(mode, slug)).join(", ");
  return selected ? `import { ${selected} } from "${path}";` : `import "${path}";`;
}

export function sample(mode: Mode, kind: ImportKind, delivery: Delivery) {
  const partial = kind !== "full";
  if (mode !== "html" && delivery === "cdn") return frameworkCdn(mode, partial);
  const components = ["input-number", "button"];
  const imports = components.map(slug =>
    componentImport(mode, delivery, slug, [componentName("csdn-" + slug)], true));
  if (kind === "direct" && mode !== "html") {
    return (mode === "vue" ? vueSource : reactSource).trim()
      .replace(/^import \{ CsdnInputNumber, CsdnButton \} from .+$/m, imports.join("\n"));
  }
  if (mode === "vue") {
    if (partial) return vueSource.trim();
    return vueSource.trim().split(/\r?\n/)
      .filter(line => !line.startsWith("import ") || !line.includes(`"${packageName}/`)).join("\n");
  }
  if (mode === "react") {
    if (partial) return reactSource.trim();
    return reactSource.trim()
      .replace(/^import \{ Csdn[^}]+ \} from /m, "import CsdnUI from ")
      .replace(/<(\/?)(CsdnButton|CsdnInputNumber)\b/g, "<$1CsdnUI.$2");
  }
  const lines = partial ? imports.join("\n      ") : `import "${entryPath(mode, delivery)}";`;
  return browserSource.trim().replace('import "/csdn-ui/index.js";', lines);
}

export function bindingSample(delivery: Delivery) {
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>双向绑定 · CSDN UI</title>
  </head>
  <body>
    <div id="app">
      <csdn-input v-model="name" placeholder="请输入名字" clearable></csdn-input>
      <output>你好，<b v-text="name"></b></output>
      <csdn-button id="reset">重置</csdn-button>
    </div>
    <script type="module">
      import { bindModel } from "${entryPath("html", delivery)}";

      const { state } = bindModel("#app", { name: "" });
      document.querySelector("#reset").onclick = () => {
        state.name = "";
      };
    </script>
  </body>
</html>`;
}
