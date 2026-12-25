import { build, runnerImport } from "vite";
import { resolve, dirname, join } from "node:path";
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import vue from "@vitejs/plugin-vue";

// 只从成品包加载，避免测试误用文档站的源码别名。
await build({
  configFile: false,
  plugins: [vue()],
  publicDir: false,
  oxc: { jsx: { runtime: "automatic" } },
  resolve: { alias: { civicui: resolve("dist") } },
  build: {
    outDir: "site-dist",
    emptyOutDir: false,
    rolldownOptions: { input: resolve("tests/consumer.html") },
  },
});
for (const file of ["catalog.html", "frameworks.html", "usage.js"])
  copyFileSync("tests/" + file, "site-dist/tests/" + file);

// 将快速上手中可复制的代码交给真实的包解析器，避免别名掩盖 exports 错误。
const { module: { sample } } = await runnerImport("./src/docs/start-source.ts", { configFile: false });
const root = mkdtempSync(resolve("tests/start-app-"));
const outDir = resolve("site-dist/tests/start");
try {
  mkdirSync(outDir, { recursive: true });
  cpSync("dist", join(root, "node_modules/civicui"), { recursive: true });
  const input = [];
  for (const partial of [false, true]) {
    const kind = partial ? "partial" : "full";
    writeFileSync(join(outDir, "static-" + kind + ".html"), sample("html", partial, true));
    for (const mode of ["html", "vue", "react"]) {
      const name = mode + "-" + kind;
      const file = join(root, name + ".html");
      const code = sample(mode, partial, false);
      input.push(file);
      if (mode === "html") {
        writeFileSync(file, code);
        continue;
      }
      const app = name + (mode === "vue" ? ".vue" : ".jsx");
      writeFileSync(join(root, app), code);
      const mount = mode === "vue"
        ? 'import {createApp} from "vue";createApp(App).mount(".stage");'
        : 'import {createElement} from "react";import {createRoot} from "react-dom/client";import {flushSync} from "react-dom";flushSync(()=>createRoot(document.querySelector(".stage")).render(createElement(App)));';
      writeFileSync(file, '<!doctype html><div class="stage"></div><script type="module">import App from "./' + app + '";' + mount + 'document.documentElement.dataset.ready="true";</script>');
    }
  }
  await build({
    root, configFile: false, plugins: [vue()], publicDir: false,
    oxc: { jsx: { runtime: "automatic" } },
    build: { outDir, emptyOutDir: false, rolldownOptions: { input }, assetsDir: "start-assets" },
    base: "./",
  });
} finally {
  if (dirname(root) === resolve("tests") && root.startsWith(resolve("tests/start-app-")))
    rmSync(root, { recursive: true, force: true });
}
