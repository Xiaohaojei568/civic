import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// tsc 一次生成声明。分别追踪三个公开入口，只复制本包实际引用的类型。
const root = "dist/.types";
const files = new Set(readdirSync(root, { recursive: true }).filter(name => name.endsWith(".d.ts")));
const published = new Set();
for (const mode of ["html", "vue", "react"]) {
  const used = new Set();
  function visit(name) {
    if (used.has(name)) return;
    used.add(name);
    published.add(name);
    const source = readFileSync(join(root, name), "utf8");
    // 主题由公开的 style.css 入口提供。NodeNext 要求相对路径带具体文件名和扩展名。
    const esm = source.replace(/^import "\.\.\/styles\/theme\.css";\r?\n/m, "").replace(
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
    const dest = join("dist", mode, "types", name);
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
