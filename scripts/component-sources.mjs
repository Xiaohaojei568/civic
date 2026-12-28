import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// 构建入口和文档源码面板共用组件声明的位置。
export function componentSources() {
  const modules = new Map([["csdn-icon", "package/Basic/Icon.ts"]]);
  for (const file of readdirSync("src/package", { recursive: true })) {
    if (!file.endsWith(".ts")) continue;
    const source = readFileSync(join("src/package", file), "utf8");
    const declarations = source.split("interface HTMLElementTagNameMap")[1] ?? "";
    for (const [, tag] of declarations.matchAll(/"(csdn-[\w-]+)"\s*:/g)) {
      if (modules.has(tag)) throw Error("重复的组件声明 " + tag);
      modules.set(tag, "package/" + file.replaceAll("\\", "/"));
    }
  }
  return modules;
}
