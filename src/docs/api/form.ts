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
  readonly,
  clearable,
  options,
  size,
  label,
  data,
  visible,
  visibility,
} from "./shared";
const hint = (initial = "请输入") => str("placeholder", "空值时的占位提示。", initial);
const optionTags = {
  "cv-option": {
    props: [
      str("label", "显示名称，默认使用内部文本。"),
      str("value", "选项值，默认使用内部文本。"),
      bool("disabled", "禁止选择。"),
    ],
    slots: [slot("选项名称。")],
  },
};
const candidate = event("select", "Option", "返回选中的对象，包含 label 与 value。");
const popupSlots = [slot("下拉选项上方的说明。", "header"), slot("下拉选项下方的说明。", "footer")];
const selectMethods = [
  method("focus()", "聚焦当前控件。"),
  method("blur()", "移除焦点并关闭浮层。"),
  method("close()", "收起面板。"),
  method("inputRef", "只读，面板的搜索框或当前输入框。", "HTMLInputElement | null"),
];
const selectEvents = [
  event("focus", "FocusEvent", "控件获得焦点。"),
  event("blur", "FocusEvent", "控件失去焦点。"),
  event("popup-scroll", "{ scrollTop, scrollLeft }", "下拉列表滚动。"),
  event("end-reached", "bottom", "滚动到底部。"),
  event("search-error", "unknown", "异步查询失败。"),
];
const selectSlots = [
  ...popupSlots,
  slot("空列表内容。", "empty"),
  slot("等待返回时的内容。", "loading"),
];
const selectProps = [
  p("props", "object", "可用 label、value、disabled 和 children 指定数据字段名。"),
  str("placement", "面板方位和对齐，如 top-start。", "自动"),
  num("offset", "面板与触发器间距。", 7),
  str("name", "内部原生控件名称。"),
  str("aria-label", "控件的无障碍名称。"),
  num("tabindex", "控件焦点顺序。"),
  bool("loading", "等待数据时显示加载提示。"),
  str("loading-text", "加载提示。", "加载中…"),
  str("no-data-text", "无数据时显示的文字。", "暂无数据"),
  str("no-match-text", "没有匹配项时的提示。", "暂无匹配项"),
  str("popper-class", "面板附加类名。"),
  str("value-key", "对象的唯一键，自动补全中指定显示内容字段。"),
  num("debounce", "远程查询防抖毫秒数。", 300),
  bool("loop-navigation", "键盘可在首尾循环。", true),
  bool("validate-event", "字段交互触发表单校验。", true),
  options,
  { ...data, description: "没有 options 或子选项时使用的备选数据源。" },
  visible,
  disabled,
  size,
];
function select(cascade = false, tree = false): Api {
  return control(
    cascade ? "Key[] | Key[][]" : "string | number | Key[]",
    cascade ? "单选返回完整键路径，多选返回路径数组。" : "选中项的值，多选时为值数组。",
    "空",
    [
      ...selectProps,
      str("clear-icon", "清除图标。", "close"),
      bool("collapse-tags", "限制可见标签数量，其余折叠显示。"),
      bool("collapse-tags-tooltip", "悬停时查看全部标签。"),
      num("max-collapse-tags", "折叠后最多保留的标签数。", 1),
      str("suffix-icon", "下拉图标。", "arrow-down"),
      str("id", "宿主元素的 ID。"),
      p("value-on-clear", "string", "清空单选的写入值。", "空字符串"),
      bool("automatic-dropdown", "聚焦触发器时打开面板。"),
      ...(!tree && !cascade
        ? [
            num("multiple-limit", "最多选取几项，0 表示不限。", 0),
            bool("allow-create", "配合 filterable，允许确认新文本作为选项。"),
            bool("remote", "搜索结果由远程方法给出。"),
            p(
              "remote-method",
              "(query) => Promise<Option[]> | void",
              "返回候选列表或由调用方更新 options。忽略过期请求的返回值。",
            ),
            p("filter-method", "(query) => void", "自行根据关键词更新候选项。"),
            bool("reserve-keyword", "多选后保留搜索关键字。", true),
            bool("default-first-option", "搜索后高亮第一项。"),
          ]
        : []),
      ...(cascade ? [bool("show-last-level", "只显示末级名称。")] : []),
      hint("请选择"),
      bool("multiple", tree ? "开启多选并显示父子复选框。" : "允许多选。"),
      ...(tree
        ? [
            bool(
              "show-checkbox",
              "启用勾选多选，子项部分选中时父级显示横线，模型只包含全选节点的键。",
            ),
            bool("check-strictly", "父子勾选相互独立。"),
          ]
        : []),
      bool("filterable", "显示搜索框，按名称过滤。"),
      clearable,
    ],
    {
      events: [
        candidate,
        visibility,
        ...selectEvents,
        event("remove-tag", "Key", "多选时取消选中。"),
        event("clear", "新值", "点击清空图标。"),
        ...(cascade ? [event("expand-change", "Key[]", "展开下级时返回当前路径。")] : []),
      ],
      methods: [
        ...selectMethods,
        method("selectedLabel", "选中值对应的标签。", "string | string[]"),
        ...(tree
          ? [
              method("getHalfCheckedKeys()", "读取半选键。", "Key[]"),
              method("getCheckedKeys()", "读取勾选键。", "Key[]"),
              method("setCheckedKeys(keys)", "写入选中键。"),
            ]
          : []),
      ],
      slots: [...selectSlots, slot("触发器前缀。", "prefix")],
      children: optionTags,
    },
  );
}
const editable = (desc: string, mention = false) =>
  control(
    "string",
    desc,
    "空",
    [
      ...selectProps,
      hint(),
      ...(mention
        ? [
            str("prefix", "触发提及的字符。", "@"),
            str("split", "选中后添加的分隔符。", "空格"),
            p("filter-option", "(query, item) => boolean", "自定义候选筛选。"),
          ]
        : [
            p(
              "fetch-suggestions",
              "(query, done) => void | Promise<Option[]>",
              "通过回调或返回值提供候选列表。",
            ),
            bool("trigger-on-focus", "聚焦时请求候选项。", true),
            bool("highlight-first-item", "高亮第一条结果。"),
            bool("select-when-unmatched", "没有选项时按回车提交输入。"),
            bool("hide-loading", "请求期间隐藏加载状态。"),
          ]),
    ],
    {
      events: [
        candidate,
        visibility,
        ...selectEvents,
        ...(mention ? [event("search", "string", "提及关键词发生变化。")] : []),
      ],
      methods: selectMethods,
      slots: selectSlots,
      children: optionTags,
    },
  );
const date = (kind: string, format: string) =>
  control(
    "string | [string, string]",
    format + "，区间为起止值数组。",
    "空",
    [
      ...(kind === "time"
        ? []
        : [
            p(
              "type",
              kind === "datetime"
                ? "datetime | datetimerange"
                : "date | daterange | month | monthrange | year | yearrange | week | datetime | datetimerange",
              "日期输入模式，含 range 时启用区间。",
              kind,
            ),
          ]),
      str("default-value", "没有选中值时打开面板的初始日期或时间。"),
      ...(kind === "time"
        ? []
        : [str("format", "YYYY/MM/DD 或 YYYY/MM/DD HH:mm 以斜线展示日期，不改变模型。")]),
      str("prefix-icon", "更换触发按钮的图标。"),
      bool("is-range", "显示起止两个输入框，选定开始后自动切换到结束。"),
      visible,
      hint("按模式显示日期或时间提示"),
      str("min", "下限，格式与输入模式一致。"),
      str("max", "上限，格式与输入模式一致。"),
      clearable,
      readonly,
      disabled,
      label,
    ],
    {
      slots: kind === "time" ? [] : [slot("在指定日期上追加标记。", "YYYY-MM-DD")],
      events: [visibility, event("clear", "string | [string, string]", "点击清除按钮后触发。")],
    },
  );
export const calendar = control(
  "string | Date",
  "输入日期或 Date 对象，选中后返回 YYYY-MM-DD 字符串。",
  "今天",
  [str("min", "最早可选日期。"), str("max", "最晚可选日期。"), disabled],
  {
    events: [
      event("select", "string", "点击日期后返回选中日期。"),
      event("panel-change", "string", "切月或回到今天时返回面板日期。"),
    ],
    methods: [method("selectDate(key)", "传入 prev-month、next-month 切月，或 today 选中今天。")],
    slots: [slot('指定日期的附加内容，例如 slot="2026-05-08"。', "YYYY-MM-DD")],
  },
);
const picker = (panel: boolean) =>
  control(
    "string",
    "十六进制颜色，开启透明度时也可用八位色值。",
    "#409eff",
    [
      disabled,
      bool("show-alpha", "显示透明度通道并输出八位十六进制颜色。"),
      ...(panel ? [bool("border", "显示面板边框。")] : [size]),
      p("predefine", "string[]", "面板底部可点击的预设颜色。", "内置 6 色"),
      ...(panel ? [] : [visible]),
    ],
    { events: panel ? [] : [visibility] },
  );
const choice = (many: boolean): Api => {
  const name = many ? "cv-checkbox" : "cv-radio";
  const single: Api = {
    props: [
      model(
        many ? "boolean | Key[]" : "boolean | Key",
        many
          ? "独立勾选时为布尔值。配置 value 后可共用数组。"
          : "独立项可绑定布尔值，有 value 时绑定选中的键。",
        "false",
      ),
      bool("checked", "勾选状态。"),
      p("value", "string | number", "在组或共享绑定中的值。数字用 :value 传入。"),
      str("label", "未填写插槽时的文字。"),
      disabled,
      ...(many
        ? [bool("indeterminate", "显示半选横线，也可通过 .indeterminate 读写。它独立于 checked。")]
        : []),
    ],
    events: ["update:modelValue", "input", "change"].map((name) =>
      event(name, "boolean", "独立项勾选状态变化。"),
    ),
    slots: [slot("选项文本。")],
  };
  return {
    tag: name + "-group",
    ...control(
      many ? "Key[]" : "string | number",
      many ? "已勾选的值数组。" : "唯一选中的值。",
      many ? "[]" : "空",
      [
        options,
        disabled,
        bool("button", "按钮式选项。"),
        bool("border", "显示选项边框。"),
        ...(many
          ? [
              bool("show-check-all", "显示全选框。自动计算半选，忽略禁用项并遵守 min、max 限制。"),
              num("min", "最少选择数。", 0),
              num("max", "最多选择数。", "不限"),
            ]
          : []),
      ],
      {
        slots: [slot("可用 " + name + " 声明选项；设置 options 后优先使用数据源。")],
        children: { [name]: single },
      },
    ),
  };
};
const fieldValidation = [
  method("size", "当前生效的字段尺寸，包含从容器继承的值。", "string"),
  method("validateMessage", "当前错误信息。", "string"),
  method("validateState", "当前校验状态。", "string"),
  method("setInitialValue(value)", "设置当前项下次重置时使用的值。"),
  method("validate()", "校验当前字段。", "Promise<boolean>"),
  method("clearValidate()", "移除字段错误。"),
  method("resetField()", "单独恢复当前字段的初始值。"),
  method("focus(options?)", "将焦点移至本项的可用控件。"),
];
export const form: Record<string, Api> = {
  autocomplete: editable("输入的文本，选择候选后采用其 label。"),
  mention: editable("完整文本，选择候选后替换末尾的 @关键字。", true),
  select: select(),
  "select-v2": select(),
  "tree-select": select(false, true),
  cascader: select(true),
  "color-picker": picker(false),
  "color-picker-panel": picker(true),
  "date-picker-panel": {
    ...calendar,
    props: [...calendar.props, bool("border", "显示面板边框。")],
  },
  "date-picker": date("date", "日期为 YYYY-MM-DD，年月为 YYYY-MM，周为 YYYY-Www"),
  "datetime-picker": date("datetime", "本地时间 YYYY-MM-DDTHH:mm"),
  "time-picker": date("time", "时间 HH:mm"),
  "time-select": control(
    "string",
    "选中的 HH:mm 时间。",
    "空",
    [
      str("format", "设置 hh:mm A 以十二小时制显示。", "HH:mm"),
      str("start", "起始时间。", "09:00"),
      str("end", "结束时间。", "18:00"),
      str("step", "相邻时间间隔，格式为 HH:mm。", "00:30"),
      str("min-time", "早于此时间的选项不可选。"),
      str("max-time", "晚于此时间的选项不可选。", "23:59"),
      disabled,
      hint("选择时间"),
      visible,
      clearable,
    ],
    { events: [visibility, event("clear", "string", "清空选中的时间。")] },
  ),
  checkbox: choice(true),
  radio: choice(false),
  form: {
    props: [
      model(
        "Record<string, unknown>",
        "以表单项 prop 为键的对象，监听字段 input、change 与表单 reset。",
        "{}",
      ),
      p("model", "object", "使用 :model 或 .model 批量读写字段值。", "{}"),
      p(
        "rules",
        "Record<string, FormRule | FormRule[]>",
        "按 prop 配置 FormRule。可指定类型、范围、正则、触发时机和异步校验函数。",
        "{}",
      ),
      bool("inline", "行内显示表单项，空间不足时自动换行。"),
      size,
      str("label-width", "标签列宽度。可用 CSS 长度或像素数。", "96px"),
      p(
        "label-position",
        "right | left | top",
        "控制标签左右对齐或置顶，手机宽度自动置顶。",
        "right",
      ),
      str("label-suffix", "在字段标签后追加文本。"),
      bool("hide-required-asterisk", "隐藏必填标记，保留校验规则。"),
      bool("show-message", "展示失败原因。", true),
      p("require-asterisk-position", "left | right", "设置必填星号位置。", "left"),
      bool("inline-message", "在输入框旁显示错误。"),
      bool("status-icon", "显示校验结果图标。"),
      bool("validate-on-rule-change", "替换已绑定的校验规则后重新校验。", true),
      p(
        "scroll-into-view-options",
        "boolean | ScrollIntoViewOptions",
        "传给原生 scrollIntoView 的参数。",
        "{ block: 'center' }",
      ),
      bool("scroll-to-error", "校验失败后滚动并聚焦第一个无效字段。"),
      str("label", "表单区域的无障碍名称。"),
      disabled,
    ],
    events: [
      event("validate", "boolean", "整体校验结束。"),
      event("submit", "object", "点击 native-type=submit 且校验通过，返回字段对象。"),
      event("reset", "object", "恢复初始值后的字段对象。"),
    ],
    methods: [
      method(
        "validate(callback?)",
        "校验所有字段，可传入 (ok: boolean) => void。",
        "Promise<boolean>",
      ),
      method("validateField(props)", "仅验证指定字段，支持字段名或名称数组。", "Promise<boolean>"),
      method("setInitialValues(data)", "设置指定字段的重置值，当前输入不变。"),
      method("resetFields(props?)", "恢复初始值并触发 reset，可指定字段。"),
      method("clearValidate(props?)", "清除错误，保留当前输入。"),
      method("scrollToField(prop)", "把目标表单项滚到可视区域内。"),
      method("getField(prop)", "按字段名查找表单项。", "FormItem | undefined"),
      method("fields", "所有带 prop 的字段实例，只读属性。", "FormItem[]"),
    ],
    slots: [slot("表单项及操作按钮。")],
    children: {
      "cv-form-item": {
        props: [
          str("prop", "字段键，需与数据和校验规则一致。"),
          str("for", "标签关联的控件 ID。"),
          bool("inline-message", "在字段旁显示错误信息。"),
          p("validate-status", "success | error | validating", "手动设置展示状态。"),
          str("name", "未指定 prop 时的字段键。"),
          str("label", "字段名称。"),
          bool("required", "必填。"),
          str("message", "必填错误提示。"),
          str("error", "外部错误提示，也可从实例读取当前错误。"),
          p("rules", "FormRule | FormRule[]", "只对本项生效，和表单规则合并。"),
          p("label-position", "left | right | top", "单独调整本项标签。", "继承"),
          str("label-width", "本项标签列宽度。", "继承"),
          str("label-suffix", "本项标签后缀。", "继承"),
          bool("show-message", "显示本项的错误。", true),
          bool("hide-required-asterisk", "单独隐藏必填标记。"),
          size,
        ],
        methods: fieldValidation,
        slots: [
          slot("当前字段控件。"),
          slot("覆盖标签文字。", "label"),
          slot("自定义错误内容。", "error"),
        ],
      },
    },
  },
  input: control(
    "string",
    "输入内容。",
    "空",
    [
      str("type", "textarea 为多行，其他使用原生输入类型，如 password、email。", "text"),
      hint(),
      label,
      size,
      disabled,
      readonly,
      clearable,
      num("maxlength", "最大字符数。", "不限"),
      num("rows", "多行输入的可见行数。", 3),
      bool("show-word-limit", "同时设置 maxlength 时显示字数。"),
      str("clear-icon", "清除按钮图标。", "close"),
      bool("show-password", "显示密码可见性按钮。"),
      str("autocomplete", "原生输入自动填充。", "off"),
      num("minlength", "最小长度。"),
      str("name", "原生字段名。"),
      str("form", "内部控件的 form 属性。"),
      str("inputmode", "软键盘模式。"),
      str("aria-label", "辅助技术可读取的名称。"),
      num("tabindex", "内部控件的焦点顺序。"),
      bool("autofocus", "自动聚焦。"),
      bool("validate-event", "参与表单的交互校验。", true),
      str("prefix-icon", "前缀图标名称。"),
      str("suffix-icon", "后缀图标名称。"),
      ...["min", "max", "step"].map((name) => str(name, "原生输入限制，配合 number 或日期类型。")),
      p("formatter", "(value:string) => string", "展示时格式化，在 JS 中传入。"),
      p("parser", "(value:string) => string", "在写回模型前解析用户输入。"),
      p("autosize", "boolean | { minRows?, maxRows? }", "多行输入随内容增高。", "false"),
      p("resize", "none | both | horizontal | vertical", "多行输入拖动方向。", "vertical"),
      p("input-style", "string | object", "应用到内部原生控件的 CSS。"),
      p("word-limit-position", "inside | outside", "字数位置。", "inside"),
      p(
        "model-modifiers",
        "{ trim?: boolean, number?: boolean }",
        "写回前去掉两侧空格或转成数字。",
      ),
      p("count-graphemes", "(text:string) => number", "自定义字符计数，用于字数显示与长度限制。"),
    ],
    {
      events: [
        event("clear", "string", "清空后触发。"),
        ...[
          "blur",
          "focus",
          "keydown",
          "mouseleave",
          "mouseenter",
          "compositionstart",
          "compositionupdate",
          "compositionend",
        ].map((name) => event(name, "Event", "原生输入和焦点交互。")),
      ],
      methods: [
        method("focus(options?)", "聚焦原生输入框。"),
        method("blur()", "移除焦点。"),
        method("select()", "选中输入内容。"),
        method("resizeTextarea()", "重新计算自适应高度。"),
        method("ref", "当前渲染的输入控件。", "HTMLInputElement | HTMLTextAreaElement | null"),
        method("input", "单行输入框实例。", "HTMLInputElement | null"),
        method("textarea", "多行输入框实例。", "HTMLTextAreaElement | null"),
        method("textareaStyle", "当前多行输入框的行内样式。", "CSSStyleDeclaration | undefined"),
        method("isComposing", "当前是否处于输入法组合输入阶段。", "boolean"),
        method("passwordVisible", "当前是否已切换到明文显示。", "boolean"),
        method("clear()", "清空并聚焦。"),
      ],
      slots: [
        slot("自定义密码切换图标。", "password-icon"),
        slot("单行输入框前的附加内容。", "prepend"),
        slot("前缀图标或文字。", "prefix"),
        slot("后缀图标或文字。", "suffix"),
        slot("单行输入框后的附加内容。", "append"),
      ],
    },
  ),
  "input-number": control(
    "number",
    "当前数值。",
    "0",
    [
      num("min", "最小值。", "不限"),
      num("max", "最大值。", "不限"),
      num("step", "每次增减量。", 1),
      num("precision", "小数位数，0 至 15。", "按步长与当前值推算"),
      bool("step-strictly", "输入值对齐至步长的整数倍。"),
      str("decrease-icon", "减少按钮图标。", "minus"),
      str("increase-icon", "增加按钮图标。", "plus"),
      str("controls-position", "设为 right 时两个按钮都靠右。"),
      bool("controls", "显示加减按钮。", true),
      size,
      label,
      disabled,
    ],
    { slots: [slot("前缀", "prefix"), slot("后缀", "suffix")] },
  ),
  "input-tag": control(
    "string[]",
    "已添加的标签数组。",
    "[]",
    [
      size,
      clearable,
      str("trigger", "确认按键的 KeyboardEvent.key。", "Enter"),
      str("separator", "额外的单字符分隔符。"),
      str("clear-icon", "清除按钮图标。", "close"),
      hint("回车添加"),
      num("max", "最多可添加的标签数。", "不限"),
      disabled,
    ],
    {
      slots: [slot("前缀", "prefix"), slot("后缀", "suffix")],
      events: [
        event("add-tag", "string", "按回车添加的文本。"),
        event("remove-tag", "string", "被移除的文本。"),
      ],
    },
  ),
  "input-otp": control(
    "string",
    "只保留数字，保留前导零。",
    "空",
    [
      size,
      readonly,
      str("separator", "两组数字中间的分隔文字。"),
      num("length", "输入框数量，1 至 20。", 6),
      bool("mask", "以密码形式显示。"),
      disabled,
    ],
    { events: [event("finish", "string", "输入达到指定位数时返回完整内容。")] },
  ),
  rate: control("number", "当前分数。", "0", [
    size,
    num("max", "星数上限，1 至 20。", 5),
    bool("allow-half", "支持半星。"),
    p("texts", "string[]", "每一档对应的评价文字。"),
    str("icon", "评分图标。", "star"),
    bool("show-score", "显示数字得分。"),
    bool("clearable", "再次点击同一分值可清零。"),
    str("color", "星标颜色。", "#f7ba2a"),
    disabled,
  ]),
  slider: control("number | [number, number]", "当前数值或上下限数组。", "最小值或完整区间", [
    num("min", "最小值。", 0),
    num("max", "最大值。", 100),
    num("step", "步长。", 1),
    size,
    bool("range", "分别设置上下限。"),
    bool("show-input", "同时显示数字输入框。"),
    label,
    disabled,
  ]),
  switch: control(
    "boolean | string | number",
    "开关状态或自定义值。",
    "false",
    [
      p(
        "active-value",
        "boolean | string | number",
        "打开时的值。使用 :active-value 保留变量类型。",
        "true",
      ),
      p(
        "inactive-value",
        "boolean | string | number",
        "关闭时的值。使用 :inactive-value 保留变量类型。",
        "false",
      ),
      size,
      str("active-icon", "右侧图标。"),
      str("inactive-icon", "左侧图标。"),
      str("active-text", "右侧说明。"),
      str("inactive-text", "左侧说明。"),
      bool("checked", "未指定值时初始打开。"),
      bool("loading", "加载时禁止切换。"),
      num("width", "开关宽度，单位像素。", 40),
      bool("inline-prompt", "在轨道内部显示文本或图标。"),
      str("active-action-icon", "打开时滑块内的图标。"),
      str("inactive-action-icon", "关闭时滑块内的图标。"),
      str("name", "内部按钮名称。"),
      str("id", "开关宿主 ID。"),
      str("aria-label", "无障碍名称。"),
      num("tabindex", "按钮焦点顺序。"),
      bool("validate-event", "交互后触发表单校验。", true),
      p("before-change", "() => boolean | Promise<boolean>", "返回 false 或异步拒绝可取消切换。"),
      label,
      disabled,
    ],
    {
      methods: [method("focus(options?)", "聚焦开关按钮。")],
      slots: [
        slot("打开时内容。", "active"),
        slot("关闭时内容。", "inactive"),
        slot("打开时的圆点内容。", "active-action"),
        slot("关闭时的圆点内容。", "inactive-action"),
      ],
    },
  ),
  transfer: control("Key[]", "右侧已选项目的键。", "[]", [
    bool("filterable", "分别搜索两侧的数据。"),
    str("empty-text", "列表为空时显示的文字。", "暂无数据"),
    p("data", "{ key, label, disabled? }[]", "左右两侧共用的项目数组。", "[]"),
    options,
    disabled,
  ]),
  upload: control(
    "File[]",
    "浏览器 File 对象数组。通过 v-model 或 fileList 控制。",
    "[]",
    [
      str("action", "上传地址。未设置时只操作本地列表。"),
      str("name", "FormData 中的字段名。", "file"),
      bool("auto-upload", "添加后自动向 action 发送 POST 请求。"),
      bool("drag", "启用拖放。"),
      bool("multiple", "允许同时选择多个文件。"),
      str("accept", "允许的扩展名或 MIME 类型，以逗号分隔。"),
      num("limit", "文件数量上限。", "不限"),
      disabled,
    ],
    {
      valueProp: p("file-list", "File[]", "通过 :file-list 或 .fileList 设置文件列表。", "[]"),
      events: [
        event("remove", "File", "用户移除的文件。"),
        event("exceed", "File[]", "超过数量限制时返回本次选择。"),
        event("success", "{ file, response }", "上传成功，response 是原生 Response。"),
        event("error", "string | { file, error }", "类型不支持或上传出错。"),
      ],
      methods: [
        method("submit()", "提交未成功且没有正在上传的文件。", "Promise<void>"),
        method("abort()", "取消正在进行的请求。"),
        method("clearFiles()", "取消请求并清空列表。"),
      ],
      slots: [slot("上传按钮或拖放区域内容。"), slot("文件限制等说明。", "tip")],
    },
  ),
};
