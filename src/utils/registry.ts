// 同一实现文件可以声明多个标签。由公共入口决定本次实际注册的范围。
const definitions = new Map<string, CustomElementConstructor>();

export function declareElement(tag: string, ctor: CustomElementConstructor) {
  definitions.set(tag, ctor);
}

// 框架在创建 DOM 前注册用到的标签。声明式子节点由父组件读取，没有构造函数。
export function registerComponent(tag: string) {
  if (!definitions.has(tag)) return;
  registerElements(tag === "cv-pagination" ? ["cv-select", tag] : [tag]);
}

export function registerElements(tags: Iterable<string> = definitions.keys()) {
  for (const tag of tags) {
    if (customElements.get(tag)) continue;
    const ctor = definitions.get(tag);
    if (!ctor) throw new Error("Civic UI 未找到组件定义 " + tag);
    customElements.define(tag, ctor);
  }
}
