import { build, runnerImport } from "vite";
import assert from "node:assert/strict";
import { resolve, dirname, join } from "node:path";
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import vue from "@vitejs/plugin-vue";
import { execFileSync } from "node:child_process";

// 导出表正确也可能多发其他框架的代码，同时核对包描述和文件清单。
const modes = ["html", "vue", "react"];
const project = JSON.parse(readFileSync("package.json", "utf8"));
for (const mode of modes) {
  const dir = "dist/" + mode;
  const pkg = JSON.parse(readFileSync(dir + "/package.json", "utf8"));
  const native = mode === "html";
  assert.equal(pkg.name, "civicui");
  assert.equal(pkg.publishConfig.tag, native ? "latest" : mode);
  if (native) assert.equal(pkg.version, project.version);
  else assert.match(pkg.version, new RegExp("^" + project.version.replaceAll(".", "\\.") + "-" + mode + "\\.\\d+$"));
  const target = native ? "civicui" : "civicui@" + mode;
  assert(readFileSync(dir + "/README.md", "utf8").includes("npm install " + target + "\n"));
  assert.deepEqual(Object.keys(pkg.peerDependencies ?? {}), native ? [] : [mode]);
  assert.deepEqual(Object.keys(pkg.dependencies), ["lit-html"]);
  assert.equal(readFileSync(dir + "/style.css", "utf8"), readFileSync("dist/html/style.css", "utf8"));
  const files = readdirSync(dir, { recursive: true }).map(file => file.replaceAll("\\", "/"));
  for (const other of modes.filter(id => id !== mode)) {
    const tag = other === "html" ? "main" : other;
    const path = other === "html" ? "./components/*" : "./" + other;
    assert(!Object.hasOwn(pkg.exports, path), mode + " 额外导出 " + path);
    assert(!files.some(file => file === "types/" + tag + ".d.ts" ||
      file.startsWith("types/adapters/" + tag) || file.startsWith(tag + "-") || file.startsWith(tag + "/")),
      mode + " 混入 " + other + " 文件");
  }
}

// 只从成品包加载，避免测试误用文档站的源码别名。
await build({
  configFile: false,
  plugins: [vue()],
  publicDir: false,
  oxc: { jsx: { runtime: "automatic" } },
  resolve: { alias: {
    "civicui/vue": resolve("dist/vue/index.js"),
    "civicui/react": resolve("dist/react/index.js"),
    "civicui/style.css": resolve("dist/html/style.css"),
  } },
  build: {
    outDir: "site-dist",
    emptyOutDir: false,
    rolldownOptions: { input: resolve("tests/consumer.html") },
  },
});
for (const file of ["catalog.html", "frameworks.html", "usage.js"])
  copyFileSync("tests/" + file, "site-dist/tests/" + file);

// 将快速上手中可复制的代码交给真实的包解析器，避免别名掩盖 exports 错误。
const { module: { sample, vueInstall } } = await runnerImport("./src/docs/start-source.ts", { configFile: false });
const root = mkdtempSync(resolve("tests/start-app-"));
const outDir = resolve("site-dist/tests/start");
try {
  mkdirSync(outDir, { recursive: true });
  for (const mode of modes)
    cpSync("dist/" + mode, join(root, mode, "node_modules/civicui"), { recursive: true });
  // 让发布包的声明直接检查网页中展示的 TypeScript 提交示例。
  const formScript = readFileSync("examples/vue/form.vue", "utf8")
    .split('<script setup lang="ts">')[1].split('</script>')[0].replace('import "civicui/style.css";', "");
  const fixture = join(root, "vue/form.mts");
  writeFileSync(fixture, formScript + `
    import type { InputInstance, TreeInstance, TableInstance, ValidateFieldsError } from "civicui/vue";
    declare const mounted: InstanceType<typeof CvForm>;
    const form: FormInstance = mounted;
    submitForm(formRef.value);
    await form.validateField("name", (valid, fields) => {
      const errors: ValidateFieldsError | undefined = fields;
      if (!valid) console.log(errors?.name?.[0]?.message);
    });
    ref<InputInstance>().value?.focus();
    ref<TreeInstance>().value?.getCheckedNodes(true);
    ref<TableInstance>().value?.toggleAllSelection();
  `);
  const reactFixture = join(root, "react/form.ts");
  writeFileSync(reactFixture, `
    import { createRef, type ComponentProps, type ComponentRef } from "react";
    import { CvForm, CvUpload, type FormInstance } from "civicui/react";
    const formRef = createRef<ComponentRef<typeof CvForm>>();
    async function submitForm(form: FormInstance | undefined) {
      if (!form) return;
      await form.validate((valid, fields) => {
        if (!valid) console.log(fields?.name?.[0].message);
      });
    }
    submitForm(formRef.current ?? undefined);
    const upload: ComponentProps<typeof CvUpload> = {
      onChange(file, files) { console.log(file.name, files.length); }
    };
  `);
  for (const file of [fixture, reactFixture]) execFileSync(process.execPath, ["node_modules/typescript/bin/tsc", "--ignoreConfig",
    "--noEmit", "--strict", "--target", "es2023", "--module", "esnext", "--moduleResolution",
    "bundler", file], { stdio: "inherit" });
  // 单独打包，避免多页面共用分块掩盖未使用的组件实现。
  for (const mode of ["vue", "react"]) {
    const entry = join(root, mode, "button.js");
    writeFileSync(entry, `import { CvButton } from "civicui/${mode}"; export default CvButton;`);
    const result = await build({
      root, configFile: false, logLevel: "error", publicDir: false,
      build: {
        write: false,
        lib: { entry, formats: ["es"] },
        rolldownOptions: { external: ["vue", "react"] },
      },
    });
    const modules = [result].flat().flatMap(bundle => bundle.output.flatMap(chunk =>
      chunk.type === "chunk" ? Object.keys(chunk.modules).map(file => file.replaceAll("\\", "/")) : []));
    if (!modules.some(file => /\/civicui\/Button-/.test(file)) ||
        modules.some(file => /\/civicui\/(?:full\.js|(?:Table|Tree|Inputs|Modal|elements)-)/.test(file)))
      throw Error(mode + " 按需构建的模块与预期不符\n" + modules.join("\n"));
  }
  for (const partial of [false, true]) {
    const kind = partial ? "partial" : "full";
    writeFileSync(join(outDir, "static-" + kind + ".html"), sample("html", partial, true));
  }
  for (const mode of modes) {
    const appRoot = join(root, mode);
    const input = [];
    for (const partial of [false, true]) {
      const kind = partial ? "partial" : "full";
      const name = mode + "-" + kind;
      const file = join(appRoot, name + ".html");
      const code = sample(mode, partial, false);
      input.push(file);
      if (mode === "html") {
        writeFileSync(file, code);
        continue;
      }
      if (mode === "vue" && !partial) {
        writeFileSync(join(appRoot, "App.vue"), code);
        writeFileSync(join(appRoot, "main.js"), vueInstall + '\ndocument.documentElement.dataset.ready="true";');
        writeFileSync(file, '<!doctype html><div id="app" class="stage"></div><script type="module" src="./main.js"></script>');
        continue;
      }
      const app = name + (mode === "vue" ? ".vue" : ".jsx");
      writeFileSync(join(appRoot, app), code);
      const mount = mode === "vue"
        ? 'import {createApp} from "vue";createApp(App).mount(".stage");'
        : 'import {createElement} from "react";import {createRoot} from "react-dom/client";import {flushSync} from "react-dom";flushSync(()=>createRoot(document.querySelector(".stage")).render(createElement(App)));';
      writeFileSync(file, '<!doctype html><div class="stage"></div><script type="module">import App from "./' + app + '";' + mount + 'document.documentElement.dataset.ready="true";</script>');
    }
    await build({
      root: appRoot, configFile: false, plugins: mode === "vue" ? [vue()] : [], publicDir: false,
      oxc: { jsx: { runtime: "automatic" } },
      build: { outDir, emptyOutDir: false, rolldownOptions: { input }, assetsDir: mode + "-assets" },
      base: "./",
    });
  }
} finally {
  if (dirname(root) === resolve("tests") && root.startsWith(resolve("tests/start-app-")))
    rmSync(root, { recursive: true, force: true });
}
