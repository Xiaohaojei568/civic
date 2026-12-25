import { build } from "vite";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { componentEntries } from "./component-entries.mjs";
import { release } from "./release.mjs";

const project = JSON.parse(readFileSync("package.json", "utf8"));
const environments = {
  html: { title: "原生 HTML" },
  vue: { title: "Vue 3", peer: "^3.5.0" },
  react: { title: "React 19", peer: "^19.0.0" },
};

// 复用仓库中对应环境的真实示例，每个 npm 首页只说明自己的安装方式。
function packageGuide(mode, target, description) {
  const { title } = environments[mode];
  const readme = readFileSync("README.md", "utf8").replaceAll("\r\n", "\n");
  const sample = readme.split("\n### " + title + "\n")[1]?.split(/\n#{2,3} /)[0]?.trim();
  if (!sample) throw Error("README 缺少示例 " + title);
  return [
    "# Civic UI · " + title, description,
    "## 安装", "```sh\nnpm install " + target + "\n```",
    mode === "html" ? "默认安装原生 HTML 版。Vue 项目请使用 `npm install civicui@vue`，React 项目请使用 `npm install civicui@react`。每个项目只选一个版本。"
      : "从 `civicui/" + mode + "` 导入组件，加载一次 `civicui/style.css`。建议使用 `npm install " + target + " --save-exact` 固定版本，升级时重复该命令，避免版本范围匹配到其他环境。",
    "## 部门查询", "输入“测试”后，表格只显示测试部门。清空输入框后恢复全部数据。",
    sample, "组件需要浏览器 DOM。使用服务端渲染时，请在客户端加载组件。",
  ].join("\n\n") + "\n";
}

// 只为实际内嵌到 JS 的依赖附带许可。框架应用通过包管理器解析 lit-html。
function notices(mode) {
  const require = createRequire(import.meta.url);
  const fromReactivity = createRequire(require.resolve("@vue/reactivity"));
  const licenses = new Map();
  for (const [library, dir] of [
    ["async-validator", "node_modules/async-validator"],
    ["lit-html", "node_modules/lit-html"],
    ["@vue/reactivity", "node_modules/@vue/reactivity"],
    ["@vue/shared", dirname(fromReactivity.resolve("@vue/shared/package.json"))],
  ]) {
    if (mode === "vue" && library.startsWith("@vue/")) continue;
    if (mode !== "html" && library === "lit-html") continue;
    const text = readFileSync(join(dir, library === "async-validator" ? "LICENSE.md" : "LICENSE"), "utf8").trim();
    licenses.set(text, [...(licenses.get(text) ?? []), library]);
  }
  return [...licenses].map(([text, names]) => names.join(", ") + "\n\n" + text).join("\n\n") + "\n";
}

for (const [mode, env] of Object.entries(environments)) {
  const native = mode === "html";
  const outDir = "dist/" + mode;
  const partial = await componentEntries(mode);
  const { name, version, tag, target } = release(mode, project);
  const platform = mode === "vue" ? "Vue 3.5 及以上的 3.x 版本" : env.title;
  const description = "Civic UI 提供适用于 " + platform + " 的浏览器组件、公共样式和 TypeScript 声明。";
  const root = native ? { index: "src/main.ts" } : { full: "src/" + mode + ".ts" };
  // 分开建立三个模块图，避免其他框架的代码混入共享分块。
  await build({
    configFile: false,
    plugins: [partial.plugin],
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    publicDir: false,
    build: {
      outDir: "dist",
      emptyOutDir: native,
      lib: {
        entry: { ...root, ...partial.entries },
        formats: ["es"],
        fileName: (_, key) => mode + "/" + key + ".js",
        cssFileName: mode + "/style",
      },
      rolldownOptions: {
        external: native ? [] : [mode, /^lit-html(?:\/|$)/, ...(mode === "vue" ? ["@vue/reactivity"] : [])],
        output: {
          chunkFileNames: mode + "/[name]-[hash].js",
          minify: true,
          comments: { legal: true },
          // Vue 自身已提供组件基类使用的响应式函数。
          paths: mode === "vue" ? { "@vue/reactivity": "vue" } : {},
        },
      },
    },
  });
  const entry = { types: "./types/" + (native ? "main" : mode) + ".d.ts", import: "./index.js" };
  const paths = native ? {
    "./components/*": { types: "./types/elements.d.ts", import: "./components/*.js" },
    ...Object.fromEntries(partial.serviceSlugs.map(slug => [
      "./components/" + slug, { types: "./components/" + slug + ".d.ts", import: "./components/" + slug + ".js" },
    ])),
  } : {
    ["./" + mode]: entry,
    ["./" + mode + "/*"]: { types: "./components/*.d.ts", import: "./components/*.js" },
  };
  const pkg = {
    name,
    version,
    publishConfig: { tag },
    description,
    keywords: ["web-components", "ui", "custom-elements", mode, "typescript"],
    type: "module",
    sideEffects: ["./*-*.js", "./style.css", ...(native ? ["./index.js", "./components/*.js"] : [])],
    files: ["*.js", "components", "style.css", "style.css.d.ts", "types/**/*.d.ts", "THIRD_PARTY_NOTICES.txt"],
    main: entry.import,
    types: entry.types,
    exports: {
      ".": entry,
      ...paths,
      "./style.css": { types: "./style.css.d.ts", default: "./style.css" },
    },
    // HTML 内嵌渲染器以支持静态网页，公开类型也需要解析 lit-html。
    dependencies: { "lit-html": project.dependencies["lit-html"] },
    ...(native ? {} : { peerDependencies: { [mode]: env.peer } }),
  };
  partial.writeEntries(outDir);
  writeFileSync(outDir + "/package.json", JSON.stringify(pkg, null, 2) + "\n");
  writeFileSync(outDir + "/style.css.d.ts", "export {};\n");
  writeFileSync(outDir + "/README.md", packageGuide(mode, target, description));
  writeFileSync(outDir + "/THIRD_PARTY_NOTICES.txt", notices(mode));
}
