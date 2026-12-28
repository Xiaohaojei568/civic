import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// 三个入口共享声明文件。单独遍历各入口，确保使用其中一个框架时不要求安装另一个。
const root = "dist/npm/.types";
const files = new Set(readdirSync(root, { recursive: true }).filter(name => name.endsWith(".d.ts")));
const published = new Set();
for (const mode of ["html", "vue", "react"]) {
  const used = new Set();
  function visit(name) {
    if (used.has(name)) return;
    used.add(name);
    const firstVisit = !published.has(name);
    published.add(name);
    const source = readFileSync(join(root, name), "utf8");
    // NodeNext 要求相对路径带具体文件名和扩展名。
    const esm = source.replace(
      /(\bfrom\s+|\bimport\s*(?:\(\s*)?)["']([^"']+)["']/g,
      (match, prefix, specifier) => {
        if (!specifier.startsWith(".")) {
          if (specifier !== mode && !/^lit-html(?:\/|$)/.test(specifier))
            throw Error(mode + " 的 " + name + " 引用了未声明的依赖 " + specifier);
          return match;
        }
        const base = specifier.replace(/\.js$/, "");
        const target = [base, base + "/index"].find(candidate =>
          files.has(join(dirname(name), candidate + ".d.ts")),
        );
        if (!target) throw Error(name + " 缺少类型依赖 " + specifier);
        visit(join(dirname(name), target + ".d.ts"));
        return prefix + '"' + target + '.js"';
      },
    );
    if (!firstVisit) return;
    const dest = join("dist/npm", "types", name);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, esm);
  }
  visit(mode === "html" ? "main.d.ts" : mode + ".d.ts");
}
for (const file of files) {
  if (!published.has(file) && /\bdeclare global\b/.test(readFileSync(join(root, file), "utf8")))
    throw Error("请在公共入口引入全局声明 " + file);
}
rmSync(root, { recursive: true });
