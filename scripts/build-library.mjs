import { build } from "vite";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { componentEntries } from "./component-entries.mjs";

const outDir = "dist";
const partial = await componentEntries();
const { name, version, description, keywords, dependencies } = JSON.parse(readFileSync("package.json", "utf8"));
await build({
  configFile: false,
  plugins: [partial.plugin],
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  publicDir: false,
  build: {
    outDir,
    emptyOutDir: true,
    lib: {
      entry: { index: "src/main.ts", "vue/full": "src/vue.ts", "react/full": "src/react.ts", ...partial.entries },
      formats: ["es"],
      fileName: (_, key) => key + ".js",
      cssFileName: "style",
    },
    rolldownOptions: {
      external: ["vue", "react"],
      output: { minify: true, comments: { legal: true } },
    },
  },
});
const entry = (file, types = file) => ({
  types: "./types/" + types + ".d.ts",
  import: "./" + file + ".js",
});
const pkg = {
  name,
  version,
  description,
  keywords,
  type: "module",
  // 框架子模块延迟到渲染时注册，允许构建器跳过未使用的导出。
  sideEffects: ["./index.js", "./*-*.js", "./components/*.js", "./style.css"],
  files: ["*.js", "components", "vue", "react", "style.css", "style.css.d.ts", "types/**/*.d.ts", "THIRD_PARTY_NOTICES.txt"],
  main: "./index.js",
  types: "./types/main.d.ts",
  exports: {
    ".": entry("index", "main"),
    "./vue": entry("vue"),
    "./react": entry("react"),
    "./components/*": { types: "./types/elements.d.ts", import: "./components/*.js" },
    ...Object.fromEntries(partial.serviceSlugs.map(slug => [
      "./components/" + slug, { types: "./components/" + slug + ".d.ts", import: "./components/" + slug + ".js" },
    ])),
    "./vue/*": { types: "./vue/*.d.ts", import: "./vue/*.js" },
    "./react/*": { types: "./react/*.d.ts", import: "./react/*.js" },
    "./style.css": { types: "./style.css.d.ts", default: "./style.css" },
  },
  dependencies,
  peerDependencies: { vue: "^3.5.0", react: "^19.0.0" },
  peerDependenciesMeta: { vue: { optional: true }, react: { optional: true } },
};
writeFileSync(outDir + "/package.json", JSON.stringify(pkg, null, 2) + "\n");
writeFileSync(outDir + "/style.css.d.ts", "export {};\n");
partial.writeEntries(outDir);
// 仓库导航和开发命令仅供维护者使用，npm 首页保留安装与使用指南。
const [guide] = readFileSync("README.md", "utf8").split("<!-- repository -->");
writeFileSync(outDir + "/README.md", guide.trimEnd() + "\n");

// 无构建工具的 HTML 页面也能直接运行，随包保留内嵌依赖的许可声明。
const require = createRequire(import.meta.url);
const fromReactivity = createRequire(require.resolve("@vue/reactivity"));
const licenses = new Map();
for (const [library, dir] of [
  ["lit-html", "node_modules/lit-html"],
  ["@vue/reactivity", "node_modules/@vue/reactivity"],
  ["@vue/shared", dirname(fromReactivity.resolve("@vue/shared/package.json"))],
]) {
  const text = readFileSync(join(dir, "LICENSE"), "utf8").trim();
  licenses.set(text, [...(licenses.get(text) ?? []), library]);
}
const notices = [...licenses].map(([text, names]) => names.join(", ") + "\n\n" + text);
writeFileSync(outDir + "/THIRD_PARTY_NOTICES.txt", notices.join("\n\n") + "\n");
