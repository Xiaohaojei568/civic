import { readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// tsc 也会为只在实现中使用的模块生成声明。仅保留公共入口可达的文件。
const root = "dist/types";
const files = new Set(
  readdirSync(root, { recursive: true }).filter((name) => name.endsWith(".d.ts")),
);
const used = new Set();
function visit(name) {
  if (used.has(name)) return;
  used.add(name);
  const file = join(root, name);
  const source = readFileSync(file, "utf8");
  // 主题由公开的 style.css 入口提供，声明中不应引用未分发的源文件。
  const esm = source.replace(/^import "\.\.\/styles\/theme\.css";\r?\n/m, "").replace(
    /(\bfrom\s+|\bimport\s*(?:\(\s*)?)["'](\.[^"']+)["']/g,
    (_, prefix, specifier) => {
      // NodeNext 要求相对路径包含扩展名，目录导入也要指向具体文件。
      const base = specifier.replace(/\.js$/, "");
      const target = [base, base + "/index"].find((candidate) =>
        files.has(join(dirname(name), candidate + ".d.ts")),
      );
      if (!target) throw Error(name + " 缺少类型依赖 " + specifier);
      visit(join(dirname(name), target + ".d.ts"));
      return prefix + '"' + target + '.js"';
    },
  );
  if (esm !== source) writeFileSync(file, esm);
}
visit("main.d.ts");
for (const file of used) {
  if (/["'](?:vue|react)["']/.test(readFileSync(join(root, file), "utf8")))
    throw Error("核心入口的声明依赖可选框架 " + file);
}
visit("vue.d.ts");
visit("react.d.ts");
for (const file of files) {
  if (used.has(file)) continue;
  const path = join(root, file);
  if (/\bdeclare global\b/.test(readFileSync(path, "utf8")))
    throw Error("请在公共入口引入全局声明 " + file);
  unlinkSync(path);
}
writeFileSync(join(root, "elements.d.ts"), 'import "./main.js";\nexport {};\n');
