import type { App } from "vue";
import "./elements";
import * as components from "./adapters/vue-components";
import { registerElements } from "./utils/registry";
import { vLoading } from "./utils/loadingDirective";

export * from "./adapters/vue-components";
export type * from "./package/Form/validation";
export type * from "./instances";
export { vLoading };
export { loading } from "./package/Feedback/Feedback";
export { message, notify } from "./package/Feedback/Toast";
export { messageBox } from "./package/Feedback/Modal";

const civicui = {
  install(app: App) {
    registerElements();
    for (const [name, component] of Object.entries(components)) app.component(name, component);
    app.directive("loading", vLoading);
  },
};

export default civicui;
