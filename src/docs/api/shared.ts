export type Row = { name: string; description: string; type: string; initial?: string };
export interface Api {
  tag?: string;
  props: Row[];
  events?: Row[];
  methods?: Row[];
  slots?: Row[];
  children?: Record<string, Api>;
}
export const p = (name: string, type: string, description: string, initial = "—"): Row => ({
  name,
  type,
  description,
  initial,
});
export const str = (name: string, description: string, initial?: string) =>
  p(name, "string", description, initial);
export const num = (name: string, description: string, initial?: string | number) =>
  p(name, "number", description, initial?.toString());
export const bool = (name: string, description: string, on = false) =>
  p(name, "boolean", description, String(on));
export const event = (name: string, type: string, description: string): Row => ({
  name,
  type,
  description,
});
export const method = (name: string, description: string, type = "void") =>
  event(name, type, description);
export const slot = (description: string, name = "默认") => event(name, "", description);
export const disabled = bool("disabled", "禁用交互，默认继承上层配置。");
export const readonly = bool("readonly", "只读，阻止修改。");
export const clearable = bool("clearable", "提供清空操作。");
export const size = p(
  "size",
  "small | default | large",
  "控件尺寸，未指定时继承上层配置。",
  "default",
);
export const color = str("color", "CSS 颜色值，例如 #5754d9。");
export const tone = p("type", "primary | success | warning | danger | info", "语义颜色。");
export const direction = (initial = "horizontal") =>
  p("direction", "horizontal | vertical", "排列方向。", initial);
export const label = str("label", "控件的无障碍名称。");
export const options = p(
  "options",
  "(string | number | Option)[]",
  "候选项。对象使用 label、value，可选 disabled 和嵌套的 children。",
  "[]",
);
export const data = p(
  "data",
  "object[]",
  "数据源。可通过 :data 或元素的 data 属性传入对象数组。",
  "[]",
);
export const visible = p(
  "v-model:visible",
  "boolean",
  "双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。",
  "false",
);
export const visibility = event("visible-change", "boolean", "浮层显示或隐藏。");
export const model = (type: string, desc: string, initial = "—") =>
  p("v-model", type, desc, initial);
export function control(
  type: string,
  desc: string,
  initial: string,
  props: Row[] = [],
  { valueProp, ...extra }: Partial<Api> & { valueProp?: Row } = {},
): Api {
  return {
    ...extra,
    props: [
      model(type, desc, initial),
      valueProp ??
        p(
          "value / model-value",
          type,
          "初始值或单向绑定，可用 .value 或 .modelValue 读写。",
          initial,
        ),
      ...props,
    ],
    events: [
      event("update:modelValue", type, "交互产生新值，v-model 据此回写。"),
      event("input", type, "值更新时触发。"),
      event("change", type, "选定或确认修改时触发。"),
      ...(extra.events ?? []),
    ],
  };
}
