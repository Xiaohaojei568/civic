import { build } from "vite";
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { componentEntries } from "./component-entries.mjs";

const project = JSON.parse(readFileSync("package.json", "utf8"));
const { name, version, description, keywords } = project;
const frameworks = ["vue", "react"];
const peerDependencies = { vue: "^3.5.0", react: "^19.0.0", "react-dom": "^19.0.0" };

// 为内嵌到浏览器模块中的代码保留许可声明。
function notices() {
  const require = createRequire(import.meta.url);
  const fromReactivity = createRequire(require.resolve("@vue/reactivity"));
  const licenses = new Map();
  for (const [library, dir] of [
    ["async-validator", "node_modules/async-validator"],
    ["lit-html", "node_modules/lit-html"],
    ["@vue/reactivity", "node_modules/@vue/reactivity"],
    ["@vue/shared", dirname(fromReactivity.resolve("@vue/shared/package.json"))],
  ]) {
    const text = readFileSync(join(dir, library === "async-validator" ? "LICENSE.md" : "LICENSE"), "utf8").trim();
    licenses.set(text, [...(licenses.get(text) ?? []), library]);
  }
  return [...licenses].map(([text, names]) => names.join(", ") + "\n\n" + text).join("\n\n") + "\n";
}

// 读取组件清单时 runnerImport 会初始化 Vite 环境，提前选择依赖的生产入口。
process.env.NODE_ENV = "production";
// 一次构建所有入口，组件实现放在 core/，由浏览器和框架适配器共用。
const library = await componentEntries();
await build({
  configFile: false,
  plugins: [library.plugin],
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  publicDir: false,
  build: {
    outDir: "dist/npm",
    emptyOutDir: true,
    lib: {
      entry: library.entries,
      formats: ["es"],
      fileName: (_, key) => key + ".js",
    },
    rolldownOptions: {
      external: Object.keys(peerDependencies),
      output: {
        chunkFileNames(chunk) {
          // 框架适配层只供本框架使用。其余分块供三种入口共享。
          for (const framework of frameworks) {
            if (chunk.moduleIds.some(id => id.endsWith("/src/adapters/" + framework + ".ts") ||
                id.includes("/src/adapters/" + framework + "-")))
              return framework + "/[name]-[hash].js";
          }
          return "core/[name]-[hash].js";
        },
        minify: true,
        comments: { legal: true },
      },
    },
  },
});

const entry = { types: "./types/main.d.ts", import: "./index.js" };
const paths = {
  ".": entry,
  "./components/*": { types: "./types/elements.d.ts", import: "./components/*.js" },
  "./style.css": { types: "./style.css.d.ts", default: "./style.css" },
};
for (const slug of library.serviceSlugs) {
  const path = "./components/" + slug;
  paths[path] = { types: path + ".d.ts", import: path + ".js" };
}
for (const framework of frameworks) {
  const path = "./" + framework;
  paths[path] = { types: "./types/" + framework + ".d.ts", import: path + "/index.js" };
  paths[path + "/*"] = { types: path + "/*.d.ts", import: path + "/*.js" };
}

const pkg = {
  name, version, description, keywords,
  repository: project.repository,
  publishConfig: { tag: "latest", access: "public" },
  type: "module",
  main: entry.import,
  types: entry.types,
  exports: paths,
  sideEffects: ["./index.js", "./components/*.js", "./core/*.js", "./style.css"],
  files: ["index.js", "core", "components", "vue", "react", "types/**/*.d.ts", "style.css", "style.css.d.ts", "THIRD_PARTY_NOTICES.txt"],
  // 公开的组件声明引用了 lit-html 的 TemplateResult 等类型。
  dependencies: { "lit-html": project.dependencies["lit-html"] },
  peerDependencies,
  peerDependenciesMeta: Object.fromEntries(Object.keys(peerDependencies).map(name => [name, { optional: true }])),
};

library.writeEntries("dist/npm");
writeFileSync("dist/npm/package.json", JSON.stringify(pkg, null, 2) + "\n");
writeFileSync("dist/npm/style.css.d.ts", "export {};\n");
copyFileSync("src/styles/theme.css", "dist/npm/style.css");
copyFileSync("README.md", "dist/npm/README.md");
writeFileSync("dist/npm/THIRD_PARTY_NOTICES.txt", notices());
