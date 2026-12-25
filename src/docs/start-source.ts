import browserSource from "../../examples/html/start.html?raw";
import vueSource from "../../examples/vue/start.vue?raw";
import reactSource from "../../examples/react/start.jsx?raw";
import { componentName, componentTags, services } from "./api/registry";

type Mode = "html" | "vue" | "react";

// 包名、静态资源路径和文件后缀都由运行环境决定。
export function entryPath(mode: Mode, staticSite: boolean, slug?: string) {
  if (staticSite) return slug ? "/civic-ui/components/" + slug + ".js" : "/civic-ui/index.js";
  const base = mode === "html" ? "civicui" : "civicui/" + mode;
  if (!slug) return base;
  return base + (mode === "html" ? "/components/" : "/") + slug;
}

function statement(path: string, names: string[]) {
  return names.length ? 'import { ' + names.join(", ") + ' } from "' + path + '";' : 'import "' + path + '";';
}

export function componentImport(mode: Mode, staticSite: boolean, slug: string) {
  const names = mode === "html" ? [] : componentTags(slug).map(componentName);
  if (services[slug]) names.push(services[slug]);
  if (mode === "vue" && slug === "loading") names.push("vLoading");
  return statement(entryPath(mode, staticSite, slug), names);
}

export function sample(mode: Mode, partial: boolean, staticSite: boolean) {
  const slugs = ["input-number", "button"];
  const names = (slug: string) => mode === "html" ? [] : [componentName(componentTags(slug)[0])];
  const lines = partial
    ? slugs.map(slug => statement(entryPath(mode, staticSite, slug), names(slug))).join("\n")
    : statement(entryPath(mode, staticSite), slugs.flatMap(names));
  if (mode !== "html") {
    return (mode === "vue" ? vueSource : reactSource)
      .trim().replace(/^import .* from "civicui\/(vue|react)";$/m, lines);
  }
  const source = staticSite ? browserSource : browserSource.replace(/^ +<link rel="stylesheet".*\r?\n/m, "");
  return source.trim().replace('import "/civic-ui/index.js";',
    (lines + (staticSite ? "" : '\nimport "civicui/style.css";')).replaceAll("\n", "\n      "));
}
