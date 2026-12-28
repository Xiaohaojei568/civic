import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse, serialize } from "parse5";

// 复制出的 <script setup> 需要走 Vite 的 HTML 转换，不能直接交给 iframe.srcdoc。
function extract(node, entries) {
  const id = node.attrs?.find((a) => a.name === "data-script")?.value;
  if (node.tagName === "section" && id) {
    const path = resolve("tests/.snippets", id + ".html");
    if (!/^[\w-]+$/.test(id) || entries.has(path)) throw Error("无效或重复的示例标识 " + id);
    const template = node.childNodes.find((n) => n.tagName === "template");
    const js = readFileSync("docs/examples/scripts/" + id + ".js", "utf8");
    const html = serialize(template.content);
    const page =
      '<!doctype html><meta charset="utf-8"><script>window.failures=[];' +
      'addEventListener("error", e => failures.push(e.message || "加载失败"), true);' +
      'addEventListener("unhandledrejection", e => failures.push(String(e.reason)))</script>' +
      "<body>" +
      html +
      "<script setup>\n" +
      js +
      "\n</script></body>";
    writeFileSync(path, page);
    entries.add(path);
  }
  node.childNodes?.forEach(child => extract(child, entries));
}

export function prepareSnippets() {
  mkdirSync("tests/.snippets", { recursive: true });
  const entries = new Set();
  for (const file of readdirSync("docs/examples/setup").filter(file => file.endsWith(".html")))
    extract(parse(readFileSync("docs/examples/setup/" + file, "utf8")), entries);
  return [...entries];
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  console.log("已生成 " + prepareSnippets().length + " 段独立示例。运行 pnpm run test:dev 后打开 /tests/.snippets/button-basic.html 等示例。");
