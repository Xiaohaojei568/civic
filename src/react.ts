import "./elements";
import * as components from "./adapters/react-components";
import { registerElements } from "./utils/registry";

export * from "./adapters/react-components";
export type * from "./package/Form/validation";
export type * from "./instances";
export type { CivicProps, CivicReact } from "./adapters/react";
export { loading } from "./package/Feedback/Feedback";
export { message, notify } from "./package/Feedback/Toast";
export { messageBox } from "./package/Feedback/Modal";

// 首次使用默认导出的组件集合时注册全库。仅使用具名导出时不会触发。
let installed = false;
const civicui = new Proxy(components, {
  get(target, key) {
    if (!installed && typeof key === "string" && key in target) {
      registerElements();
      installed = true;
    }
    return Reflect.get(target, key);
  },
});
export default civicui;
