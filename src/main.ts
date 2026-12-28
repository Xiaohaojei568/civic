import "./elements";
import { registerElements } from "./utils/registry";
export type * from "./package/Form/validation";
export type * from "./package/Form/Upload";
export { genFileId } from "./utils/uploadId";
export { setLocale, getLocale, zhCn, en, type Locale, type Language, type LocaleMessages } from "./utils/locale";
export type * from "./instances";
export type { Button } from "./package/Button/Button";
export { loading, type LoadingOptions } from "./package/Feedback/Feedback";
export { messageBox, type BoxOptions } from "./package/Feedback/Modal";
export { message, notify, type Notice, type NoticeProgress } from "./package/Feedback/Toast";
export { CsdnComponent } from "./utils/CsdnComponent";
export { CsdnElement } from "./utils/CsdnElement";
export { useNamespace, type UseNamespaceReturn } from "./utils/useNamespace";
export { bindModel } from "./utils/bindModel";
export * from "./package/Basic/Icon";

registerElements();
