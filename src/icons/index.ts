import { CvIcon } from "./element";
export * from "./element";

if (globalThis.customElements && !customElements.get("cv-icon"))
  customElements.define("cv-icon", CvIcon);
