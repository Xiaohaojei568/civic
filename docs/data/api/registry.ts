import type { Api } from "./shared";
import { tagPrefix } from "../../../src/utils/useNamespace";
import { addDisplayDocs } from "./display-extra";
import { addChoiceDocs } from "./choices-extra";
import { addSelectionDocs } from "./selection-extra";
import { addInstanceDocs } from "./instances";
import { basic } from "./basic";
import { form } from "./form";
import { display } from "./data";
import { navigation } from "./navigation";
import { feedback } from "./feedback";

export const reference: Record<string, Api> = {
  ...basic,
  ...form,
  ...display,
  ...navigation,
  ...feedback,
};

addInstanceDocs(reference);
addSelectionDocs(reference);
addChoiceDocs(reference);
addDisplayDocs(reference);

// 示例和包入口共享同一组标签，包含 layout、checkbox 等主标签与目录名不同的组件。
export function componentTags(slug: string) {
  const api = reference[slug];
  return [api.tag ?? tagPrefix + slug, ...Object.keys(api.children ?? {})];
}

export const componentName = (tag: string) =>
  tag.replace(/(^|-)(\w)/g, (_, _dash, ch) => ch.toUpperCase());

// 标签、框架组件和实例类型分别使用 csdn-form-item、CsdnFormItem 和 FormItemInstance。
export const componentBaseName = (tag: string) =>
  componentName(tag.slice(tagPrefix.length));

export const services: Record<string, string> = {
  message: "message",
  notification: "notify",
  loading: "loading",
  "message-box": "messageBox",
};
