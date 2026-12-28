import { name as packageName } from "../../../../package.json";
import browserSource from "../../../examples/html/start.html?raw";
import vueSource from "../../../examples/vue/start.vue?raw";
import reactSource from "../../../examples/react/start.jsx?raw";
import { componentName, componentTags, services } from "../../../data/api/registry";

export type Mode = "html" | "vue" | "react";

export const vueInstall = `import { createApp } from "vue";
import CsdnUI from "${packageName}/vue";
import App from "./App.vue";

const app = createApp(App);
app.use(CsdnUI);
app.mount("#app");`;

export function entryPath(mode: Mode, staticSite: boolean, slug?: string) {
  if (mode !== "html") return packageName + "/" + mode;
  if (staticSite) return slug ? "/csdn-ui/components/" + slug + ".js" : "/csdn-ui/index.js";
  return slug ? packageName + "/components/" + slug : packageName;
}

export function exportNames(mode: Mode, slug: string) {
  const names = componentTags(slug).map(componentName);
  if (services[slug]) names.push(services[slug]);
  if (mode === "vue" && slug === "loading") names.push("vLoading");
  return names;
}

export function componentImport(mode: Mode, staticSite: boolean, slug: string, names?: string[]) {
  const path = entryPath(mode, staticSite, slug);
  const selected = mode === "html" ? services[slug] : (names ?? exportNames(mode, slug)).join(", ");
  return selected ? `import { ${selected} } from "${path}";` : `import "${path}";`;
}

export function sample(mode: Mode, partial: boolean, staticSite: boolean) {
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
  const lines = partial
    ? ["input-number", "button"].map(slug => componentImport(mode, staticSite, slug)).join("\n")
    : `import "${entryPath(mode, staticSite)}";`;
  return browserSource.trim().replace('import "/csdn-ui/index.js";', lines.replaceAll("\n", "\n      "));
}
