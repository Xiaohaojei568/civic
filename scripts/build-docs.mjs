import { compareApi } from "./compare-api.mjs";
import { usage } from "../examples/usage.mjs";
import { variants } from "../examples/variants.mjs";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { runnerImport } from "vite";
import { parse } from "parse5";

const check = process.argv.includes("--check");
const read = (file) => readFileSync(file, "utf8").replaceAll("\r\n", "\n");
const {
  module: { groups, components },
} = await runnerImport("./src/docs/catalog.ts", { configFile: false });
const {
  module: { reference },
} = await runnerImport("./src/docs/api/registry.ts", { configFile: false });
const slugs = components.map(({ slug }) => slug);
const topics = JSON.parse(read("examples/reference.json"));
compare("示例对照", Object.keys(topics), slugs);
function compare(label, actual, expected) {
  const a = new Set(actual);
  const b = new Set(expected);
  const missing = expected.filter((key) => !a.has(key));
  const extra = actual.filter((key) => !b.has(key));
  if (a.size !== actual.length || b.size !== expected.length || missing.length || extra.length)
    throw Error(`${label} 与目录不一致，请检查重复项、缺失项 [${missing}] 和多余项 [${extra}]`);
}
compare("形态示例", Object.keys(variants), slugs);
compare("示例说明", Object.keys(usage), slugs);
for (const [slug, items] of Object.entries(variants)) {
  if (items.length < 2) throw Error("缺少示例 " + slug);
  compare(
    slug + " 示例标题",
    items.map((x) => x.name),
    Object.keys(usage[slug]),
  );
  for (const { name } of items)
    if (!usage[slug][name]?.trim()) throw Error("缺少示例说明 " + slug + " " + name);
}
compare("API", Object.keys(reference), slugs);
for (const [folder, ext] of [
  ["", ".html"],
  ["html/", ".html"],
  ["vue/", ".vue"],
  ["react/", ".jsx"],
]) {
  const files = readdirSync("examples/" + folder).filter((file) => file.endsWith(ext));
  compare(
    "examples/" + folder,
    files,
    [...slugs, "start"].map((slug) => slug + ext),
  );
}

// 校验真正运行的 setup 脚本和“复制代码”读取的文件一致。
const scripts = new Set();
for (const slug of [...slugs, "start"]) {
  const file = "examples/" + slug + ".html";
  const attr = (node, name) => node.attrs?.find((a) => a.name === name)?.value;
  let examples = 0;
  function visit(node) {
    const id = attr(node, "data-script");
    if (id !== undefined) {
      const setup = node.childNodes.find(
        (n) => n.tagName === "script" && attr(n, "setup") !== undefined,
      );
      if (
        !id ||
        !setup ||
        attr(setup, "src") !== "./scripts/" + id + ".js" ||
        !node.childNodes.some((n) => n.tagName === "template")
      )
        throw Error(file + " 示例模板或脚本不匹配 " + id);
      scripts.add(id + ".js");
      examples++;
    }
    node.childNodes?.forEach(visit);
  }
  visit(parse(read(file)));
  if (!examples) throw Error(file + " 缺少可运行示例");
}
compare(
  "示例脚本",
  readdirSync("examples/scripts").filter((n) => n.endsWith(".js")),
  [...scripts],
);

const exportsByTag = new Map();
for (const framework of ["vue", "react"]) {
  const source = read("src/" + framework + ".ts");
  const pairs = [...source.matchAll(/export const (\w+)\s*=\s*\w+Component\(["']([^"']+)["']\)/g)];
  if (framework === "vue") {
    for (const [, name, tag] of pairs) exportsByTag.set(tag, name);
  }
  compare(
    framework + " 组件导出",
    pairs.map(([, name, tag]) => tag + "/" + name),
    [...exportsByTag].map(([tag, name]) => tag + "/" + name),
  );
}
const tags = new Set();
const chapters = new Map();
const notice = "> 由 `pnpm run docs` 从 `src/docs/api` 和组件目录生成。请修改源数据后重新生成。";
const index = [
  "# Civic UI 组件 API",
  notice,
  "[返回开发手册](../DEVELOPMENT.md) · [快速上手](../../examples/start.html)",
  `共 ${groups.length} 组，${slugs.length} 个主题。点击主题查阅参数、默认值、事件、方法、插槽和子组件。最后三列链接到独立示例源码。`,
  "HTML 和 Vue 用 `v-model` 双向绑定。React 默认模型使用 `value` 和 `onValueChange`。普通自定义事件的值在 `event.detail` 中。",
];
let count = 0;
const code = (s) => "`" + String(s).replaceAll("|", "\\|") + "`";
const kinds = { props: "属性", events: "事件", methods: "方法", slots: "插槽" };
function tables(tag, spec) {
  tags.add(tag);
  const name = exportsByTag.get(tag);
  if (!name) throw Error("两个适配器均需导出 " + tag);
  const parts = ["### " + code(tag) + " · " + code(name)];
  for (const [key, label] of Object.entries(kinds)) {
    const rows = spec[key];
    if (!rows?.length) continue;
    count += rows.length;
    const fields = [[label, "name"]];
    if (key !== "slots")
      fields.push([{ props: "类型 / 可选值", events: "参数", methods: "返回值" }[key], "type"]);
    if (key === "props") fields.push(["默认值", "initial"]);
    fields.push(["说明", "description"]);
    const line = (cells) => "| " + cells.join(" | ") + " |";
    parts.push(
      [
        line(fields.map(([text]) => text)),
        line(fields.map(() => "---")),
        ...rows.map((row) =>
          line(
            fields.map(([, field]) =>
              field === "description"
                ? row.description.replaceAll("|", "\\|").replaceAll("<", "&lt;")
                : code(row[field] ?? "—"),
            ),
          ),
        ),
      ].join("\n"),
    );
  }
  return parts.join("\n\n");
}
for (const { id, name, items } of groups) {
  const chapter = ["# " + name, notice, "[全部 API](README.md) · [开发手册](../DEVELOPMENT.md)"];
  const rows = [
    "| 主题 | 主标签 | 框架导出 | HTML | Vue | React |",
    "| --- | --- | --- | --- | --- | --- |",
  ];
  for (const { slug, title, name: english } of items) {
    const spec = reference[slug];
    const tag = spec.tag ?? "cv-" + slug;
    const link = (label, file) => `[${label}](../../examples/${file})`;
    const samples = [
      link("HTML", "html/" + slug + ".html"),
      link("Vue", "vue/" + slug + ".vue"),
      link("React", "react/" + slug + ".jsx"),
    ];
    const label = title + " " + english;
    chapter.push(
      `<a id="${slug}"></a>\n\n## ${label}`,
      [link("文档示例", slug + ".html"), ...samples].join(" · "),
      tables(tag, spec),
      ...Object.entries(spec.children ?? {}).map(([child, data]) => tables(child, data)),
    );
    rows.push(
      `| [${label}](${id}.md#${slug}) | ${code(tag)} | ${code(exportsByTag.get(tag))} | ${samples.join(" | ")} |`,
    );
  }
  index.push(`## ${name}（${items.length}）`, rows.join("\n"));
  chapters.set(id, chapter);
}
compare("API 标签与适配器", [...tags], [...exportsByTag.keys()]);
index.push("## 示例对照", "[逐项查看本地示例和 Element Plus 参考小节](../EXAMPLES.md)");
chapters.set("README", index);
const total = Object.values(variants).flat().length;
const examples = [
  "# 组件示例对照",
  "以 Element Plus 2.14.10 中文站的用法小节为索引，包含配置与设计说明。对应关系按使用场景记录，不代表接口兼容。运行 pnpm dev 后打开本地链接，可以切换 HTML、Vue 和 React。",
  "",
];
let linked = 0;
for (const { title, slug, name } of components) {
  const root = "http://localhost:5173/examples/" + slug + ".html";
  const list = variants[slug];
  examples.push(
    `## [${name} ${title}](${root})`,
    "",
    `[HTML](${root}) · [Vue](${root}?framework=vue) · [React](${root}?framework=react) · [接口表](${root}#api) · 本地共 ${list.length} 节`,
    "",
    "| 参考小节 | Civic UI 相关示例 |",
    "| --- | --- |",
  );
  for (const id of topics[slug]) {
    const target = list.flatMap((item, i) =>
      item.topics?.includes(id) ? [`[${item.name}](${root}#example-${i + 1})`] : [],
    );
    if (target.length) linked++;
    examples.push(
      `| [${id.replaceAll("-", " ")}](https://element-plus.org/zh-CN/component/${slug}.html#${id}) | ${target.join("、") || "仅官网参考"} |`,
    );
  }
  examples.push("");
}
const auditFile = "docs/COMPATIBILITY.md";
const audit = compareApi(components, reference);
if (check) {
  if (!existsSync(auditFile) || read(auditFile) !== audit)
    throw Error(auditFile + " 需要更新，请运行 pnpm run docs");
} else writeFileSync(auditFile, audit);
const comparison = "docs/EXAMPLES.md";
examples.splice(
  1,
  0,
  "",
  `共 ${slugs.length} 页，${total} 个本地分项示例。${Object.values(topics).flat().length} 个参考小节中，${linked} 项有本地相关示例，其他条目可打开官网查阅。`,
  "",
);
if (check) {
  if (!existsSync(comparison) || read(comparison) !== examples.join("\n"))
    throw Error(comparison + " 需要更新，请运行 pnpm run docs");
} else writeFileSync(comparison, examples.join("\n"));
if (!check) mkdirSync("docs/api", { recursive: true });
for (const [id, sections] of chapters) {
  const file = "docs/api/" + id + ".md";
  const markdown = sections.join("\n\n") + "\n";
  if (check) {
    if (!existsSync(file) || read(file) !== markdown)
      throw Error(file + " 需要更新，请运行 pnpm run docs");
  } else writeFileSync(file, markdown);
}
console.log(
  `${check ? "已校验" : "已生成"} ${slugs.length} 个主题，${tags.size} 个标签，${count} 条 API，${scripts.size} 个示例脚本`,
);
