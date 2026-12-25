import browserSource from "../../examples/html/start.html?raw";
import vueSource from "../../examples/vue/start.vue?raw";
import reactSource from "../../examples/react/start.jsx?raw";
import { componentName, componentTags, services } from "./api/registry";

type Mode = "html" | "vue" | "react";

export const vueInstall = `import { createApp } from "vue";
import civicui from "civicui/vue";
import "civicui/style.css";
import App from "./App.vue";

const app = createApp(App);
app.use(civicui);
app.mount("#app");`;

export function entryPath(mode: Mode, staticSite: boolean, slug?: string) {
  if (mode !== "html") return "civicui/" + mode;
  if (staticSite) return slug ? "/civic-ui/components/" + slug + ".js" : "/civic-ui/index.js";
  return slug ? "civicui/components/" + slug : "civicui";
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
    return vueSource.trim().replace(/^import .*"civicui\/[^"]+";\r?\n/gm, "");
  }
  if (mode === "react") {
    if (partial) return reactSource.trim();
    return reactSource.trim()
      .replace(/^import .* from "civicui\/react";$/m, 'import civicui from "civicui/react";')
      .replace(/<(\/?)(CvButton|CvInputNumber)\b/g, "<$1civicui.$2");
  }
  const lines = partial
    ? ["input-number", "button"].map(slug => componentImport(mode, staticSite, slug)).join("\n")
    : `import "${entryPath(mode, staticSite)}";`;
  const source = staticSite ? browserSource : browserSource.replace(/^ +<link rel="stylesheet".*\r?\n/m, "");
  return source.trim().replace('import "/civic-ui/index.js";',
    (lines + (staticSite ? "" : '\nimport "civicui/style.css";')).replaceAll("\n", "\n      "));
}
