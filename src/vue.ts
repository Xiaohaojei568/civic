import type { App } from "vue";
import type { Locale } from "./utils/locale";
import "./elements";
import * as components from "./adapters/vue-components";
import { registerElements } from "./utils/registry";
import { vLoading } from "./utils/loadingDirective";

type CsdnGlobalComponents = typeof components;
declare module "vue" {
  interface GlobalComponents extends CsdnGlobalComponents {}
}

export * from "./adapters/vue-components";
export type * from "./package/Form/validation";
export type * from "./package/Form/Upload";
export { genFileId } from "./utils/uploadId";
export { setLocale, getLocale, zhCn, en, type Locale, type Language, type LocaleMessages } from "./utils/locale";
export type * from "./instances";
export type { CsdnVue } from "./adapters/vue";
export { vLoading };
export { loading } from "./package/Feedback/Feedback";
export { message, notify } from "./package/Feedback/Toast";
export { messageBox } from "./package/Feedback/Modal";

const CsdnUI = {
  install(app: App, options: { locale?: Locale } = {}) {
    if (options.locale) app.provide("csdn-ui:locale", options.locale);
    registerElements();
    for (const [name, component] of Object.entries(components)) app.component(name, component);
    app.directive("loading", vLoading);
  },
};

export default CsdnUI;
