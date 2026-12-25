import snapshot from "./element-plus-api.json" with { type: "json" };

// 基线为 Element Plus 2.14.10 中文文档公开 API 表的标识符。
// 源链接按组件保存在生成文档。字段、事件、方法和插槽分别比较，子组件独立匹配。
const kinds = { props: "属性", events: "事件", methods: "方法", slots: "插槽" };
function normalize(value) {
  return value
    .replace(/^cv-/, "")
    .replace(/\(.*/, "")
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/-/g, "")
    .toLowerCase()
    .replace(/^默认$/, "default")
    .replace(/^vmodel$/, "modelvalue")
    .replace(/^vmodel:/, "");
}
function entries(api, kind) {
  return new Set((api?.[kind] || []).flatMap((row) => row.name.split(/\s*\/\s*/).map(normalize)));
}
export function compareApi(components, reference) {
  const index = [],
    details = [];
  let total = 0,
    missing = 0;
  for (const { slug, name, title } of components) {
    if (!(slug in snapshot)) throw Error("请补充官网接口基线 " + slug);
    const root = reference[slug];
    const tags = Object.entries({ [root.tag ?? "cv-" + slug]: root, ...root.children });
    const diffs = [];
    let n = 0,
      gap = 0;
    for (const [tag, groups] of Object.entries(snapshot[slug])) {
      const local = tags.find(([id]) => normalize(id) === normalize(tag))?.[1];
      for (const [kind, names] of Object.entries(groups)) {
        const available = entries(local, kind);
        const keys = names.split(" ");
        const pending = keys.filter((k) => !available.has(normalize(k)));
        n += keys.length;
        gap += pending.length;
        if (pending.length)
          diffs.push(
            "- **" +
              tag +
              " " +
              kinds[kind] +
              "**　" +
              pending.map((k) => "`" + k + "`").join("、"),
          );
      }
    }
    total += n;
    missing += gap;
    const url = "https://element-plus.org/zh-CN/component/" + slug + ".html";
    index.push(
      `| [${name} ${title}](${url}) | ${n || "—"} | ${n ? n - gap : "—"} | ${gap ? "[查看 " + gap + " 项](#" + slug + ")" : n ? "0" : "无独立 API 表"} |`,
    );
    if (diffs.length) details.push("### " + slug, "", ...diffs, "");
  }
  return [
    "# Element Plus 接口差异清单",
    "",
    `按 Element Plus 2.14.10 中文组件页的公开表格与 Civic UI 的 API 注册表对照。共 ${components.length} 页，收录 ${total} 个标识符，其中 ${missing} 个未在对应标签的同类 API 下找到同名项。`,
    "",
    "每个组件名链接到对应官网。末列列出需核实的属性、事件、方法、插槽以及子组件。驼峰和短横线按同名处理，默认插槽和 v-model 按对应名称匹配。省略已废弃项目、嵌套选项表和从其他页面继承的接口。指令按属性比对。",
    "",
    "**同名不代表行为一致**。参数类型、默认值、交互、可访问性、Vue 上下文和渲染结果需要单独验证。未同名项可能已有其他写法，例如框架指令与 Web Component 标签。请以 [本地示例](EXAMPLES.md) 和各组件 API 为准。",
    "",
    "运行 `pnpm run docs` 从 `scripts/element-plus-api.json` 及当前 API 注册表重新生成。`pnpm run docs:check` 可检查清单是否过期。浏览器回归入口为 `/tests/catalog.html`、`/tests/frameworks.html` 和 `/tests/feedback.html`。",
    "",
    "| 官网组件 | 基线条目 | 同名 | 待核对 |",
    "| --- | ---: | ---: | --- |",
    ...index,
    "",
    "## 未同名项目",
    "",
    ...details,
  ].join("\n");
}
