import { usage } from "./usage.mjs";
import topics from "./reference.json" with { type: "json" };
import { completeExamples } from "./guides/complete.mjs";
import { formExamples } from "./guides/form.mjs";
// 一份形态清单，三个框架均由真实的组件入口渲染。name 是形态说明，model 是可编辑初值。
const c = (tag, props = {}, children = "", model) => ({ tag, props, children, model });
const sample = (name, ...nodes) => ({ name, nodes });
const set = (tag, entries) =>
  entries.map(([name, props, text, value]) => sample(name, c(tag, props, text, value)));
const field = (tag, entries) =>
  set(
    tag,
    entries.map(([name, props, value]) => [name, props, "", value]),
  );
const trigger = (tag, name, props) => sample(name, { ...c(tag, props, "", false), trigger: name });
const teams = ["设计", "研发", "测试"];
const options = ["上海", "杭州", { label: "南京", value: "南京", disabled: true }, "成都"];
const departments = [
  {
    id: 1,
    label: "产品研发",
    children: [
      { id: 11, label: "设计" },
      { id: 12, label: "前端" },
      { id: 13, label: "后端", disabled: true },
    ],
  },
  {
    id: 2,
    label: "市场运营",
    children: [
      { id: 21, label: "内容" },
      { id: 22, label: "推广" },
    ],
  },
];
const tree = (tag) =>
  field(tag, [
    ["基础用法", { data: departments, "default-expand-all": true }, ""],
    ["部分选中", { data: departments, "show-checkbox": true, "default-expand-all": true }, [11]],
    ["全部选中", { data: departments, "show-checkbox": true, "default-expand-all": true }, [1, 2]],
    [
      "父子独立",
      {
        data: departments,
        "show-checkbox": true,
        "check-strictly": true,
        "default-expand-all": true,
      },
      [1, 21],
    ],
  ]);
const cities = (tag) =>
  field(tag, [
    ["基础用法", { options, placeholder: "请选择城市" }, ""],
    ["搜索与清空", { options, filterable: true, clearable: true }, "杭州"],
    ["多选", { options, multiple: true, clearable: true }, ["上海", "成都"]],
    ["禁用", { options, disabled: true }, "成都"],
  ]);
const tasks = [
  { name: "林晓", task: "交互设计" },
  { name: "张辰", task: "视觉验收" },
  { name: "陈可", task: "前端开发" },
];
const columns = [
  { prop: "name", label: "成员", sortable: true },
  { prop: "task", label: "分工" },
];
const tables = (tag) =>
  field(tag, [
    ["基础用法", { data: tasks, columns }],
    ["斑马纹与边框", { data: tasks, columns, stripe: true, border: true }],
    ["可勾选行", { data: tasks, columns: [{ type: "selection", width: 48 }, ...columns] }, []],
    ["空数据", { data: [], columns, "empty-text": "没有待分配任务" }],
  ]);
const button = (text, type = "primary") => c("button", { type }, text);
const people = ["林晓", "白杨", "许宁", "韩雪"];
const colors = [
  ["主色", "primary"],
  ["成功", "success"],
  ["警告", "warning"],
  ["危险", "danger"],
  ["信息", "info"],
];
const notices = (tag) =>
  ["success", "warning", "info", "error"].map((type, i) => {
    const name = ["成功", "警告", "提示", "错误"][i];
    return trigger(tag, name, {
      type,
      ...(tag === "notification" ? { title: name } : {}),
      message: ["保存成功", "变更尚未保存", "有一条新动态", "提交失败"][i],
      ...(i === 1 ? { "show-close": true } : {}),
    });
  });
const nav = [
  { label: "概览", value: "overview" },
  { label: "成员", value: "team" },
  { label: "设置", value: "settings" },
];
const slides = ["灵感收集", "设计评审", "上线验收"].map((t, i) =>
  c("carousel-item", {}, [c("color", { color: ["#5754d9", "#078369", "#a25728"][i] }, t)]),
);
const folds = ["配送范围", "退换政策"].map((title, i) =>
  c("collapse-item", { title, name: String(i) }, i ? "支持七天内退换" : "全国主要城市均可配送"),
);
const info = [
  c("descriptions-item", { label: "姓名" }, "林晓"),
  c("descriptions-item", { label: "城市" }, "杭州"),
];
const panes = ["概览", "详情", "记录"].map((label, i) =>
  c("tab-pane", { label, name: String(i) }, label + "内容"),
);
const longList = Array.from({ length: 10 }, (_, i) => c("text", {}, "第 " + (i + 1) + " 条记录"));
const list = c("space", { direction: "vertical", size: "small" }, longList);
const area = c("border", { radius: "10px" }, "项目资料 · 请妥善保管");
const tabs = ["收集", "评审", "完成"];
const blue = "#5754d9";
const date = "2026-05-12";
const bounds = { min: "2026-05-10", max: "2026-05-18" };
const tags = teams.map((x) => c("tag", {}, x));
const cols = (spans) =>
  spans.map((span) => c("col", { span }, [c("border", {}, String(span) + " 栅格")]));
const dividerPanels = [c("splitter-panel", {}, "目录"), c("splitter-panel", {}, "详情")];
const anchorItems = [
  { label: "基础示例", value: "#variants" },
  { label: "组合示例", value: "#examples" },
  { label: "接口", value: "#api" },
];

export const variants = {
  button: [
    sample("基础用法", c("button", {}, "默认"), ...colors.map(([t, k]) => button(t, k))),
    sample(
      "朴素与虚线",
      c("button", { type: "primary", plain: true }, "朴素"),
      c("button", { dashed: true }, "虚线"),
    ),
    sample(
      "圆角与圆形",
      c("button", { round: true, type: "success" }, "已完成"),
      c("button", { circle: true, icon: "plus", "aria-label": "新增" }),
    ),
    sample(
      "文字与链接",
      c("button", { text: true, bg: true }, "文字"),
      c("button", { link: true, type: "primary" }, "链接"),
    ),
    sample(
      "尺寸",
      ...["small", "default", "large"].map((size, i) =>
        c("button", { size }, ["小号", "默认", "大号"][i]),
      ),
    ),
    sample(
      "图标按钮",
      c("button", { type: "primary", icon: "search" }, "搜索"),
      c("button", { icon: "download" }, "下载"),
    ),
    sample("加载中", c("button", { loading: true, type: "primary" }, "提交中")),
    sample(
      "禁用状态",
      c("button", { disabled: true }, "默认按钮"),
      c("button", { type: "primary", disabled: true }, "主要按钮"),
    ),
    sample(
      "自定义颜色",
      c("button", { color: "#078369" }, "通过审核"),
      c("button", { color: "#078369", plain: true }, "查看记录"),
    ),
    sample(
      "原生按钮类型",
      c("button", { type: "primary", "native-type": "button" }, "普通操作"),
      c("button", { "native-type": "reset" }, "重置"),
    ),
    sample(
      "按钮组",
      c("button-group", { type: "primary" }, [
        c("button", {}, "上一页"),
        c("button", {}, "下一页"),
      ]),
    ),
  ],
  border: set("border", [
    ["实线", {}, "标准边框"],
    ["虚线", { type: "dashed", color: blue }, "重点区域"],
    ["点线与圆角", { type: "dotted", radius: "20px", width: "2px" }, "自定义圆角"],
  ]),
  color: set(
    "color",
    colors.map(([text, type]) => [text, { type }, text]),
  ),
  container: set("container", [
    [
      "上下布局",
      { direction: "vertical" },
      [
        c("header", { height: "40px" }, "页头"),
        c("main", {}, "内容区"),
        c("footer", { height: "38px" }, "页脚"),
      ],
    ],
    [
      "左右布局",
      { direction: "horizontal" },
      [c("aside", { width: "88px" }, "侧栏"), c("main", {}, "工作区")],
    ],
  ]),
  icon: set("icon", [
    ["描边", { name: "search", size: 26 }],
    ["双色", { name: "rocket", size: 32, color: blue, variant: "duotone", accent: "#0ba88f" }],
    ["旋转", { name: "loading", size: 26, spin: true, label: "加载中" }],
  ]),
  layout: set("row", [
    ["等分两列", { gutter: 10 }, cols([12, 12])],
    ["非等分", { gutter: 8 }, cols([8, 16])],
    ["居中", { justify: "center" }, cols([14])],
  ]),
  link: set("link", [
    ["始终显示下划线", { href: "#api", underline: "always", type: "primary" }, "查看 API"],
    ["图标链接", { icon: "edit", href: "#examples" }, "编辑"],
    ["禁用", { disabled: true }, "不可访问"],
  ]),
  text: set("text", [
    ["小号", { size: "small" }, "辅助说明"],
    ["大号主色", { type: "primary", size: "large" }, "标题文字"],
    ["自定义颜色", { color: "#008978" }, "审核通过"],
  ]),
  scrollbar: set("scrollbar", [
    ["固定高度", { height: "95px" }, [list]],
    ["最大高度", { "max-height": "160px" }, [list]],
  ]),
  space: set("space", [
    ["紧凑", { size: 4 }, tags],
    ["宽松", { size: 20 }, tags],
    ["垂直", { direction: "vertical" }, tags],
  ]),
  splitter: set("splitter", [
    ["左右分隔", { height: "140px" }, dividerPanels, [90]],
    ["上下分隔", { direction: "vertical", height: "160px" }, dividerPanels, [70]],
  ]),
  typography: set("typography", [
    ["标题", { size: 24, weight: 700 }, "季度计划"],
    ["正文", { size: 16, "line-height": 1.8 }, "正文与段落"],
    ["注解", { size: 12 }, "更新于今天"],
  ]),
  "config-provider": set("config-provider", [
    ["小号", { size: "small" }, [button("新建")]],
    ["自定义主题", { color: "#078369", size: "large" }, [button("保存")]],
    ["全局禁用", { disabled: true }, [button("提交")]],
  ]),
  autocomplete: field("autocomplete", [
    ["候选补全", { options: people, placeholder: "输入姓名" }, "林"],
    ["大号输入", { options: teams, size: "large" }, ""],
    ["禁用", { options: people, disabled: true }, "林晓"],
  ]),
  cascader: field("cascader", [
    ["单条路径", { options: departments, clearable: true }, [1, 11]],
    [
      "路径多选",
      { options: departments, multiple: true },
      [
        [1, 12],
        [2, 21],
      ],
    ],
    ["搜索", { options: departments, filterable: true }, []],
  ]),
  checkbox: [
    sample("基础用法", c("checkbox", {}, "接收邮件提醒", false)),
    sample("多选框组", c("checkbox-group", { options: teams }, "", ["设计", "测试"])),
    sample(
      "半选与全选",
      c("checkbox-group", { options: teams, "show-check-all": true }, "", ["设计"]),
    ),
    sample("显式半选", c("checkbox", { indeterminate: true }, "部分可见")),
    sample("限制选择数量", c("checkbox-group", { options: teams, min: 1, max: 2 }, "", ["研发"])),
    sample("禁用", c("checkbox", { disabled: true }, "只读选项", true)),
  ],
  "color-picker-panel": field("color-picker-panel", [
    ["品牌色板", { predefine: [blue, "#078369", "#d53a56"] }, blue],
    ["禁用", { disabled: true }, "#078369"],
  ]),
  "color-picker": field("color-picker", [
    ["自定义色板", { predefine: [blue, "#078369", "#d53a56"] }, blue],
    ["禁用", { disabled: true }, "#078369"],
  ]),
  "date-picker-panel": field("date-picker-panel", [
    ["指定范围", bounds, date],
    ["禁用面板", { disabled: true }, date],
  ]),
  "date-picker": field("date-picker", [
    ["选择一天", { placeholder: "选择出发日期" }, ""],
    ["清空日期", { clearable: true }, date],
    ["限定日期", bounds, date],
    ["日期区间", { type: "daterange" }, ["2026-05-10", "2026-05-18"]],
    ["选择年份", { type: "year" }, "2026"],
    ["选择月份", { type: "month" }, "2026-05"],
    ["月份区间", { type: "monthrange" }, ["2026-04", "2026-06"]],
    ["选择周", { type: "week" }, "2026-W20"],
    ["年份区间", { type: "yearrange" }, ["2025", "2027"]],
    ["只读", { readonly: true }, date],
    ["禁用", { disabled: true }, date],
  ]),
  "datetime-picker": field("datetime-picker", [
    ["日期与时间", {}, "2026-05-12T14:20"],
    ["起止时间", { type: "datetimerange" }, ["2026-05-11T09:30", "2026-05-12T17:30"]],
    ["限定工作时段", { min: "2026-05-12T09:00", max: "2026-05-12T17:00" }, "2026-05-12T10:00"],
  ]),
  form: formExamples.map((example) => ({ ...example, formDemo: true })),
  input: field("input", [
    ["基础用法", { placeholder: "请输入姓名" }, ""],
    ["可清空", { clearable: true }, "工作台"],
    ["密码", { type: "password", "show-password": true }, "Civic"],
    ["多行文本", { type: "textarea", rows: 3, maxlength: 60, "show-word-limit": true }, "今日进度"],
    ["只读", { readonly: true }, "只读内容"],
    ["禁用", { disabled: true }, "禁用内容"],
  ]),
  "input-number": field("input-number", [
    ["步长与精度", { step: 0.25, precision: 2 }, 1.25],
    ["隐藏控制按钮", { controls: false }, 10],
    ["范围限制", { min: 0, max: 5 }, 4],
    ["禁用", { disabled: true }, 8],
  ]),
  "input-tag": field("input-tag", [
    ["最多三项", { max: 3 }, ["旅行", "摄影"]],
    ["空状态", { placeholder: "输入后按回车" }, []],
    ["禁用", { disabled: true }, teams],
  ]),
  "input-otp": field("input-otp", [
    ["四位验证码", { length: 4 }, "23"],
    ["隐藏内容", { mask: true, length: 6 }, "132465"],
    ["禁用", { disabled: true, length: 4 }, "8521"],
  ]),
  mention: field("mention", [
    ["输入 @ 提及成员", { options: people }, "请联系 "],
    ["禁用", { disabled: true, options: people }, "@白杨"],
  ]),
  radio: field("radio-group", [
    ["有禁用项", { options }, "上海"],
    ["选择分组", { options: teams }, "研发"],
    ["全部禁用", { options: teams, disabled: true }, "设计"],
  ]),
  rate: field("rate", [
    ["半星与分数", { "allow-half": true, "show-score": true }, 3.5],
    ["自定义颜色", { color: blue, max: 4 }, 3],
    ["只读评分", { disabled: true }, 4],
  ]),
  select: cities("select"),
  "select-v2": cities("select-v2"),
  slider: field("slider", [
    ["分段步长", { step: 10 }, 40],
    ["范围选择", { range: true }, [25, 80]],
    ["同步输入", { "show-input": true }, 65],
    ["禁用", { disabled: true }, 30],
  ]),
  switch: field("switch", [
    ["文字标记", { "active-text": "开", "inactive-text": "关" }, true],
    ["加载中", { loading: true }, true],
    ["禁用", { disabled: true }, false],
    ["自定义值", { "active-value": "是", "inactive-value": "否" }, "是"],
  ]),
  "time-picker": field("time-picker", [
    ["单个时间", { clearable: true }, "13:45"],
    ["工作时段", { min: "09:00", max: "18:00" }, "09:30"],
    ["起止时间", { "is-range": true }, ["08:30", "17:30"]],
    ["禁用", { disabled: true }, "18:00"],
  ]),
  "time-select": field("time-select", [
    ["每十五分钟", { step: "00:15" }, "09:15"],
    ["限制时间", { "min-time": "10:00", "max-time": "15:00" }, "11:00"],
    ["禁用", { disabled: true }, "15:00"],
  ]),
  transfer: field("transfer", [
    ["按成员分配", { options: people }, ["林晓"]],
    ["禁用项", { options }, ["成都"]],
  ]),
  "tree-select": field("tree-select", [
    ["单选", { data: departments, clearable: true }, 11],
    ["搜索节点", { data: departments, filterable: true, placeholder: "搜索部门" }, ""],
    [
      "多选与半选",
      {
        data: departments,
        multiple: true,
        "show-checkbox": true,
        filterable: true,
        clearable: true,
      },
      [11],
    ],
    ["整组勾选", { data: departments, multiple: true }, [1, 11, 12]],
    ["父子独立", { data: departments, multiple: true, "check-strictly": true }, [1, 21]],
  ]),
  upload: field("upload", [
    ["拖放多个文件", { drag: true, multiple: true, limit: 3 }, []],
    ["仅限图片", { accept: "image/*" }, []],
    ["禁用", { disabled: true }, []],
  ]),

  avatar: set("avatar", [
    ["圆形头像", { src: "/civic.svg", size: "large" }],
    ["方形头像", { src: "/civic.svg", shape: "square" }],
    ["文字头像", { size: 46 }, "林"],
  ]),
  badge: set("badge", [
    ["上限", { value: 128, max: 99 }, [button("消息")]],
    ["小红点", { "is-dot": true }, [button("动态")]],
    ["自定义颜色", { value: 5, color: "#078369" }, [button("完成")]],
  ]),
  calendar: field("calendar", [
    ["限定可选日期", bounds, date],
    ["只读月份", { disabled: true }, "2026-06-01"],
  ]),
  card: set(
    "card",
    ["always", "hover", "never"].map((shadow, i) => [
      ["常驻阴影", "悬停阴影", "无阴影"][i],
      { shadow, header: "团队周报", footer: "本周更新" },
      "已完成 6 项任务",
    ]),
  ),
  carousel: set("carousel", [
    ["自动切换", { height: "130px", interval: 2600 }, slides, 0],
    ["手动切换", { height: "150px", autoplay: false, loop: false }, slides, 1],
  ]),
  collapse: set("collapse", [
    ["同时展开", {}, folds, ["0", "1"]],
    ["手风琴", { accordion: true }, folds, "1"],
  ]),
  descriptions: set("descriptions", [
    ["单列", { column: 1, title: "个人资料" }, info],
    ["双列", { column: 2, title: "成员信息" }, info],
  ]),
  empty: set("empty", [
    ["空列表", { description: "还没有收藏" }],
    ["带操作", { description: "暂无项目" }, [button("新建")]],
  ]),
  image: set("image", [
    ["等比缩放", { src: "/landscape.svg", fit: "contain", alt: "风景" }],
    ["点击预览", { src: "/landscape.svg", fit: "cover", preview: true, alt: "预览风景" }],
    ["加载失败", { alt: "图片暂无预览" }, "暂无图片"],
  ]),
  "infinite-scroll": set("infinite-scroll", [
    ["提前加载", { height: "126px", distance: 45 }, [list]],
    ["暂停加载", { height: "126px", disabled: true }, [list]],
  ]),
  pagination: field("pagination", [
    ["精简", { total: 60, layout: "prev,pager,next" }, 2],
    ["显示总数与跳转", { total: 80, layout: "total,prev,next,jumper" }, 3],
    ["每页数量", { total: 100, layout: "sizes,prev,next" }, 1],
    ["禁用", { total: 30, disabled: true }, 1],
  ]),
  progress: set("progress", [
    ["成功", { percentage: 100, status: "success" }],
    ["警告条纹", { percentage: 68, status: "warning", striped: true }],
    ["异常", { percentage: 37, status: "exception" }],
    ["环形", { percentage: 76, type: "circle" }],
    ["仪表盘", { percentage: 90, type: "dashboard", color: "#078369" }],
  ]),
  result: set(
    "result",
    ["success", "warning", "error", "info"].map((icon, i) => [
      ["成功", "警告", "失败", "提示"][i],
      { icon, title: ["提交完成", "等待确认", "操作失败", "审核中"][i] },
    ]),
  ),
  skeleton: set("skeleton", [
    ["动态骨架", { animated: true, rows: 2 }],
    ["静态骨架", { rows: 3 }],
    ["已加载", { loading: false }, "已加载的内容"],
  ]),
  table: tables("table"),
  "table-v2": tables("table-v2"),
  tag: [
    sample("语义颜色", ...colors.map(([t, k]) => c("tag", { type: k }, t))),
    sample(
      "深色与描边",
      c("tag", { effect: "dark" }, "深色"),
      c("tag", { effect: "plain" }, "描边"),
    ),
    sample("圆角与关闭", c("tag", { round: true }, "圆角"), c("tag", { closable: true }, "关闭")),
  ],
  timeline: set("timeline", [
    [
      "时间戳",
      {},
      [
        c("timeline-item", { timestamp: "09:30" }, "提交申请"),
        c("timeline-item", { timestamp: "11:20" }, "审核通过"),
      ],
    ],
    [
      "自定义节点",
      {},
      [
        c("timeline-item", { color: "#078369" }, "已完成"),
        c("timeline-item", { color: "#d53a56" }, "待补充"),
      ],
    ],
  ]),
  tour: [
    trigger("tour", "单步引导", {
      steps: [{ title: "组件形态", description: "这里可以体验不同的配置。" }],
    }),
    trigger("tour", "多步引导", {
      steps: [
        { title: "查看示例", description: "先查看组件预览。" },
        { title: "查看参数", description: "在示例下方可以查阅 API。" },
      ],
    }),
  ],
  tree: tree("tree"),
  "tree-v2": tree("tree-v2"),
  statistic: set("statistic", [
    ["金额", { prefix: "¥ ", value: 1280.25, precision: 2, title: "本月收入" }],
    ["百分比", { value: 86.2, precision: 1, suffix: "%", title: "完成率" }],
    ["千分位", { value: 100028, title: "访问次数" }],
  ]),
  segmented: field("segmented", [
    ["小号", { size: "small", options: teams }, "设计"],
    ["大号", { size: "large", options: teams }, "研发"],
    ["禁用", { disabled: true, options: teams }, "测试"],
  ]),
  affix: set("affix", [
    ["顶部偏移", { offset: 80 }, [button("顶部操作")]],
    ["底部偏移", { position: "bottom", offset: 12 }, [button("底部操作", "success")]],
  ]),
  anchor: field("anchor", [
    ["纵向锚点", { options: anchorItems }, "#examples"],
    ["横向锚点", { options: anchorItems, direction: "horizontal" }, "#variants"],
  ]),
  backtop: [30, 90].map((distance, i) =>
    sample(
      "滚动 " + distance + " 像素后显示",
      c("div", { id: "scroll-demo-" + i, class: "scroll-demo" }, [list]),
      c("backtop", {
        target: "#scroll-demo-" + i,
        "visibility-height": distance,
        right: 20,
        bottom: 70 + i * 54,
      }),
    ),
  ),
  breadcrumb: set("breadcrumb", [
    ["斜线", { options: nav, separator: "/" }],
    ["箭头", { options: nav, separator: "→" }],
  ]),
  dropdown: field("dropdown", [
    ["点击触发", { options: nav, label: "点击展开" }, ""],
    ["悬停触发", { options: nav, trigger: "hover", label: "悬停展开" }, ""],
    ["禁用", { options: nav, disabled: true, label: "不可操作" }, ""],
  ]),
  menu: field("menu", [
    ["横向导航", { options: nav, mode: "horizontal" }, "team"],
    ["纵向导航", { options: nav }, "overview"],
  ]),
  "page-header": set("page-header", [
    ["自定义返回", { title: "工作台", content: "项目设置" }],
    [
      "右侧操作",
      { content: "编辑资料" },
      [c("button", { slot: "extra", type: "primary" }, "保存")],
    ],
  ]),
  steps: set("steps", [
    ["进行中", { options: tabs, active: 1 }],
    ["已完成", { options: tabs, active: 3 }],
    ["纵向", { options: tabs, active: 2, direction: "vertical" }],
  ]),
  tabs: set("tabs", [
    ["线条", {}, panes, "0"],
    ["卡片", { type: "card" }, panes, "1"],
    ["可关闭", { closable: true }, panes, "2"],
  ]),
  alert: set(
    "alert",
    ["success", "info", "warning", "error"].map((type, i) => [
      ["成功", "提示", "警告", "错误"][i],
      {
        type,
        title: ["保存成功", "有一条消息", "库存不足", "加载失败"][i],
        "show-icon": true,
        effect: i === 3 ? "dark" : "light",
      },
    ]),
  ),
  dialog: [
    trigger("dialog", "基础对话框", { title: "操作确认", message: "确认保存本次修改吗？" }),
    trigger("dialog", "输入对话框", {
      title: "修改名称",
      "show-input": true,
      placeholder: "项目名称",
    }),
    trigger("dialog", "仅确认", {
      title: "操作完成",
      message: "配置已保存",
      "show-cancel-button": false,
    }),
  ],
  drawer: ["rtl", "ltr", "ttb", "btt"].map((direction, i) =>
    trigger("drawer", ["右侧展开", "左侧展开", "顶部展开", "底部展开"][i], {
      direction,
      title: "筛选条件",
      message: "展示抽屉中的内容",
      size: "300px",
    }),
  ),
  loading: set("loading", [
    ["加载中", { loading: true, text: "同步中…" }, [area]],
    ["加载完成", { loading: false }, [area]],
  ]),
  message: notices("message"),
  "message-box": [
    trigger("message-box", "提示", {
      title: "操作完成",
      message: "草稿已保存",
      "show-cancel-button": false,
    }),
    trigger("message-box", "确认", { title: "确认操作", message: "确定继续吗？" }),
    trigger("message-box", "输入", {
      title: "命名",
      "show-input": true,
      placeholder: "请输入名称",
    }),
  ],
  notification: notices("notification"),
  popconfirm: set("popconfirm", [
    ["默认确认", { title: "确定移除此项吗？" }, [button("移除", "danger")]],
    [
      "自定义按钮",
      {
        title: "要保留草稿吗？",
        "confirm-button-text": "保留",
        "cancel-button-text": "放弃",
        placement: "bottom",
      },
      [button("保存草稿")],
    ],
  ]),
  popover: set("popover", [
    ["悬停触发", { title: "使用提示", content: "请先选择成员。" }, [button("悬停查看")]],
    [
      "点击触发",
      { trigger: "click", placement: "bottom", content: "再点一次即可关闭。" },
      [button("点击查看")],
    ],
  ]),
  tooltip: set(
    "tooltip",
    ["top", "bottom", "left", "right"].map((placement, i) => [
      ["上方", "下方", "左侧", "右侧"][i],
      { placement, content: "操作提示" },
      [button("悬停查看")],
    ]),
  ),
  divider: set("divider", [
    ["左对齐", { "content-position": "left" }, "简介"],
    ["虚线", { "border-style": "dashed" }, "更多"],
    ["右对齐", { "content-position": "right" }, "结束"],
  ]),
  watermark: set("watermark", [
    ["斜向文字", { content: "Civic UI", rotate: -22, gap: [12, 10] }, [area]],
    ["横向水印", { content: "内部资料", rotate: 0, color: blue, gap: [12, 10] }, [area]],
  ]),
};
completeExamples(variants, usage, topics, c);
