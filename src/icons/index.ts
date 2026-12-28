import { CsdnIcon } from "./element";
export * from "./element";

if (globalThis.customElements && !customElements.get("csdn-icon"))
  customElements.define("csdn-icon", CsdnIcon);
