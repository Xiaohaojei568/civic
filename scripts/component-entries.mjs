import { runnerImport } from "vite";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// 与组件目录共用分组信息。每个入口只执行本组的标签注册，不经过全量入口。
export async function componentEntries(mode) {
  const { module: { reference, componentTags, componentName, services } } =
    await runnerImport("./src/docs/api/registry.ts", { configFile: false });
  const modules = new Map([["cv-icon", "package/Basic/Icon.ts"]]);
  for (const file of readdirSync("src/package", { recursive: true })) {
    if (!file.endsWith(".ts")) continue;
    const source = readFileSync(join("src/package", file), "utf8");
    const declarations = source.split("interface HTMLElementTagNameMap")[1] ?? "";
    for (const [, tag] of declarations.matchAll(/"(cv-[\w-]+)"\s*:/g)) {
      if (modules.has(tag)) throw Error("重复的组件声明 " + tag);
      modules.set(tag, "package/" + file.replaceAll("\\", "/"));
    }
  }
  const files = new Map();
  const types = new Map();
  const exportsByName = new Map();
  const prefix = "virtual-civicui/";
  for (const slug of Object.keys(reference)) {
    const tags = componentTags(slug);
    const tag = tags[0];
    if (!modules.has(tag)) throw Error("找不到组件实现 " + tag);
    // option 等声明式子节点由父组件读取，无需注册构造函数。
    const register = tags.filter(t => modules.has(t));
    if (slug === "pagination") register.push("cv-select");
    const imports = new Set([tag, ...register].map(t => modules.get(t)));
    const path = "components/" + slug;
    const definitions = [...imports].map(file => 'import "/src/' + file + '";');
    const service = services[slug];
    const code = [...definitions];
    const names = [];
    if (mode === "html") {
      code.push('import { registerElements } from "/src/utils/registry.ts";',
        "registerElements(" + JSON.stringify(register) + ");");
    } else {
      code.push('import { ' + mode + 'Component } from "/src/adapters/' + mode + '.ts";');
      for (const t of tags) {
        const name = componentName(t);
        names.push(name);
        code.push('export const ' + name + ' = ' + mode + 'Component("' + t + '");');
      }
    }
    if (service) {
      names.push(service);
      code.push('export { ' + service + ' } from "/src/' + modules.get(tag) + '";');
    }
    if (mode === "vue" && slug === "loading") {
      names.push("vLoading");
      code.push('export { vLoading } from "/src/utils/loadingDirective.ts";');
    }
    files.set(path, code.join("\n"));
    const entry = mode === "html" ? "main" : mode;
    if (names.length) types.set(path, 'export { ' + names.join(", ") + ' } from "../types/' + entry + '.js";');
    // 多个组件可以共用 CvOption 等声明式子节点，根入口只导出一次。
    for (const name of names) {
      if (!exportsByName.has(name)) exportsByName.set(name, slug);
    }
  }
  return {
    serviceSlugs: Object.keys(services),
    entries: Object.fromEntries([...files.keys()].map(path => [path, prefix + path])),
    plugin: {
      name: "civic:component-entries",
      enforce: "pre",
      resolveId(id) {
        const path = id.replaceAll("\\", "/").split(prefix);
        if (path.length === 2 && files.has(path[1])) return "\0" + prefix + path[1];
      },
      load(id) {
        if (id.startsWith("\0" + prefix)) return files.get(id.slice(prefix.length + 1));
      },
    },
    writeEntries(outDir) {
      if (mode !== "html") {
        const lines = ['export { default } from "./full.js";'];
        for (const [name, slug] of exportsByName)
          lines.push('export { ' + name + ' } from "./components/' + slug + '.js";');
        writeFileSync(join(outDir, "index.js"), lines.join("\n") + "\n");
      }
      for (const [path, code] of types) writeFileSync(join(outDir, path + ".d.ts"), code + "\n");
    },
  };
}
