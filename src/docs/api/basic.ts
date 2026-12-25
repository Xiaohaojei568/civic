import {
  type Api,
  p,
  str,
  num,
  bool,
  slot,
  method,
  event,
  color,
  size,
  disabled,
  tone,
  direction,
  model,
} from "./shared";
const alignment = [
  str("align", "交叉轴对齐方式。", "center"),
  str("alignment", "优先于 align。"),
  str("justify", "主轴对齐方式。", "flex-start"),
];
const contents = [slot("子元素或文本。")];
const typography = [
  color,
  size,
  tone,
  bool("truncated", "超出宽度时单行省略。"),
  num("line-clamp", "最多显示的行数，设置后启用多行省略。"),
];
const area = { props: [str("height", "区域高度，含 CSS 单位。", "60px")], slots: contents };
const resize = event(
  "resize",
  "{ index, sizes }",
  "分隔条下标与左右或上下两块的新尺寸，单位为 px。",
);
export const basic: Record<string, Api> = {
  button: {
    props: [
      {
        ...tone,
        description: "外观类型，读取后移除宿主上的 type。通过 :type 动态切换，组内可继承。",
      },
      p(
        "native-type",
        "button | submit | reset",
        "原生按钮的表单行为，JS 属性为 nativeType。",
        "button",
      ),
      size,
      disabled,
      bool("loading", "显示加载指示器并阻止点击。"),
      bool("plain", "朴素样式。"),
      bool("round", "胶囊圆角。"),
      bool("circle", "等宽高的圆形按钮。"),
      bool("dashed", "虚线边框。"),
      bool("text", "文字按钮。"),
      bool("bg", "给文字按钮添加背景。"),
      bool("link", "链接外观。"),
      color,
      bool("dark", "深色背景适配。"),
      str("icon", "Civic Icons 名称，如 search。"),
      str("loading-icon", "加载时替代默认旋转指示器的图标名。"),
      bool("auto-insert-space", "自动分隔两个汉字。"),
      bool("autofocus", "挂载后请求焦点。"),
      str("aria-label", "纯图标按钮的可访问名称。"),
      p("tag", "button | a | span | div", "内部渲染的元素。", "button"),
      str("href", "tag 为 a 时的链接地址。"),
      str("target", "链接打开位置。"),
      str("rel", "链接关系。"),
    ],
    events: [
      event("click", "MouseEvent", "点击或键盘激活。调用 preventDefault() 可取消原生表单动作。"),
    ],
    methods: [
      method(
        "ref",
        "只读属性，内部交互元素，也可通过 ::part(button) 设置样式。",
        "HTMLElement | null",
      ),
      method("shouldAddSpace", "只读属性，当前是否自动分隔文字。", "boolean"),
      method("size", "当前生效尺寸，包含继承值。", "string"),
      method("type", "当前生效的视觉类型，包含继承值。", "string"),
      method("disabled", "当前是否禁用，包含继承状态。", "boolean"),
      method("click()", "在可用状态触发点击。"),
      method("focus(options?)", "将焦点移至内部元素，参数为 FocusOptions。"),
    ],
    slots: [
      slot("按钮文本及内容。"),
      slot("自定义前置图标，优先于 icon。", "icon"),
      slot("加载中的图标或内容。", "loading"),
    ],
    children: {
      "cv-button-group": {
        props: [tone, size, direction()],
        slots: [slot("一组 cv-button，子按钮可覆盖组的类型和尺寸。")],
      },
    },
  },
  border: {
    props: [
      str("type", "CSS 边框样式，如 solid、dashed、dotted。", "solid"),
      str("width", "边框宽度。", "1px"),
      str("color", "边框颜色。", "var(--line)"),
      str("radius", "圆角半径。", "6px"),
    ],
    slots: contents,
  },
  color: {
    props: [{ ...color, initial: "var(--accent)" }, tone],
    events: [event("select", "string", "点击色块后返回浏览器计算的背景色。")],
    slots: [slot("色块上的说明，默认显示颜色值。")],
  },
  container: {
    props: [
      p(
        "direction",
        "horizontal | vertical",
        "包含直属页头或页脚时自动纵向，其余情况横向。",
        "自动",
      ),
    ],
    slots: [slot("放置页头、侧栏、主体、页脚或嵌套容器。")],
    children: {
      "cv-header": area,
      "cv-footer": area,
      "cv-aside": { props: [str("width", "侧栏宽度。", "300px")], slots: contents },
      "cv-main": { props: [], slots: [slot("可滚动的主体内容。")] },
    },
  },
  icon: {
    props: [
      str("name", "图标名，例如 arrow-right 或 rocket。"),
      p("size", "number | CSS 长度", "数字按像素处理。", "1em"),
      str("color", "主描边颜色。", "继承"),
      p("variant", "line | duotone", "双色模式单独着色细节路径。", "line"),
      str("accent", "细节颜色。", "#12b3a1"),
      num("stroke-width", "描边宽度，范围 0.5 至 4。", 1.8),
      str("label", "提供后 SVG 设置为图像角色，否则作为装饰隐藏。"),
      bool("spin", "循环旋转，遵循减少动态效果偏好。"),
    ],
    slots: [slot("自定义 SVG，优先于内置图标。")],
    methods: [
      method("getIcon(name)", "模块导出，查找名称、分类与路径。", "Glyph | undefined"),
      method(
        "iconSvg(name, options?)",
        "模块导出，生成 SVG 字符串。选项含 size、color、accent、variant、strokeWidth、label。",
        "string",
      ),
    ],
  },
  layout: {
    tag: "cv-row",
    props: [
      str("tag", "内部布局标签，例如 section、ul、div。", "div"),
      num("gutter", "列间距，单位 px。", 0),
      ...alignment,
      direction(),
    ],
    slots: [slot("放置 cv-col，超过 24 栏自动换行。")],
    children: {
      "cv-col": {
        props: [
          str("tag", "内部列标签，例如 li、article、div。", "div"),
          num("push", "向后移动的栏数。", 0),
          num("pull", "向前移动的栏数。", 0),
          num("xs", "宽度小于 768px 时占用的栏数。"),
          num("span", "占用的栏数，范围 0 至 24。", 24),
          ...["sm", "md", "lg", "xl"].map((key, i) =>
            num(
              key,
              `视口宽度达到 ${[768, 992, 1200, 1920][i]}px 后所占栏数，未指定时沿用上一档。`,
            ),
          ),
          num("offset", "左侧空出的栏数，范围 0 至 24。", 0),
        ],
        slots: contents,
      },
      "cv-layout": { props: [], slots: [slot("块级布局包装容器。")] },
    },
  },
  link: {
    props: [
      str("href", "目标地址。", "#"),
      str("target", "打开方式。", "_self"),
      tone,
      p("underline", "hover | always | never", "下划线显示方式。", "hover"),
      str("icon", "前置图标名。"),
      disabled,
    ],
    events: [event("click", "MouseEvent", "激活链接，禁用时阻止跳转。")],
    slots: [slot("链接内容。"), slot("自定义前置图标。", "icon")],
  },
  text: {
    props: [...typography, str("tag", "内部文字标签，如 span、p、strong、em、del、mark。", "span")],
    methods: [method("isTruncated", "只读，内容是否超出可显示的宽度或高度。", "boolean")],
    slots: contents,
  },
  scrollbar: {
    props: [
      str("id", "滚动条宿主 ID。"),
      str("tag", "内容标签，如 div、ul、section。", "div"),
      bool("native", "使用原生滚动条配色。"),
      bool("noresize", "不自动监听视口或内容尺寸变化。"),
      p(
        "mask",
        "boolean | top | bottom | left | right",
        "尚有可滚动内容时在相应边缘淡出。",
        "false",
      ),
      str("role", "滚动区域角色。", "region"),
      str("aria-label", "无障碍名称。"),
      str("aria-orientation", "滚动方向。"),
      num("tabindex", "视口焦点顺序。", 0),
      num("distance", "距边缘多少像素触发 end-reached。", 0),
      str("wrap-class", "滚动容器类名。"),
      str("view-class", "内容容器类名。"),
      p("wrap-style", "string | object", "滚动容器样式。"),
      p("view-style", "string | object", "内容容器样式。"),
      str("height", "滚动视口高度。", "auto"),
      str("max-height", "最大高度。", "none"),
    ],
    slots: [slot("滚动内容，视口可通过 ::part(wrap) 访问。")],
    events: [
      event("end-reached", "top | bottom | left | right", "向某方向滚动到边缘时触发。"),
      event("scroll", "{ scrollTop, scrollLeft }", "滚动位置，单位 px。"),
    ],
    methods: [
      method("handleScroll()", "手动处理滚动并派发事件。"),
      method("update()", "更新滚动边缘遮罩。"),
      method("wrapRef", "只读，原生滚动容器。", "HTMLElement"),
      method("setScrollTop(px)", "设置纵向位置。"),
      method("setScrollLeft(px)", "设置横向位置。"),
      method("scrollTo(x, y)", "滚动到坐标，也可传入一个 ScrollToOptions 对象。"),
    ],
  },
  space: {
    props: [
      p(
        "size",
        "number | CSS 长度 | small | default | large",
        "元素间距。三个预设分别为 8、12、16px。",
        "8px",
      ),
      direction(),
      bool("wrap", "允许换行。"),
      bool("fill", "允许子元素伸展填满可用宽度。"),
      num("fill-ratio", "子元素的起始占比。", 100),
      ...alignment,
    ],
    slots: contents,
  },
  splitter: {
    props: [
      disabled,
      model("(number | string)[]", "面板尺寸，末项填充剩余空间。拖动后回写各面板像素数。"),
      p("sizes", "(number | string)[]", "通过 :sizes 或 .sizes 设置各面板初始宽高。"),
      direction(),
      str("layout", "未设置 direction 时使用的排列方向。"),
      str("height", "面板总高度。", "200px"),
    ],
    events: [
      event("update:modelValue", "number[]", "调整后的各面板像素数。"),
      event("resize-start", "number", "开始拖动的分隔条下标。"),
      resize,
      event("resize-end", "number", "结束拖动的分隔条下标。"),
    ],
    slots: [slot("两个或更多 cv-splitter-panel。")],
    children: {
      "cv-splitter-panel": {
        props: [
          str("size", "初始尺寸，如 32% 或 180px。", "均分"),
          num("min", "最小像素尺寸。", 24),
        ],
        slots: contents,
      },
    },
  },
  typography: {
    props: [
      num("size", "字号，单位 px。", 16),
      str("weight", "字重。", "400"),
      num("line-height", "行高倍数。", 1.6),
    ],
    slots: contents,
  },
  "config-provider": {
    props: [
      str("color", "子组件主题主色。", "继承"),
      size,
      bool("disabled", "禁用范围内支持该配置的控件。"),
    ],
    slots: [slot("接受局部配置的组件。")],
  },
  divider: {
    props: [
      direction(),
      p("content-position", "left | center | right", "水平线中说明文字的位置。", "center"),
      str("border-style", "CSS 线型。", "solid"),
    ],
    slots: [slot("水平分割线的说明。")],
  },
  watermark: {
    props: [
      str("image", "使用图片地址替代文字。"),
      p("content", "string | string[]", "水印文本，数组分行。", "Civic UI"),
      num("z-index", "水印层级。", 2),
      p("offset", "[number,number]", "水平和垂直偏移量。", "[0,0]"),
      p(
        "font",
        "object",
        "支持 color、fontSize、fontFamily、fontWeight、fontStyle、fontGap 和 textAlign。",
      ),
      num("rotate", "旋转角度。", -22),
      p("gap", "[number, number]", "横纵间隔，单位 px。", "[80, 50]"),
      num("width", "水印单元宽度，单位 px。", 105),
      num("height", "水印单元高度，单位 px。", 35),
      str("color", "文字颜色。", "currentColor"),
    ],
    slots: [slot("被水印覆盖的内容。")],
  },
};
