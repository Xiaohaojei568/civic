import { componentSources } from "./component-sources.mjs";
import { runnerImport } from "vite";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

// 与组件目录共用分组信息。每个入口只执行本组的标签注册，不经过全量入口。
export async function componentEntries() {
  const { module: { reference, componentTags, componentName, services } } =
    await runnerImport("./docs/data/api/registry.ts", { configFile: false });
  const modules = componentSources();
  const { module: { slotRenderers } } = await runnerImport("./src/adapters/scoped.ts", { configFile: false });
  const prefix = "virtual-csdn-ui/";
  const files = new Map();
  const entries = { index: "src/main.ts", "core/helpers": prefix + "core/helpers" };
  files.set("core/helpers", [
    'export { setLocale, getLocale, en, zhCn } from "/src/utils/locale.ts";',
    'export { genFileId } from "/src/utils/uploadId.ts";',
  ].join("\n"));
  const generated = new Map();
  const adapters = { vue: new Map(), react: new Map() };
  function addEntry(path, code, names, typeEntry) {
    entries[path] = prefix + path;
    files.set(path, code.join("\n"));
    if (names.length)
      generated.set(path + ".d.ts", 'export { ' + names.join(", ") + ' } from "../types/' + typeEntry + '.js";');
  }

  for (const slug of Object.keys(reference)) {
    const tags = componentTags(slug);
    const tag = tags[0];
    if (!modules.has(tag)) throw Error("找不到组件实现 " + tag);
    // option 等声明式子节点由父组件读取，无需注册构造函数。
    const register = tags.filter(t => modules.has(t));
    if (slug === "pagination") register.push("csdn-select");
    if (slug === "dropdown") register.push("csdn-button");
    const imports = new Set(register.map(t => modules.get(t)));
    const definitions = [...imports].map(file => 'import "/src/' + file + '";');
    const service = services[slug];
    if (service) definitions.push('export { ' + service + ' } from "/src/' + modules.get(tag) + '";');
    addEntry("components/" + slug, [
      ...definitions,
      'import { registerElements } from "/src/utils/registry.ts";',
      "registerElements(" + JSON.stringify(register) + ");",
    ], service ? [service] : [], "main");

    for (const [mode, owners] of Object.entries(adapters)) {
      const code = [...definitions, 'import { ' + mode + 'Component } from "/src/adapters/' + mode + '.ts";'];
      const names = tags.map(componentName);
      for (const t of tags) {
        const name = componentName(t);
        const owner = owners.get(name);
        // 多个分组可共用 CsdnOption 等子组件。子路径和全量入口复用同一对象。
        if (owner) code.push('export { ' + name + ' } from "' + prefix + mode + '/' + owner + '";');
        else if (mode === "react" && (t === "csdn-table-column" || t === "csdn-tab-pane"))
          code.push('export { ' + name + ' } from "/src/adapters/react-' + t.slice(5) + '.ts";');
        else if (mode === "react" && Object.hasOwn(slotRenderers, t))
          code.push('import { slottedComponent as wrap' + name + ' } from "/src/adapters/react-slots.ts";',
            'export const ' + name + ' = wrap' + name + '("' + t + '");');
        else code.push('export const ' + name + ' = ' + mode + 'Component("' + t + '");');
      }
      if (service) names.push(service);
      if (mode === "vue" && slug === "loading") {
        names.push("vLoading");
        code.push('export { vLoading } from "/src/utils/loadingDirective.ts";');
      }
      addEntry(mode + "/" + slug, code, names, mode);
      for (const name of names) if (!owners.has(name)) owners.set(name, slug);
    }
  }

  for (const [mode, owners] of Object.entries(adapters)) {
    entries[mode + "/full"] = prefix + mode + "/full";
    files.set(mode + "/full", 'export { default } from "/src/' + mode + '.ts";');
    const components = [];
    const index = [
      'export { default } from "./full.js";',
      'export { setLocale, getLocale, en, zhCn, genFileId } from "../core/helpers.js";',
    ];
    for (const [name, slug] of owners) {
      if (name.startsWith("Csdn"))
        components.push('export { ' + name + ' } from "' + prefix + mode + '/' + slug + '";');
      index.push('export { ' + name + ' } from "./' + slug + '.js";');
    }
    files.set(mode + "/adapters", components.join("\n"));
    generated.set(mode + "/index.js", index.join("\n"));
  }

  return {
    entries,
    serviceSlugs: Object.keys(services),
    plugin: {
      name: "csdn:component-entries",
      enforce: "pre",
      resolveId(id) {
        const adapter = id.match(/^\.\/adapters\/(vue|react)-components$/);
        if (adapter) return "\0" + prefix + adapter[1] + "/adapters";
        const path = id.replaceAll("\\", "/").split(prefix);
        if (path.length === 2 && files.has(path[1])) return "\0" + prefix + path[1];
      },
      load(id) {
        if (id.startsWith("\0" + prefix)) return files.get(id.slice(prefix.length + 1));
      },
    },
    writeEntries(outDir) {
      for (const [path, code] of generated) writeFileSync(join(outDir, path), code + "\n");
    },
  };
}
