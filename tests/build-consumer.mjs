import { build, runnerImport } from "vite";
import assert from "node:assert/strict";
import { resolve, dirname, join } from "node:path";
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import vue from "@vitejs/plugin-vue";
import { execFileSync } from "node:child_process";
import { csdnSetup } from "../scripts/csdn-setup.mjs";
import { prepareSnippets } from "./prepare-snippets.mjs";

// 三种用法由同一份包提供。框架为可选依赖，静态页面无需安装框架。
const modes = ["html", "vue", "react"];
const project = JSON.parse(readFileSync("package.json", "utf8"));
const pkg = JSON.parse(readFileSync("dist/npm/package.json", "utf8"));
const guide = readFileSync("dist/npm/README.md", "utf8");
assert.equal(pkg.name, "csdn-ui");
assert.equal(pkg.version, project.version);
assert.equal(pkg.publishConfig.tag, "latest");
assert.equal(pkg.publishConfig.access, "public");
assert.deepEqual(Object.keys(pkg.dependencies), ["lit-html"]);
assert.deepEqual(Object.keys(pkg.peerDependencies).sort(), ["react", "react-dom", "vue"]);
assert.equal(pkg.peerDependenciesMeta["react-dom"].optional, true);
assert(!Object.hasOwn(pkg.exports, "./react-dom"));
for (const framework of ["vue", "react"]) {
  assert.equal(pkg.peerDependenciesMeta[framework].optional, true);
  assert(guide.includes('from "csdn-ui/' + framework + '"'));
}
for (const entry of [".", "./components/*", "./vue", "./vue/*", "./react", "./react/*", "./style.css"])
  assert(Object.hasOwn(pkg.exports, entry), "缺少导出 " + entry);
assert(guide.includes("npm install csdn-ui"));
assert(guide.includes("csdn-ui/style.css"));
assert(guide.includes('import "csdn-ui"'));
const files = readdirSync("dist/npm", { recursive: true }).map(file => file.replaceAll("\\", "/"));
assert.deepEqual(files.filter(file => file.endsWith(".css")), ["style.css"]);
assert.deepEqual(files.filter(file => file.endsWith("package.json")), ["package.json"]);

// 只从成品包加载，避免测试误用文档站的源码别名。
await build({
  configFile: false,
  plugins: [vue()],
  publicDir: false,
  oxc: { jsx: { runtime: "automatic" } },
  resolve: { alias: {
    "csdn-ui/vue": resolve("dist/npm/vue/index.js"),
    "csdn-ui/react": resolve("dist/npm/react/index.js"),
    "csdn-ui/style.css": resolve("dist/npm/style.css"),
  } },
  build: {
    outDir: "dist/site",
    emptyOutDir: false,
    rolldownOptions: { input: resolve("tests/consumer.html") },
  },
});
for (const file of ["catalog.html", "frameworks.html", "usage.js"])
  copyFileSync("tests/" + file, "dist/site/tests/" + file);

// 预览服务只发送静态文件并忽略点目录。独立编译项目简写，与成品包测试隔离。
await build({
  root: resolve("tests/.snippets"),
  configFile: false,
  base: "./",
  plugins: [csdnSetup()],
  publicDir: false,
  logLevel: "warn",
  resolve: { alias: { "/src/main.ts": resolve("src/main.ts") } },
  build: {
    outDir: resolve("dist/site/tests/snippets"),
    emptyOutDir: true,
    rolldownOptions: { input: prepareSnippets() },
  },
});

// 将快速上手中可复制的代码交给真实的包解析器，避免别名掩盖 exports 错误。
const { module: { sample, bindingSample, vueInstall, vueMount, reactMount } } =
  await runnerImport("./docs/.vitepress/theme/reference/start-source.ts", { configFile: false });

// 离线检查 CDN 示例的包版本、公开文件路径和框架依赖映射。
const cdn = `https://unpkg.com/${pkg.name}@${pkg.version}/`;
for (const mode of modes) {
  for (const kind of ["full", "partial"]) {
    const code = sample(mode, kind, "cdn");
    const folder = mode === "html" ? "components/" : mode + "/";
    const main = mode === "html" ? "index.js" : folder + "index.js";
    assert.equal(code.includes(cdn + main), kind === "full", mode + " CDN 全量入口");
    const entries = kind === "full" ? [main] : [folder + "input-number.js", folder + "button.js"];
    for (const entry of entries)
      assert(files.includes(entry) && code.includes(cdn + entry), mode + " CDN 文件 " + entry);
    if (mode !== "html") {
      const json = code.match(/<script type="importmap">([\s\S]*?)<\/script>/)?.[1];
      assert(json, mode + " CDN 依赖映射");
      const { imports } = JSON.parse(json);
      for (const peer of mode === "vue" ? ["vue"] : ["react", "react-dom/client"])
        assert.match(imports[peer], /^https:\/\//, mode + " CDN 依赖 " + peer);
    }
  }
}
assert(bindingSample("cdn").includes(cdn + "index.js"), "CDN 绑定入口");
const root = mkdtempSync(resolve("tests/start-app-"));
const outDir = resolve("dist/site/tests/start");
try {
  mkdirSync(outDir, { recursive: true });
  for (const mode of modes)
    cpSync("dist/npm", join(root, mode, "node_modules/csdn-ui"), { recursive: true });
  // 让发布包的声明直接检查网页中展示的 TypeScript 提交示例。
  const htmlFixture = join(root, "html/elements.ts");
  writeFileSync(htmlFixture, `
    import "csdn-ui/style.css";
    import "csdn-ui/components/input";
    import "csdn-ui/components/table";
    import type { InputInstance } from "csdn-ui";
    const input: InputInstance = document.createElement("csdn-input");
    input.focus();
    const column = document.createElement("csdn-table-column");
    column.cellRenderer = ({ row, $index }) => row.date + $index;
    column.renderHeader = ({ column }) => column.label;
  `);
  const formScript = readFileSync("docs/examples/vue/form.vue", "utf8")
    .split('<script setup lang="ts">')[1].split('</script>')[0];
  const fixture = join(root, "vue/form.mts");
  writeFileSync(fixture, formScript + `
    import type { InputInstance, TreeInstance, TableInstance, ValidateFieldsError } from "csdn-ui/vue";
    import { CsdnButton as Button } from "csdn-ui/vue/button";
    import { CsdnTableColumn, genFileId, setLocale, en, type Language, type UploadUserFile, type UploadRawFile } from "csdn-ui/vue";
    const custom: Language = { name: "en", csdn: { table: { emptyText: "No orders" } } };
    setLocale(custom);
    setLocale(en);
    const stored: UploadUserFile = { uid: genFileId(), name: "photo.png", url: "/photo.png" };
    declare const localFile: UploadRawFile;
    const uid: number = localFile.uid;
    import { CsdnTableColumn as Column } from "csdn-ui/vue/table";
    import type { GlobalComponents } from "vue";
    const column: typeof CsdnTableColumn = Column;
    const globalColumn: GlobalComponents["CsdnTableColumn"] = column;
    interface User { date: string; name: string; address: string }
    type Slots = NonNullable<ReturnType<typeof globalColumn<User>>["__ctx"]>["slots"];
    declare const scope: Parameters<NonNullable<Slots["default"]>>[0];
    const date: string = scope.row.date;
    const index: number = scope.$index;
    // @ts-expect-error User 未声明该字段，防止插槽类型退化为 any
    scope.row.unknownField;
    // @ts-expect-error 行号是数字
    const badIndex: string = scope.$index;
    declare const header: Parameters<NonNullable<Slots["header"]>>[0];
    const columnIndex: number = header.$index;
    const button: typeof CsdnButton = Button;
    declare const mounted: InstanceType<typeof CsdnForm>;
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
    import { CsdnForm, CsdnUpload, CsdnTableColumn, type FormInstance } from "csdn-ui/react";
    import { CsdnForm as Form } from "csdn-ui/react/form";
    const form: typeof CsdnForm = Form;
    const formRef = createRef<ComponentRef<typeof CsdnForm>>();
    async function submitForm(form: FormInstance | undefined) {
      if (!form) return;
      await form.validate((valid, fields) => {
        if (!valid) console.log(fields?.name?.[0].message);
      });
    }
    submitForm(formRef.current ?? undefined);
    const upload: ComponentProps<typeof CsdnUpload> = {
      fileList: [{ name: "doc.txt", url: "/docs/doc.txt" }],
      onFileListChange(files) { console.log(files[0].percentage, files[0].raw?.uid); },
      renderFile: ({ file, index }) => index + file.name + file.status,
      onChange(file, files) { console.log(file.name, files.length); }
    };
    const column: ComponentProps<typeof CsdnTableColumn> = {
      renderHeader: ({ column, $index }) => column.label + $index,
      renderCell: ({ row, $index }) => row.date + $index
    };
  `);
  for (const file of [htmlFixture, fixture, reactFixture]) execFileSync(process.execPath, ["node_modules/typescript/bin/tsc", "--ignoreConfig",
    "--noEmit", "--strict", "--noUncheckedSideEffectImports", "--target", "es2023", "--module", "esnext", "--moduleResolution",
    "bundler", file], { stdio: "inherit" });
  // 单独打包，避免多页面共用分块掩盖未使用的组件实现。
  for (const mode of modes) {
    const entry = join(root, mode, "button.js");
    writeFileSync(entry, mode === "html" ? 'import "csdn-ui/components/button";'
      : `import { CsdnButton } from "csdn-ui/${mode}"; export default CsdnButton;`);
    const result = await build({
      root, configFile: false, logLevel: "error", publicDir: false,
      build: {
        write: false,
        lib: { entry, formats: ["es"] },
        rolldownOptions: { external: Object.keys(pkg.peerDependencies) },
      },
    });
    const chunks = [result].flat().flatMap(bundle => bundle.output.filter(chunk => chunk.type === "chunk"));
    const modules = chunks.flatMap(chunk => Object.keys(chunk.modules).map(file => file.replaceAll("\\", "/")));
    const frameworkImports = chunks.flatMap(chunk => chunk.imports).filter(id => /^(vue|react|react-dom)(\/|$)/.test(id));
    assert.deepEqual([...new Set(frameworkImports)], mode === "html" ? [] : [mode], mode + " 引入了错误的框架");
    if (!modules.some(file => /\/csdn-ui\/core\/Button-/i.test(file)) ||
        modules.some(file => /\/csdn-ui\/(?:(?:vue|react)\/full\.js|core\/(?:Table|Tree|Inputs|Modal|elements)-)/i.test(file)))
      throw Error(mode + " 按需构建的模块与预期不符\n" + modules.join("\n"));
  }
  for (const mode of modes) {
    const appRoot = join(root, mode);
    const input = [];
    for (const kind of ["full", "partial", mode === "html" ? "binding" : "direct"]) {
      const name = mode + "-" + kind;
      const file = join(appRoot, name + ".html");
      input.push(file);
      if (mode === "html") {
        const page = delivery => kind === "binding" ? bindingSample(delivery) : sample(mode, kind, delivery);
        writeFileSync(file, page("vite"));
        writeFileSync(join(outDir, "static-" + kind + ".html"), page("static"));
        continue;
      }
      // 每种引入方式各自保留示例中的 App 文件名与挂载代码。
      const dir = join(appRoot, kind);
      mkdirSync(dir);
      const isVue = mode === "vue";
      const main = isVue ? "main.js" : "main.jsx";
      const mount = isVue ? (kind === "full" ? vueInstall : vueMount) : reactMount;
      writeFileSync(join(dir, isVue ? "App.vue" : "App.jsx"), sample(mode, kind, "vite"));
      writeFileSync(join(dir, main), mount);
      writeFileSync(file, `<!doctype html><div id="${isVue ? "app" : "root"}" class="stage"></div><script type="module" src="./${kind}/${main}"></script>`);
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
    rmSync(root, { recursive: true, force: true, maxRetries: 3 });
}
