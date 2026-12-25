import "./elements";
import { registerElements } from "./utils/registry";
export type * from "./package/Form/validation";
export type * from "./instances";
export type { Button } from "./package/Button/Button";
export { loading, type LoadingOptions } from "./package/Feedback/Feedback";
export { messageBox, type BoxOptions } from "./package/Feedback/Modal";
export { message, notify, type Notice, type NoticeProgress } from "./package/Feedback/Toast";
export { CvComponent } from "./utils/CvComponent";
export { CvElement } from "./utils/CvElement";
export { useNamespace, type UseNamespaceReturn } from "./utils/useNamespace";
export { bindModel } from "./utils/bindModel";
export * from "./icons/element";

registerElements();
