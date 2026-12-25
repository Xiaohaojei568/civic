import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { parse, serialize } from "parse5";

// 复制出的 <script setup> 需要走 Vite 的 HTML 转换，不能直接交给 iframe.srcdoc。
mkdirSync("tests/.snippets", { recursive: true });
let count = 0;
function extract(node) {
  const id = node.attrs?.find((a) => a.name === "data-script")?.value;
  if (node.tagName === "section" && id) {
    const template = node.childNodes.find((n) => n.tagName === "template");
    const js = readFileSync("examples/scripts/" + id + ".js", "utf8");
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
    writeFileSync("tests/.snippets/" + id + ".html", page);
    count++;
  }
  node.childNodes?.forEach(extract);
}
for (const file of readdirSync("examples").filter((file) => file.endsWith(".html")))
  extract(parse(readFileSync("examples/" + file, "utf8")));
console.log("已生成 " + count + " 段独立示例，访问 /tests/catalog.html?snippets=1 进行检查");
