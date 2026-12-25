import { readFileSync } from "node:fs";
import { Marked } from "marked";

// 仅在开发服务和构建时解析仓库内的手册，浏览器和组件包均无需 Markdown 依赖。
export function handbook() {
  return {
    name: "civic:handbook",
    transformIndexHtml(html, ctx) {
      if (ctx.path !== "/developer.html") return;
      const links = [];
      const markdown = new Marked({
        renderer: {
          heading({ depth, tokens, text }) {
            if (depth !== 2) return false;
            const id = text.replace(/\s+/g, "-").toLowerCase();
            const label = this.parser.parseInline(tokens);
            links.push(`<a href="#${id}">${label}</a>`);
            return `<h2 id="${id}">${label}</h2>\n`;
          },
        },
      });
      const content = markdown.parse(readFileSync("docs/DEVELOPMENT.md", "utf8"));
      return html
        .replace("<!--chapters-->", () => links.join("\n"))
        .replace("<!--handbook-->", () => content);
    },
  };
}
