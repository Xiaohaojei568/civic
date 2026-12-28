import { componentSources } from "../../../../scripts/component-sources.mjs";

// 只把标签和文件名映射发送给浏览器。展开源码时再加载单个文件。
export declare const data: Record<string, string>;

export default {
  watch: ["../../../../src/package/*/*.ts"],
  load() {
    const sources = componentSources();
    sources.set("csdn-icon", "icons/element.ts");
    return Object.fromEntries(sources);
  },
};
