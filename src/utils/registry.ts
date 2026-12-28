import theme from "../styles/theme.css?inline";

// 按需和全量入口共用一次初始化。用户已通过 style.css 预加载时复用页面的主题。
let themeReady = false;
function ensureTheme() {
  if (themeReady) return;
  const loaded = getComputedStyle(document.documentElement).getPropertyValue("--csdn-theme-ready");
  if (!loaded) {
    if ("adoptedStyleSheets" in document && "replaceSync" in CSSStyleSheet.prototype) {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(theme);
      document.adoptedStyleSheets = [sheet, ...document.adoptedStyleSheets];
    } else {
      const style = document.createElement("style");
      style.textContent = theme;
      document.head.prepend(style);
    }
  }
  themeReady = true;
}

// 同一实现文件可以声明多个标签。由公共入口决定本次实际注册的范围。
const definitions = new Map<string, CustomElementConstructor>();

export function declareElement(tag: string, ctor: CustomElementConstructor) {
  definitions.set(tag, ctor);
}

// 框架在创建 DOM 前注册用到的标签。声明式子节点由父组件读取，没有构造函数。
export function registerComponent(tag: string) {
  if (!definitions.has(tag)) return;
  if (tag === "csdn-pagination") registerElements(["csdn-select"]);
  if (tag === "csdn-dropdown") registerElements(["csdn-button"]);
  registerElements([tag]);
}

export function registerElements(tags: Iterable<string> = definitions.keys()) {
  ensureTheme();
  for (const tag of tags) {
    if (customElements.get(tag)) continue;
    const ctor = definitions.get(tag);
    if (!ctor) throw new Error("CSDN UI 未找到组件定义 " + tag);
    customElements.define(tag, ctor);
  }
}
