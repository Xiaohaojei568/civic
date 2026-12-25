import {
  type Api,
  bool,
  size,
  p,
  str,
  num,
  slot,
  event,
  control,
  options,
  disabled,
  direction,
  visibility,
  visible,
} from "./shared";
const item = str("index", "项目标识。", "下标");
const href = str("href", "链接目标。");
const title = str("title", "显示文本，未指定时使用 label 或内部文本。");
const label = str("label", "项目文字。");
const selected = event("select", "string | number", "选中项的标识。");
const contents = [slot("项目显示文本。")];
const mode = direction("vertical");
export const navigation: Record<string, Api> = {
  affix: {
    props: [
      num("offset", "与指定边缘的距离，单位 px。", 0),
      p("position", "top | bottom", "粘附的边缘。", "top"),
    ],
    slots: [slot("要固定的元素，粘附范围由最近的滚动容器决定。")],
  },
  anchor: control("string", "当前高亮的 href。", "空", [mode, options], {
    children: { "cv-anchor-link": { props: [href, title, label], slots: contents } },
  }),
  backtop: {
    props: [
      str("target", "滚动容器的 CSS 选择器。", "window"),
      num("visibility-height", "显示按钮所需的最小滚动距离，单位 px。", 200),
      num("right", "距窗口右侧像素数。", 40),
      num("bottom", "距窗口底部像素数。", 40),
    ],
    events: [event("click", "MouseEvent", "点击后目标平滑滚动至顶部。")],
    slots: [slot("自定义按钮图标。")],
  },
  breadcrumb: {
    props: [
      str("separator-icon", "替换文字分隔符的图标名称。"),
      str("separator", "面包屑分隔符。", "/"),
      options,
    ],
    events: [selected],
    children: { "cv-breadcrumb-item": { props: [href, item, title, label], slots: contents } },
  },
  dropdown: control(
    "string | number",
    "最近选择的命令值。",
    "空",
    [
      visible,
      options,
      disabled,
      size,
      bool("hide-on-click", "选中后关闭下拉菜单。", true),
      str("label", "触发按钮的文字。", "更多操作"),
      p("trigger", "click | hover", "展开菜单的方式。", "click"),
    ],
    {
      events: [visibility, event("command", "string | number", "用户选中的命令。")],
      children: {
        "cv-dropdown-item": {
          props: [str("command", "选项对应的命令值。", "下标"), disabled, title, label],
          slots: contents,
        },
      },
    },
  ),
  menu: control(
    "string | number",
    "当前激活菜单项的 index 或 value。",
    "空",
    [{ ...mode, name: "mode" }, options],
    {
      events: [selected],
      children: { "cv-menu-item": { props: [item, title, label, disabled], slots: contents } },
    },
  ),
  "page-header": {
    props: [
      str("icon", "返回图标，none 表示隐藏。", "back"),
      str("title", "返回按钮的文字。", "返回"),
      str("content", "主标题。"),
    ],
    events: [event("back", "—", "点击返回，需自行处理导航。")],
    slots: [slot("追加在主标题后。"), slot("右侧操作区。", "extra")],
  },
  steps: {
    props: [
      num("active", "当前步骤下标，从 0 开始。之前的步骤显示为完成。", 0),
      direction(),
      options,
    ],
    children: {
      "cv-step": {
        props: [
          title,
          label,
          str("icon", "当前步骤和未完成步骤的图标名称。"),
          str("description", "步骤说明。"),
        ],
        slots: contents,
      },
    },
  },
};
