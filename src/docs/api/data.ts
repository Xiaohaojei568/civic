import {
  type Api,
  p,
  str,
  num,
  bool,
  slot,
  method,
  event,
  model,
  control,
  disabled,
  options,
  tone,
  size,
  data,
} from "./shared";
import { calendar } from "./form";
const imageProps = [
  str("src", "图片地址。"),
  str("alt", "图片替代文本。"),
  p("fit", "cover | contain | fill | none | scale-down", "图片适配方式。", "cover"),
  bool("lazy", "浏览器延迟加载。"),
];
const images = {
  events: [
    event("load", "string", "加载成功的图片地址。"),
    event("error", "string", "加载失败的图片地址。"),
  ],
  slots: [slot("未提供图片或加载失败时的替代内容。")],
};
const title = str("title", "标题文字。");
const body = slot("主体内容。");
const result = (empty: boolean): Api => ({
  props: [
    title,
    str("description", "说明文本，优先于 sub-title。", empty ? "暂无数据" : "—"),
    str("sub-title", "补充说明。"),
    ...(empty
      ? []
      : [p("icon", "success | warning | error | info", "结果图标和颜色。", "success")]),
  ],
  slots: [slot("自定义图标或插图。", "icon"), body, slot("操作按钮或链接。", "extra")],
});
const panelName = str("name", "面板标识。", "下标字符串");
const byName = str("active-name", "指定当前面板名，可改用 v-model。");
function table(virtual = false): Api {
  return {
    props: [
      model("Row[]", "选中行。请传入来自 data 的原始行对象，需配置 selection 列。", "[]"),
      data,
      p(
        "columns",
        "Column[]",
        "列定义优先于子标签。字段支持 prop、dataKey 或 key，表头支持 label 或 title。可传入 formatter(row, column, value, index)。",
        "自动推断",
      ),
      p("selection", "Row[]", "通过 :selection 或 .selection 控制选中行。", "[]"),
      num("height", "视口最大高度，单位 px。", virtual ? 310 : "自适应"),
      num("row-height", "行高，最小 24px。虚拟表格按固定行高计算。", 42),
      str("filter-text", "按单元格原始值过滤行。"),
      bool("show-overflow-tooltip", "为单元格提供完整内容的原生标题提示。"),
      bool("highlight-current-row", "点击时高亮当前行。"),
      bool("stripe", "交替行底色。"),
      bool("border", "显示单元格边框。"),
      str("empty-text", "无数据时的提示。", "暂无数据"),
    ],
    events: [
      event("selection-change", "Row[]", "勾选行或全选时回写 v-model。"),
      event("sort-change", "{ prop, order }", "排序字段与方向。"),
      event("row-click", "Row", "被点击的行对象。"),
    ],
    methods: [
      method("clearSelection()", "取消所有勾选并触发 selection-change。"),
      method("getSelectionRows()", "读取当前勾选的行。", "Row[]"),
      method("scrollToRow(index)", "滚动到指定行，下标从 0 开始。"),
      method("sort(key, order?)", "按列排序。order 为 ascending（默认）或 descending。"),
    ],
    children: {
      "cv-table-column": {
        props: [
          str("prop", "行对象中的字段名。"),
          str("label", "表头。", "字段名"),
          p("type", "selection | index", "可选特殊列，分别表示勾选和序号。", "数据列"),
          bool("sortable", "允许点击表头切换排序。"),
          p("width", "number | CSS 长度", "数字表示像素。", "auto"),
        ],
      },
    },
  };
}
function tree(virtual = false): Api {
  return {
    props: [
      model("Key | Key[]", "默认绑定当前节点的键。开启 show-checkbox 时双向绑定勾选键数组。", "空"),
      p("data", "TreeNode[]", "节点含 id、label，可带 children、disabled。", "[]"),
      str("node-key", "节点唯一键字段，缺失时取 value 或 label。", "id"),
      p("value", "Key", "当前高亮节点的键。"),
      bool("show-checkbox", "显示勾选框。"),
      bool("check-strictly", "关闭双向父子联动，各节点独立勾选。"),
      str("filter-text", "按节点名称过滤并展开匹配路径。"),
      bool("default-expand-all", "默认展开全部。"),
      p("default-expanded-keys", "Key[]", "默认展开的节点键。", "[]"),
      p("default-checked-keys", "Key[]", "默认选中的节点键。", "[]"),
      bool("expand-on-click-node", "点击节点文字切换展开状态。", true),
      num("height", "视口最大高度，单位 px。", virtual ? 240 : "自适应"),
      disabled,
    ],
    events: [
      event("node-click", "TreeNode", "被点击的节点。"),
      event("update:modelValue", "Key", "点击节点文字时回写键。"),
      event("input", "Key", "当前节点更新。"),
      event("change", "Key", "选定节点。"),
      event(
        "check-change",
        "Key[]",
        "回写所有完全选中的键。部分选中的父节点显示横线，不进入数组。",
      ),
      event("node-expand", "TreeNode", "展开节点。"),
      event("node-collapse", "TreeNode", "收起节点。"),
    ],
    methods: [
      method("filter(term)", "按节点 label 筛选，传空字符串还原。"),
      method("getCheckedKeys()", "获取勾选节点键。", "Key[]"),
      method("getHalfCheckedKeys()", "获取部分选中的父节点键，包含深层祖先。", "Key[]"),
      method("setCheckedKeys(keys)", "按键设置勾选集合并更新父子状态，不派发用户交互事件。"),
    ],
  };
}
export const display: Record<string, Api> = {
  avatar: {
    props: [
      ...imageProps,
      p("size", "number | small | large", "边长，以 px 为单位。small 为 24，large 为 56。", "40"),
      p("shape", "circle | square", "头像形状。", "circle"),
    ],
    ...images,
  },
  image: {
    props: [
      ...imageProps,
      bool("preview", "点击放大，按 Escape 或点击预览关闭。"),
      p("preview-src-list", "string[]", "仅启用当前图片的预览，未实现多图切换。"),
    ],
    ...images,
    methods: [method("openPreview()", "手动打开当前图片的预览。")],
  },
  badge: {
    props: [
      p("value", "number | string", "角标内容。"),
      num("max", "超过上限显示上限加 +。", "不限"),
      bool("is-dot", "仅显示圆点。"),
      bool("hide", "隐藏角标。"),
      { ...tone, initial: "danger" },
      str("color", "自定义角标颜色，优先于 type。"),
    ],
    slots: [slot("需要角标的元素。")],
  },
  calendar,
  card: {
    props: [
      str("header", "头部标题。"),
      str("footer", "底部文本。"),
      p("shadow", "always | hover | never", "阴影显示时机。", "always"),
    ],
    slots: [body, slot("自定义头部。", "header"), slot("自定义底部。", "footer")],
  },
  carousel: control(
    "number | string",
    "按索引或名称指定当前项，切换回写从 0 开始的索引。",
    "0",
    [
      str("height", "轮播区域高度。", "220px"),
      bool("show-indicators", "显示指示器。", true),
      bool("show-arrow", "显示切换箭头。", true),
      bool("autoplay", "自动切换，悬停时暂停。", true),
      num("interval", "自动切换间隔，最短 300ms。", 3000),
      bool("loop", "到边界后循环。", true),
      disabled,
    ],
    {
      methods: [
        method("prev()", "上一张。"),
        method("next()", "下一张。"),
        method("setActiveItem(indexOrName)", "按索引或名称切换。"),
      ],
      slots: [slot("每个直接子元素是一张幻灯片。")],
      children: { "cv-carousel-item": { props: [panelName], slots: [body] } },
    },
  ),
  collapse: control(
    "string | string[]",
    "展开的面板名数组，手风琴模式使用单个名称。",
    "空",
    [
      str("icon-position", "设为 left 时将图标放到左侧。", "right"),
      str("expand-icon", "展开操作的图标。"),
      str("collapse-icon", "收起操作的图标。"),
      bool("accordion", "只允许展开一项。"),
      byName,
      disabled,
    ],
    {
      slots: [slot("添加 cv-collapse-item 面板。")],
      children: {
        "cv-collapse-item": {
          props: [panelName, title, str("label", "优先于 title 的标题。"), disabled],
          slots: [body],
        },
      },
    },
  ),
  descriptions: {
    props: [
      title,
      size,
      str("direction", "设为 vertical 时文字在内容上面。"),
      num("column", "每行排列的项目数。", 3),
    ],
    slots: [slot("放入 cv-descriptions-item。")],
    children: {
      "cv-descriptions-item": { props: [str("label", "项目名称。")], slots: [slot("项目的值。")] },
    },
  },
  empty: result(true),
  result: result(false),
  "infinite-scroll": {
    props: [
      str("height", "滚动容器高度。", "200px"),
      num("distance", "距底部多少 px 触发。", 12),
      num("delay", "两次触发的最小间隔，单位 ms。", 180),
      bool("disabled", "暂停触发 load。"),
    ],
    events: [event("load", "—", "滚动接近底部，请追加内容或停止加载。")],
    slots: [slot("滚动列表，可动态追加。")],
  },
  pagination: control(
    "number",
    "当前页码，从 1 开始。",
    "1",
    [
      num("current-page", "初始页码，v-model:current-page 可单独回写。", 1),
      num("page-size", "每页条数，支持 v-model:page-size。", 10),
      num("total", "总记录数。", 0),
      num("pager-count", "最多显示的数字按钮数量，取 5 至 21 的奇数。", 7),
      bool("hide-on-single-page", "仅一页时隐藏分页器。"),
      num("page-count", "直接指定页数，优先于 total。", "自动计算"),
      p("page-sizes", "number[]", "可选的每页条数。", "[10, 20, 50, 100]"),
      str("layout", "用逗号组合 total、sizes、prev、pager、next、jumper。", "prev,pager,next"),
      size,
      disabled,
    ],
    {
      events: [
        event("current-change", "number", "页码更新。"),
        event("size-change", "number", "每页条数更新，随后回到第一页。"),
      ],
    },
  ),
  progress: {
    props: [
      num("percentage", "百分比，限制在 0 至 100。", 0),
      p("type", "line | circle | dashboard", "进度条形态。", "line"),
      p("status", "success | warning | exception", "状态色。"),
      p(
        "color",
        "string | {color,percentage}[] | Function",
        "自定义颜色、分段阈值或颜色函数，优先于状态。",
      ),
      bool("indeterminate", "未知进度，持续滚动或旋转。"),
      num("duration", "滚动及条纹动画的周期，单位秒。", 3),
      p("stroke-linecap", "butt | round | square", "环形进度条两端的形状。", "round"),
      p("format", "(percentage: number) => string", "通过 JS 属性设置显示文本的格式。"),
      num("stroke-width", "线宽，单位 px。", "直线 8，圆形 7"),
      num("width", "环形或仪表盘宽度。", 122),
      bool("striped-flow", "让条纹持续移动。"),
      bool("striped", "直线进度条显示斜纹。"),
      bool("show-text", "显示百分比文字。", true),
      bool("text-inside", "将百分比放在直线进度条内。"),
    ],
    slots: [slot("替换直线进度条的百分比文本。")],
  },
  skeleton: {
    props: [
      bool("loading", "为 false 时显示真实内容。", true),
      num("rows", "正文行数，另含一行标题。", 3),
      bool("animated", "默认骨架的渐变动画。"),
    ],
    slots: [slot("加载结束后的内容。"), slot("自定义骨架。", "template")],
  },
  table: table(),
  "table-v2": table(true),
  tag: {
    props: [
      tone,
      size,
      str("label", "未传插槽时的标签名称。"),
      bool("closable", "显示关闭按钮。"),
      bool("round", "胶囊形外观。"),
      p("effect", "light | dark | plain", "填充方式。", "light"),
    ],
    events: [event("close", "—", "关闭前触发，可调用 preventDefault() 阻止。")],
    methods: [method("close()", "请求关闭标签。")],
    slots: [slot("标签内容。")],
  },
  timeline: {
    props: [bool("reverse", "反转节点的视觉顺序。")],
    slots: [slot("按顺序放置 cv-timeline-item。")],
    children: {
      "cv-timeline-item": {
        props: [str("timestamp", "时间说明。"), tone, str("color", "自定义节点颜色。")],
        slots: [slot("事件描述。")],
      },
    },
  },
  tour: {
    props: [
      model("boolean", "控制引导显示，关闭时回写 false。", "false"),
      bool("open", "打开引导。"),
      bool("mask", "引导时显示遮罩，使用字符串 false 关闭。", true),
      str("mask-color", "引导遮罩的 CSS 颜色。"),
      p("steps", "Step[]", "每项使用 target 选择器、title 和 description。"),
      { ...data, description: "未提供 steps 时的步骤数据源。" },
    ],
    events: [
      event("update:modelValue", "boolean", "调用 start 或关闭时回写。"),
      event("change", "number", "切换后的步骤索引。"),
      event("finish", "—", "完成最后一步。"),
      event("close", "—", "引导结束或被关闭。"),
    ],
    methods: [method("start()", "从第一步开始。"), method("close()", "关闭并取消高亮。")],
    children: {
      "cv-tour-step": {
        props: [str("target", "目标元素选择器。"), title],
        slots: [slot("步骤说明文本。")],
      },
    },
  },
  tree: tree(),
  "tree-v2": tree(true),
  statistic: {
    props: [
      title,
      num("value", "需要格式化的数值。", 0),
      num("precision", "小数位数，0 至 15。", 0),
      str("prefix", "数字前缀。"),
      str("suffix", "数字后缀或单位。"),
    ],
    slots: [slot("自定义前缀。", "prefix"), slot("自定义后缀。", "suffix")],
  },
  segmented: control("string | number", "选中的选项值。", "空", [
    options,
    disabled,
    size,
    bool("block", "占满可用宽度。"),
    p("direction", "horizontal | vertical", "排列方向。", "horizontal"),
  ]),
  tabs: control(
    "string",
    "选中的面板名称。",
    "首项",
    [
      byName,
      bool("closable", "显示关闭按钮。"),
      p("type", "card | border-card", "设置标签或整个区域的卡片边框。", "常规"),
      disabled,
    ],
    {
      events: [
        event("tab-click", "string", "被点击的面板名称。"),
        event("tab-remove", "string", "即将移除的面板名称，可调用 preventDefault() 阻止。"),
      ],
      slots: [slot("放入 cv-tab-pane。")],
      children: {
        "cv-tab-pane": {
          props: [
            panelName,
            str("label", "选项卡名称。"),
            str("title", "未提供 label 时的标题。"),
            disabled,
          ],
          slots: [body],
        },
      },
    },
  ),
};
