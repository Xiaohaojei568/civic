import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { cpSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

import { civicSetup } from "./scripts/civic-setup.mjs";
import { variantExamples } from "./scripts/variants.mjs";
import { handbook } from "./scripts/handbook.mjs";

// 在浏览器解析正文前加载文档样式。独立 HTML 示例和 npm 入口不经过这层处理。
const pageStyles: Record<string, string[]> = {
  "catalog-page": ["framework", "catalog"],
  example: ["framework", "api/reference", "detail"],
  developer: ["developer"],
  icons: ["icons"],
};

const themeSetup = `try {
    if (localStorage.getItem("cv:theme") === "dark") document.documentElement.classList.add("dark");
  } catch {}`;

// 如果入口模块加载失败，仍允许阅读已经带有样式的静态说明。
const exampleSetup = `document.documentElement.dataset.docPending = "entry";
  document.addEventListener("DOMContentLoaded", () => {
    const state = document.documentElement.dataset;
    if (state.docPending === "entry") delete state.docPending;
  }, { once: true });`;

export default defineConfig({
  plugins: [
    {
      name: "civic:docs-head",
      transformIndexHtml: {
        order: "pre",
        handler(html) {
          const entry = html.match(/<script type="module" src="\/src\/docs\/([\w-]+)\.ts"/);
          if (!entry || !Object.hasOwn(pageStyles, entry[1])) return;
          const page = entry[1];
          const styles = ["docs", ...pageStyles[page], ...(html.includes('class="detail quick-start"') ? ["start"] : [])]
            .map((name) => `<link rel="stylesheet" href="/src/docs/${name}.css">`)
            .join("\n  ");
          const boot = page === "example" ? themeSetup + "\n  " + exampleSetup : themeSetup;
          return html
            .replace("</title>", () => `</title>\n  <script>${boot}</script>\n  ${styles}`)
            .replace(entry[0], entry[0] + ' blocking="render"');
        },
      },
    },
    variantExamples(),
    civicSetup(),
    vue(),
    handbook(),
    {
      name: "civic:site-examples",
      apply: "build",
      // 构建时 Vite 会合并并重新生成入口模块标签，补回首次绘制约束。
      transformIndexHtml(html) {
        return html.replace(
          '<script type="module" crossorigin',
          '<script type="module" blocking="render" crossorigin',
        );
      },
      writeBundle() {
        cpSync("examples/html", "site-dist/examples/html", { recursive: true });
        cpSync("dist/html/components", "site-dist/civic-ui/components", {
          recursive: true,
          filter: (file) => !file.endsWith(".d.ts"),
        });
        for (const file of readdirSync("dist/html")) {
          if (/\.(js|css)$/.test(file)) cpSync("dist/html/" + file, "site-dist/civic-ui/" + file);
        }
      },
    },
  ],
  resolve: {
    alias: {
      "/civic-ui/index.js": resolve("src/main.ts"),
      "/civic-ui/style.css": resolve("src/styles/theme.css"),
      "civicui/react": resolve("src/react.ts"),
      "civicui/vue": resolve("src/vue.ts"),
      "civicui/style.css": resolve("src/styles/theme.css"),
    },
  },
  oxc: { jsx: { runtime: "automatic" } },
  build: {
    outDir: "site-dist",
    rolldownOptions: {
      input: [
        "index.html",
        "icons.html",
        "developer.html",
        ...readdirSync("examples")
          .filter((name) => name.endsWith(".html"))
          .map((name) => "examples/" + name),
      ].map((name) => resolve(name)),
    },
  },
});
