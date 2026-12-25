import type { Api } from "./shared";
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

// 示例和包入口共享同一组标签，包含 layout、checkbox 等主标签与目录名不同的组件。
export function componentTags(slug: string) {
  const api = reference[slug];
  return [api.tag ?? "cv-" + slug, ...Object.keys(api.children ?? {})];
}

export const componentName = (tag: string) =>
  tag.replace(/(^|-)(\w)/g, (_, _dash, ch) => ch.toUpperCase());

export const services: Record<string, string> = {
  message: "message",
  notification: "notify",
  loading: "loading",
  "message-box": "messageBox",
};
