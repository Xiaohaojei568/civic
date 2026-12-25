import { runnerImport } from "vite";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// 与组件目录共用分组信息。每个入口只执行本组的标签注册，不经过全量入口。
export async function componentEntries() {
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
  const exportsByMode = { vue: new Map(), react: new Map() };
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
    const code = [...definitions];
    if (register.length) {
      code.push('import { registerElements } from "/src/utils/registry.ts";',
        "registerElements(" + JSON.stringify(register) + ");");
    }
    const service = services[slug];
    if (service) code.push('export { ' + service + ' } from "/src/' + modules.get(tag) + '";');
    files.set(path, code.join("\n"));
    if (service) types.set(path, 'export { ' + service + ' } from "../types/main.js";');
    for (const mode of ["vue", "react"]) {
      const names = [];
      const wrapper = [
        ...definitions,
        'import { ' + mode + 'Component } from "/src/adapters/' + mode + '.ts";',
      ];
      for (const t of tags) {
        const name = componentName(t);
        names.push(name);
        wrapper.push('export const ' + name + ' = ' + mode + 'Component("' + t + '");');
      }
      if (service) {
        names.push(service);
        wrapper.push('export { ' + service + ' } from "/src/' + modules.get(tag) + '";');
      }
      if (mode === "vue" && slug === "loading") {
        names.push("vLoading");
        wrapper.push('export { vLoading } from "/src/package/Feedback/Feedback.ts";');
      }
      files.set(mode + "/" + slug, wrapper.join("\n"));
      types.set(mode + "/" + slug, 'export { ' + names.join(", ") + ' } from "../types/' + mode + '.js";');
      // 多个组件可以共用 CvOption 等声明式子节点，根入口只导出一次。
      for (const name of names) {
        if (!exportsByMode[mode].has(name)) exportsByMode[mode].set(name, slug);
      }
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
      for (const mode of ["vue", "react", "components"]) mkdirSync(join(outDir, mode), { recursive: true });
      for (const [mode, names] of Object.entries(exportsByMode)) {
        const lines = ['export { default } from "./' + mode + '/full.js";'];
        for (const [name, slug] of names)
          lines.push('export { ' + name + ' } from "./' + mode + '/' + slug + '.js";');
        writeFileSync(join(outDir, mode + ".js"), lines.join("\n") + "\n");
      }
      for (const [path, code] of types) writeFileSync(join(outDir, path + ".d.ts"), code + "\n");
    },
  };
}
