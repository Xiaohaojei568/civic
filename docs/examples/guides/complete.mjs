import { tableColumnSource, tableHeaderSource, tableDetailSource } from "./table-column.mjs";

export function completeExamples(variants, usage, c) {
  for (const slug in variants) usage[slug] = { ...usage[slug] };
  function add(slug, name, description, ...nodes) {
    variants[slug].push({ name, nodes });
    usage[slug][name] = description;
  }
  const preview = (slug, title, info, props = {}, model, content = "") =>
    add(slug, title, info, c(slug, props, content, model));
  preview(
    "input",
    "格式化金额",
    "用 `formatter` 把金额按千位分组，再用 `parser` 去掉逗号。下方显示未格式化的原始值。",
    {
      formatter: (value) => value.replace(/\B(?=(\d{3})+(?!\d))/g, ","),
      parser: (value) => value.replace(/[^\d]/g, ""),
      inputmode: "numeric",
    },
    "12600",
  );
  preview(
    "input",
    "自动调整高度",
    "给 `autosize` 传入最少和最多行数。输入换行时文本域会自动增高，到达五行后改为内部滚动。",
    { type: "textarea", autosize: { minRows: 2, maxRows: 5 }, placeholder: "按回车输入多行内容" },
    "",
  );
  preview(
    "input",
    "按可见字符计数",
    "通过 `count-graphemes` 使用 Intl.Segmenter 统计用户看到的字符。试着输入表情，观察字数上限。",
    {
      maxlength: 10,
      "show-word-limit": true,
      "count-graphemes": (value) => Array.from(new Intl.Segmenter().segment(value)).length,
    },
    "你好👋",
  );
  preview(
    "switch",
    "切换前检查",
    "`before-change` 返回异步结果。等待期间显示加载状态，只有允许变更时才会写入新值。",
    {
      "before-change": () => new Promise((resolve) => setTimeout(() => resolve(true), 700)),
      "active-text": "允许通知",
    },
    false,
  );
  preview(
    "switch",
    "滑块内图标",
    "用 `active-action-icon` 和 `inactive-action-icon` 替换圆点内容。开启 `inline-prompt` 后文字显示在轨道内。",
    {
      "active-action-icon": "check",
      "inactive-action-icon": "close",
      "inline-prompt": true,
      width: 60,
      "active-text": "开",
      "inactive-text": "关",
    },
    true,
  );
  const button = (label, props = {}) => c("button", props, label);
  const icon = (name, props = {}) => c("icon", { name, ...props });
  const text = (label, props = {}) => c("text", props, label);
  const sizes = (tag, props = {}, body = "") =>
    ["large", "default", "small"].map((size) => c(tag, { ...props, size }, body));
  const tags = ["产品", "设计", "研发"].map((t) => c("tag", {}, t));
  const box = (label, props = {}) => c("border", props, label);
  const panels = (spans) =>
    spans.map(([span, offset = 0]) => c("col", { span, offset }, [box(String(span))]));
  const nav = ["项目", "团队", "动态"];
  const cover = "/landscape.svg";
  const photo = (props = {}) => c("image", { src: cover, alt: "山景", ...props });
  const teams = ["运营", "设计", "开发", "测试"];
  const example = (slug, index = 0) => variants[slug][index].nodes[0];
  const scope = (slug, title, info, props = {}, children = "") =>
    add(slug, title, info, { ...c(slug, props, children, false), trigger: title });
  for (const slug of ["select", "select-v2"]) {
    preview(
      slug,
      "创建选项",
      "打开面板后输入列表中没有的技能，按 Enter 添加。`multiple-limit` 将选择数量限制为三项。",
      {
        options: ["绘图", "摄影", "写作"],
        filterable: true,
        multiple: true,
        "allow-create": true,
        "multiple-limit": 3,
        "reserve-keyword": false,
      },
      ["摄影"],
    );
    preview(
      slug,
      "远程搜索",
      "在搜索框中输入地区名。`remote-method` 用本地延时模拟请求，停顿 200 毫秒后才查询，旧查询的返回值会被丢弃。",
      {
        filterable: true,
        remote: true,
        debounce: 200,
        options: ["北京", "上海", "深圳"],
        "remote-method": async (query) => {
          await new Promise((resolve) => setTimeout(resolve, 350));
          return ["北京", "上海", "深圳", "成都", "南京", "杭州"].filter((name) =>
            name.includes(query),
          );
        },
      },
      "",
    );
    preview(
      slug,
      "加载文字",
      "打开下拉面板，查看加载期间列表显示的 `loading-text`。",
      { loading: true, "loading-text": "正在同步团队成员…", placeholder: "点击查看加载状态" },
      "",
    );
    preview(
      slug,
      "清空时恢复默认值",
      "选中具体项目后，点击清除图标，用 `value-on-clear` 把单选恢复为全部项目。",
      {
        options: [
          { label: "全部项目", value: "all" },
          { label: "移动端", value: "app" },
        ],
        clearable: true,
        "value-on-clear": "all",
      },
      "app",
    );
  }
  preview(
    "autocomplete",
    "异步建议",
    "输入城市中的一个字，`fetch-suggestions` 会在延时后通过回调提供匹配项。点击候选项写回输入框。",
    {
      "fetch-suggestions": (query, done) => {
        setTimeout(
          () => done(["上海", "南京", "北京", "深圳"].filter((name) => name.includes(query))),
          350,
        );
      },
      debounce: 150,
      placeholder: "搜索城市",
    },
    "",
  );
  // 基础与布局
  preview(
    "button",
    "自定义标签",
    "将 `tag` 改为 a 并设置 `href`，用链接的原生键盘行为跳到参数表。",
    { tag: "a", href: "#api", type: "primary" },
    undefined,
    "查看按钮参数",
  );
  add(
    "border",
    "阴影层级",
    "给边框宿主设置不同的 `box-shadow`。浅阴影用于卡片，较深的阴影适合浮层。",
    ...["0 2px 6px #15244812", "0 8px 20px #15244826", "0 14px 30px #15244838"].map((shadow, i) =>
      box(["卡片", "菜单", "弹窗"][i], { style: { boxShadow: shadow, borderRadius: "6px" } }),
    ),
  );
  add(
    "color",
    "中性色阶",
    "标题、正文、次要信息依次减弱对比度。点击色块可触发 `select` 事件。",
    ...["#172033", "#384963", "#65748b"].map((color) => c("color", { color }, color)),
  );
  preview(
    "container",
    "后台工作台",
    "将横向容器放在页头下方。固定侧栏宽度，主区域由剩余空间撑开。",
    { direction: "vertical" },
    undefined,
    [
      c("header", { height: "48px" }, "工作台"),
      c("container", { direction: "horizontal" }, [
        c("aside", { width: "84px" }, "导航"),
        c("main", {}, [c("card", { header: "本周任务" }, "还有 3 项待处理")]),
      ]),
    ],
  );
  add(
    "icon",
    "常用操作图标",
    "按钮里的 `icon` 和独立图标共用名称。搜索、新建、下载分别使用下方三种图形。",
    ...["search", "plus", "download"].map((name, i) =>
      icon(name, { size: 24, label: ["搜索", "新建", "下载"][i] }),
    ),
  );
  add(
    "icon",
    "图标搭配文字",
    "在状态说明前使用独立图标，通过 `size` 调整图标与文字的视觉比例。",
    c("space", { size: 6 }, [icon("check", { color: "#078369", size: 18 }), text("文件已保存")]),
  );
  add(
    "layout",
    "列偏移",
    "左侧留出 4 格空白，再放入两列各占 8 格的内容。`offset` 也以 24 格为基准。",
    c("row", { gutter: 10 }, panels([[8, 4], [8]])),
  );
  add(
    "layout",
    "响应式布局",
    "改变窗口宽度。窄屏每行只有一列，达到 768 像素后排两列，达到 992 像素后排三列。",
    c(
      "row",
      { gutter: 10 },
      nav.map((label) => c("col", { span: 24, sm: 12, md: 8 }, [box(label)])),
    ),
  );
  add(
    "link",
    "链接颜色",
    "给同一目标设置不同的语义色，链接继承容器的字号，并在悬停时显示下划线。",
    ...["primary", "success", "warning", "danger"].map((type, i) =>
      c("link", { href: "#api", type }, ["查看详情", "已通过", "待处理", "已取消"][i]),
    ),
  );
  const longTitle = "城市更新专项计划 · 公共空间导视系统与开放街区的视觉规范";
  add(
    "text",
    "单行和多行省略",
    "限制可用宽度。`truncated` 省略单行末尾的文字，`line-clamp` 控制可见行数。",
    text(longTitle, { truncated: true, style: { width: "180px" } }),
    text(longTitle, { "line-clamp": 2, style: { width: "160px" } }),
  );
  add(
    "text",
    "混合排版",
    "把说明、状态和链接放进同一个行内布局，保留每段文字各自的强调方式。",
    c("space", { wrap: true }, [
      text("部署状态"),
      c("tag", { type: "success" }, "已上线"),
      c("link", { href: "#api" }, "查看详情"),
    ]),
  );
  preview(
    "scrollbar",
    "横向滚动",
    "让内容宽于滚动容器，使用触控板或拖动底部滚动条查看右侧的月份。",
    { style: { maxWidth: "420px" } },
    undefined,
    [
      c(
        "space",
        { style: { width: "max-content" } },
        Array.from({ length: 12 }, (_, i) => box(i + 1 + " 月")),
      ),
    ],
  );
  preview(
    "space",
    "自动换行",
    "把可用宽度限制在 220 像素。`wrap` 会将放不下的按钮移到下一行并保留间隔。",
    { wrap: true, style: { width: "220px" } },
    undefined,
    teams.map((t) => button(t)),
  );
  for (const [name, sep, info] of [
    [
      "分隔线",
      c("divider", { direction: "vertical" }),
      "用竖向分隔线区分相邻的操作，让分隔线和文字垂直居中。",
    ],
    [
      "字符分隔符",
      text("/"),
      "将斜线作为独立子项，左右两侧的距离统一交给 `size` 控制。",
    ],
    [
      "图标分隔符",
      icon("arrow-right"),
      "在两个步骤之间插入图标，仍能用同一份间距设置控制两边留白。",
    ],
  ])
    preview("space", name, info, { size: 12 }, undefined, [
      text("选择成员"),
      sep,
      text("确认信息"),
    ]);
  preview(
    "space",
    "对齐方式",
    "当子项高度不一致时，将 `alignment` 设为 flex-start 使顶部对齐。",
    { alignment: "flex-start" },
    undefined,
    sizes("button", {}, "操作"),
  );
  preview(
    "space",
    "填满容器",
    "垂直排列时把交叉轴设为 stretch，让两条提示占满可用宽度。",
    { direction: "vertical", alignment: "stretch", style: { width: "100%" } },
    undefined,
    [box("基本信息"), box("附加信息")],
  );
  preview(
    "splitter",
    "面板初始大小",
    "左侧使用百分比宽度并设置最小值，拖动分隔条可以验证两侧的下限。",
    { height: "132px" },
    undefined,
    [
      c("splitter-panel", { size: "32%", min: 80 }, "文件"),
      c("splitter-panel", { min: 120 }, "预览"),
    ],
  );
  preview(
    "splitter",
    "锁定分隔条",
    "给分隔器加上 `disabled` 后保留初始比例，鼠标和键盘都不能再调整大小。",
    { disabled: true, height: "90px" },
    undefined,
    [c("splitter-panel", { size: "42%" }, "锁定"), c("splitter-panel", {}, "内容")],
  );
  add(
    "typography",
    "字体族",
    "正文使用系统字体，编号切换到等宽字体，方便比较每一位数字的位置。",
    c("typography", { style: { fontFamily: "system-ui, sans-serif" } }, "项目编号"),
    c("typography", { style: { fontFamily: "monospace" } }, "CSDN-2026-048"),
  );
  preview(
    "config-provider",
    "局部主题与链接",
    "在一个局部容器内修改主色，观察主色链接和按钮如何共同使用这组颜色。",
    { color: "#a13e80" },
    undefined,
    [
      c("space", { wrap: true }, [
        c("link", { href: "#api", type: "primary" }, "参数说明"),
        button("保存", { type: "primary" }),
      ]),
    ],
  );

  preview(
    "config-provider",
    "中英文与局部覆盖",
    "外层设置 `locale=\"en\"`，日期和分页自动显示英文。内层改用 `zh-CN`，对比两个选择器的默认提示。语言切换不会改动你已选择的日期。",
    { locale: "en" },
    undefined,
    [
      c("space", { wrap: true }, [
        c("date-picker", {}, "", ""),
        c("config-provider", { locale: "zh-CN" }, [c("date-picker", {}, "", "")]),
      ]),
      c("pagination", { layout: "total, prev, pager, next", total: 38 }, "", 1),
    ],
  );
  preview(
    "upload",
    "回显已有附件",
    "编辑表单时把已有附件的 `name`、`url` 传给 `file-list`。已有记录默认上传成功，新选文件处于待上传状态。这里关闭自动上传，可安全试用移除操作。",
    { "file-list": [{ name: "示例图.svg", url: "/csdn.svg" }], "auto-upload": false, multiple: true },
    undefined,
    "选择附件",
  );

  // 表单与选择
  const tip = (label, slot) => text(label, { slot, size: "small", type: "info" });
  preview(
    "autocomplete",
    "候选列表的头部和底部",
    "聚焦后输入“设计”。列表会实时筛选，头尾说明不会混入可选数据。",
    { options: ["设计规范", "设计评审", "代码审查"] },
    "",
    [tip("最近搜索", "header"), tip("按方向键选择，回车确认", "footer")],
  );
  preview(
    "autocomplete",
    "对象作为候选项",
    "用 `label` 显示姓名，`value` 保存成员编号。选择后输入框显示姓名，select 事件能拿到完整选项。",
    {
      options: [
        { label: "梁欣", value: 101 },
        { label: "周扬", value: 102 },
      ],
    },
    "",
  );
  const data = example("cascader").props.options;
  preview(
    "cascader",
    "只显示最后一级",
    "选中前端团队后，输入框只显示末级名称。下方绑定值仍然包含部门和团队的完整路径。",
    { options: data, "show-last-level": true },
    [1, 12],
  );
  preview(
    "cascader",
    "自定义清除图标",
    "使用 `clear-icon` 指定图标，点击图标可以清除当前路径并重新选择。",
    { options: data, clearable: true, "clear-icon": "back" },
    [2, 22],
  );
  preview(
    "cascader",
    "给级联面板加说明",
    "把选择规则放进 `header` 插槽，展开各级菜单时这条说明始终可见。",
    { options: data },
    [],
    [tip("请先选择部门，再选择团队", "header")],
  );
  for (const slug of ["checkbox", "radio"]) {
    const many = slug === "checkbox",
      group = slug + "-group",
      value = many ? ["设计", "开发"] : "设计";
    add(
      slug,
      "按钮样式",
      many
        ? "设置 `button` 后，每个按钮都可以单独切换，选中的项目组成一个数组。"
        : "设置 `button` 把互斥选项排成一组按钮，选中新的部门时原有选项自动取消。",
      c(group, { options: teams, button: true }, "", value),
    );
    add(
      slug,
      "带边框的选项",
      "设置 `border` 让选项边界更明显。直接点击文字或边框内的留白也可以切换。",
      c(group, { options: teams, border: true }, "", value),
    );
    add(
      slug,
      "用子组件声明选项",
      "把每一项写成独立标签，`value` 保存内部编号，文本负责显示。最后一项单独禁用。",
      c(
        group,
        {},
        teams.map((t, i) =>
          c(slug, { value: "team-" + i, ...(i === 3 ? { disabled: true } : {}) }, t),
        ),
        many ? ["team-0"] : "team-0",
      ),
    );
  }
  for (const slug of ["color-picker-panel", "color-picker"]) {
    preview(
      slug,
      "调整透明度",
      "拖动 A 通道调节透明度。绑定值采用八位十六进制格式，最后两位表示透明度。",
      { "show-alpha": true, "color-format": "hex8" },
      "#5754d999",
    );
  }
  preview(
    "color-picker-panel",
    "面板边框",
    "独立使用色板时加上 `border`，给滑块和预设色块保留一致的内边距。",
    { border: true },
    "#09836c",
  );
  add(
    "color-picker",
    "触发器尺寸",
    "将 `size` 设为 large、default 或 small，对比三种颜色选择按钮的高度。",
    ...sizes("color-picker", { value: "#09836c" }),
  );
  preview(
    "date-picker-panel",
    "带边框的日期面板",
    "当日历直接嵌入页面时加上 `border`，通过边界区分日期和相邻的表单项。",
    { border: true },
    "2026-06-09",
  );
  for (const slug of ["date-picker", "datetime-picker", "time-picker"]) {
    preview(
      slug,
      "更换前缀图标",
      "把 `prefix-icon` 指定为图标库名称，单击左侧的图标同样可打开选择面板。",
      { "prefix-icon": "edit", clearable: true },
      slug === "date-picker" ? "2026-06-11" : slug === "time-picker" ? "11:30" : "2026-06-11T11:30",
    );
  }
  preview(
    "date-picker",
    "指定初始日期",
    "用一个 YYYY-MM-DD 字符串设置初始值。打开面板时会定位到这一月，清空后可以重新选择。",
    { clearable: true },
    "2027-01-01",
  );
  preview(
    "datetime-picker",
    "预填工作日的起止时间",
    "将当天的上班与下班时间作为区间初值。编辑任意一端并确认后，查看下方数组如何变化。",
    { "is-range": true, clearable: true },
    ["2026-06-02T09:00", "2026-06-02T18:00"],
  );
  preview(
    "input",
    "指定清空图标",
    "同时设置 `clearable` 与 `clear-icon`。输入新内容后，点右侧图标可再次清空。",
    { clearable: true, "clear-icon": "back" },
    "最近浏览",
  );
  preview(
    "input",
    "前后图标",
    "用 `prefix` 插槽在输入框左侧显示搜索图标，清空操作仍由右侧的按钮完成。",
    { placeholder: "搜索文件", clearable: true },
    "",
    [icon("search", { slot: "prefix", size: 16 })],
  );
  preview(
    "input",
    "组合输入框",
    "把协议和域名后缀放入前后插槽。只有中间可编辑的部分会写入绑定变量。",
    {},
    "docs",
    [tip("https://", "prepend"), tip(".example.org", "append")],
  );
  add(
    "input",
    "不同尺寸",
    "将相同的输入框分别设置为大号、默认和小号，比较表单里控件的高度。",
    ...sizes("input", { placeholder: "输入关键字" }),
  );
  preview(
    "input",
    "限制输入长度",
    "标题最多 12 个字符，右侧计数会随输入更新。粘贴超长文本时浏览器会限制长度。",
    { maxlength: 12, "show-word-limit": true },
    "六月计划",
  );
  preview(
    "input-number",
    "严格步进",
    "手动输入 13 并移开焦点，数值会对齐到最接近的 5 的倍数，再应用上下限。",
    { step: 5, "step-strictly": true, min: 0, max: 100 },
    10,
  );
  add(
    "input-number",
    "尺寸对比",
    "比较工具栏、普通表单和密集表格中适用的数字输入框高度。",
    ...sizes("input-number", { value: 3 }),
  );
  preview(
    "input-number",
    "控制按钮放在右侧",
    "将 `controls-position` 设为 right，把两个操作按钮放在右边，左侧为数字留出空间。",
    { "controls-position": "right" },
    6,
  );
  preview(
    "input-number",
    "自定义加减图标",
    "向前和返回图标分别表示下一页和上一页，首尾通过最小值与最大值限制。",
    { "increase-icon": "forward", "decrease-icon": "back", min: 1, max: 8 },
    2,
  );
  preview(
    "input-number",
    "数值单位",
    "在后缀插槽里显示重量单位。绑定值仍为数字，可以直接参与求和计算。",
    { min: 0, precision: 1, step: 0.5 },
    2.5,
    [tip("kg", "suffix")],
  );
  preview(
    "input-tag",
    "空格创建标签",
    "把 `trigger` 设为空格，输入关键词后按空格确认，继续输入下一个关键词。",
    { trigger: " ", placeholder: "空格确认" },
    ["景观"],
  );
  preview(
    "input-tag",
    "清空全部标签",
    "点单个标签末尾的按钮可以逐个删除，点最右侧的清空按钮会将数组置空。",
    { clearable: true },
    ["周报", "月报"],
  );
  preview(
    "input-tag",
    "更换清空图标",
    "提供 `clear-icon` 后，全量清空和单项移除可以使用不同的图标。",
    { clearable: true, "clear-icon": "back" },
    ["待处理", "已归档"],
  );
  preview(
    "input-tag",
    "逗号分隔",
    "按英文逗号或回车完成一项。分隔符只负责提交，不会写入标签文本。",
    { separator: ",", placeholder: "输入后按逗号" },
    [],
  );
  add(
    "input-tag",
    "输入框大小",
    "使用 `size` 调整标签输入区的高度，标签过多时组件仍会换行。",
    ...sizes("input-tag", { placeholder: "输入标签" }),
  );
  preview(
    "input-tag",
    "前缀和后缀",
    "在左侧给出分类，在右侧显示数量限制。插槽内的提示不会作为标签保存。",
    { max: 4 },
    ["产品"],
    [tip("分组", "prefix"), tip("最多四项", "suffix")],
  );
  preview(
    "input-otp",
    "验证码分隔符",
    "在相邻输入框间加入分隔符，粘贴时只保留数字，分隔符不计入验证码长度。",
    { separator: "–" },
    "135",
  );
  add(
    "input-otp",
    "验证码尺寸",
    "同为四位验证码时，用 `size` 比较三个尺寸的单格宽度和高度。",
    ...sizes("input-otp", { length: 4 }),
  );
  preview(
    "input-otp",
    "只读模式",
    "只读时仍然可以聚焦和选择数字，但输入、删除和粘贴都不会修改它。",
    { readonly: true, length: 4 },
    "0286",
  );
  preview(
    "mention",
    "按昵称提及",
    "输入 @ 后跟昵称的一部分，可以筛选成员对象。选中后将昵称插入到原文末尾。",
    {
      options: [
        { label: "小夏", value: 106 },
        { label: "小齐", value: 202 },
      ],
    },
    "请确认 ",
  );
  add(
    "mention",
    "表单内提及",
    "把提及输入框放到表单项中。输入 @ 选择负责人后可以使用重置按钮清除内容。",
    c("form", {}, [
      c("form-item", { label: "负责人", prop: "note" }, [c("mention", { options: teams })]),
      button("重置", { "native-type": "reset" }),
    ]),
  );
  preview(
    "rate",
    "允许清空",
    "再次单击当前选中的星星会将分数清零，适合允许用户撤回评价的场景。",
    { clearable: true, "show-score": true },
    3,
  );
  add(
    "rate",
    "星标尺寸",
    "在相同分数下比较三种尺寸。窄列表可以用小星标，评价弹窗适合大尺寸。",
    ...sizes("rate", { value: 4 }),
  );
  for (const slug of ["select", "select-v2"]) {
    add(
      slug,
      "选择器尺寸",
      "用相同选项比较三种尺寸。即使尺寸不同，选中项保存的值也保持一致。",
      ...sizes(slug, { options: teams, value: "开发" }),
    );
    preview(
      slug,
      "下拉菜单头部",
      "展开查看 `header` 插槽中的选择说明。标题独立于候选项，键盘导航会跳过它。",
      { options: teams },
      "",
      [tip("选择负责人所属团队", "header")],
    );
    preview(
      slug,
      "下拉菜单底部",
      "在 `footer` 插槽中解释选项来源，筛选无结果时仍能看到这段说明。",
      { options: teams, filterable: true },
      "",
      [tip("列表来自项目成员目录", "footer")],
    );
    preview(
      slug,
      "折叠已选项",
      "已选多项时只显示首项和剩余数量。展开可继续勾选，绑定数组始终包含完整结果。",
      { options: teams, multiple: true, "collapse-tags": true },
      teams.slice(0, 3),
    );
    preview(
      slug,
      "筛选并多选",
      "搜索缩小候选范围，已勾选的数据仍保留在数组中。清空关键字即可查看全部选项。",
      { options: teams, multiple: true, filterable: true, clearable: true },
      ["测试"],
    );
  }
  preview(
    "select-v2",
    "自定义宽度",
    "用 CSS 指定选择器宽度。容器不足 320 像素时自动收窄，避免挤出页面。",
    { style: { width: "320px", maxWidth: "100%" }, options: teams },
    "运营",
  );
  preview(
    "slider",
    "限制滑动区间",
    "通过 `min` 和 `max` 将温度限定在 16 至 30 度，开启输入框可直接键入目标温度。",
    { min: 16, max: 30, "show-input": true },
    23,
  );
  add(
    "slider",
    "滑轨粗细",
    "给滑块指定不同尺寸，在相同取值下对比轨道的粗细和可操作区域。",
    ...sizes("slider", { value: 35 }),
  );
  add(
    "switch",
    "切换开关尺寸",
    "三种开关的行为一致，`size` 只改变轨道和滑块的显示尺寸。",
    ...sizes("switch", { label: "通知" }),
  );
  preview(
    "switch",
    "用图标标注状态",
    "使用两侧的图标表示收起和展示，保留 `label` 供读屏软件辨认开关用途。",
    { "inactive-icon": "eye-off", "active-icon": "eye", label: "显示详情" },
    true,
  );
  add(
    "time-select",
    "固定时间范围",
    "先选择开始时间，再展开结束时间列表。开始时间之前的选项将禁用，两个控件分别保存起止值。",
    c("time-select", { placeholder: "开始时间" }, "", "10:00"),
    c("time-select", { placeholder: "结束时间", ":min-time": "value" }, "", "16:00"),
  );
  preview(
    "transfer",
    "过滤两侧的列表",
    "输入名称筛选候选项，全选只会勾选当前可见项。点击箭头将勾选的成员移动到另一侧。",
    { options: teams, filterable: true },
    ["开发"],
  );
  preview(
    "transfer",
    "空列表说明",
    "通过 `empty-text` 修改空列表提示，移动全部数据后观察另一侧的提示。",
    { options: teams, "empty-text": "还没有分配成员" },
    [],
  );
  preview(
    "tree-select",
    "跳过禁用的子节点",
    "展开产品研发，后端选项已锁定。切换父节点时只会批量更新允许操作的子节点。",
    { data, "show-checkbox": true },
    [12],
  );
  preview(
    "upload",
    "文件限制和提示",
    "使用默认插槽修改按钮文案，用 `tip` 说明格式及数量。示例只在本地选取文件，不发送请求。",
    { accept: ".pdf", limit: 1, "auto-upload": false },
    [],
    [text("选择申请材料"), tip("仅允许一个 PDF 文件", "tip")],
  );

  // 数据展示
  preview(
    "avatar",
    "加载失败时回退",
    "头像地址指向不可解析的图片。此时显示默认插槽内的文字，帮助用户识别成员。",
    { src: "data:image/png;base64,AA==", size: 48 },
    undefined,
    "叶",
  );
  add(
    "avatar",
    "裁切和完整显示",
    "把宽幅图片放进相同的方形头像，比较 cover 的裁切和 contain 的留白。",
    ...["cover", "contain"].map((fit) =>
      c("avatar", { fit, shape: "square", src: cover, size: 64 }),
    ),
  );
  add(
    "avatar",
    "成员头像组",
    "将多个头像放在同一行展示参与成员，用最后一项显示其余人数。",
    c(
      "space",
      { size: 4 },
      ["陈", "秦", "周", "+6"].map((n) => c("avatar", { size: 34 }, n)),
    ),
  );
  preview(
    "badge",
    "文本标记",
    "把 `value` 设为字符串，用短词代替数字。只有数字超出上限时才会出现加号。",
    { value: "新", type: "success" },
    undefined,
    [button("更新日志")],
  );
  preview(
    "calendar",
    "给指定日期添加内容",
    "通过以日期命名的插槽，在 6 月 12 日添加标记。切换月份后标记只会出现在对应的日期。",
    {},
    "2026-06-12",
    [text("评审", { slot: "2026-06-12", size: "small", type: "primary" })],
  );
  preview(
    "card",
    "图片卡片",
    "把封面放进默认插槽，标题和更新时间分别交给头部和尾部显示。",
    { header: "山居笔记", footer: "更新于周三", shadow: "hover", style: { maxWidth: "300px" } },
    undefined,
    [photo({ style: { width: "100%", height: "144px" } })],
  );
  preview(
    "card",
    "只有正文的卡片",
    "省去标题和页脚，卡片只包裹正文内容，适合简短的摘要信息。",
    { shadow: "never" },
    undefined,
    "下一次迭代计划于周二开始。",
  );
  const slides = example("carousel").children;
  preview(
    "carousel",
    "隐藏指示器",
    "去掉底部的指示器，关闭自动播放。用两侧箭头逐张浏览，最后一张会回到第一张。",
    { height: "140px", "show-indicators": false, autoplay: false },
    0,
    slides,
  );
  preview(
    "carousel",
    "隐藏切换箭头",
    "使用底部的圆点跳转到任意一张。去掉左右按钮可以给窄图留出空间。",
    { height: "140px", "show-arrow": false, autoplay: false },
    0,
    slides,
  );
  preview(
    "carousel",
    "内容决定高度",
    "将高度交给内容决定。切换图文两页时，对比不同内容高度下轮播区域的变化。",
    { height: "auto", autoplay: false },
    0,
    [
      c("carousel-item", {}, [box("项目摘要", { style: { padding: "30px" } })]),
      c("carousel-item", {}, [photo({ style: { height: "190px", width: "100%" } })]),
    ],
  );
  const items = example("collapse").children;
  preview(
    "collapse",
    "自定义展开图标",
    "分别为已收起和已展开的面板设置图标。单击标题后观察箭头方向的变化。",
    { "expand-icon": "arrow-right", "collapse-icon": "arrow-down" },
    ["0"],
    items,
  );
  preview(
    "collapse",
    "图标放在左侧",
    "把操作图标移到标题前面，在宽面板中能更快找到当前标题的展开状态。",
    { "icon-position": "left" },
    ["1"],
    items,
  );
  preview(
    "collapse",
    "阻止展开指定项",
    "在第二个面板上设置 `disabled`，仅允许用户切换第一个面板的内容。",
    {},
    ["0"],
    [
      items[0],
      c("collapse-item", { title: "未开放的内容", name: "1", disabled: true }, "暂不可用"),
    ],
  );
  const fields = example("descriptions").children;
  preview(
    "descriptions",
    "垂直排列标签",
    "将 `direction` 设为 vertical，内容在标签下方显示，长字段可以使用整列宽度。",
    { column: 2, direction: "vertical" },
    undefined,
    fields,
  );
  add(
    "descriptions",
    "描述列表字号",
    "两组数据保持相同的列数，通过 `size` 对比紧凑和宽松排版。",
    ...["small", "large"].map((size) => c("descriptions", { size, column: 2 }, fields)),
  );
  preview(
    "descriptions",
    "内容中的状态标签",
    "描述项的默认插槽可直接容纳其他组件，把状态值改成有语义色的标签。",
    { column: 1 },
    undefined,
    [
      fields[0],
      c("descriptions-item", { label: "账户状态" }, [c("tag", { type: "success" }, "正常")]),
    ],
  );
  preview(
    "empty",
    "自定义空状态图片",
    "把图片放进 `icon` 插槽，在没有列表数据时使用项目自己的插图。",
    { description: "暂无旅行记录" },
    undefined,
    [photo({ slot: "icon", style: { width: "150px", height: "86px" } })],
  );
  preview(
    "empty",
    "插图大小",
    "通过设置插图组件的 `size` 调整图形尺寸，小空间中可以只保留图标和一行说明。",
    { description: "没有匹配的条目" },
    undefined,
    [icon("search", { size: 38, slot: "icon" })],
  );
  preview(
    "image",
    "延迟加载",
    "给首屏下方的图片设置 `lazy`，由浏览器根据图片与可见区域的距离决定何时加载。",
    { src: cover, lazy: true, fit: "cover", alt: "山谷" },
  );
  add(
    "image",
    "图片适应方式",
    "两张图使用相同尺寸的画框。contain 保留完整图片，cover 会裁掉边缘以铺满画框。",
    ...["contain", "cover"].map((fit) =>
      photo({ fit, style: { width: "144px", height: "144px" } }),
    ),
  );
  add(
    "infinite-scroll",
    "暂停和继续监听",
    "切换开关后再把列表滚到底部。暂停时组件不再发出 `load` 事件，已有内容仍可浏览。",
    c("switch", { "active-text": "暂停加载" }, "", false),
    c(
      "infinite-scroll",
      { ":disabled": "enabled", height: "106px", delay: 600 },
      example("infinite-scroll").children,
    ),
  );
  preview(
    "pagination",
    "限制页码数量",
    "总计 50 页。将 `pager-count` 设为 5，点击中间页码查看可见页码如何跟随移动。",
    { total: 500, "pager-count": 5 },
    22,
  );
  preview(
    "pagination",
    "小型分页器",
    "把 `size` 设为 small 并隐藏页码列表，窄栏中只保留总数和前后翻页控件。",
    { size: "small", total: 80, layout: "total,prev,next" },
    2,
  );
  add(
    "pagination",
    "只有一页时隐藏",
    "更改记录数。默认每页 10 条，总数小于或等于 10 时分页器自动隐藏。",
    c("input-number", { min: 1, max: 30 }, "", 11),
    c("pagination", { ":total": "count", "hide-on-single-page": true }),
  );
  add(
    "progress",
    "动态进度和自定义颜色",
    "拖动滑块改变进度。`percentage` 接收 0 至 100 的数字，进度条跟随同一变量更新。",
    c("slider", {}, "", 55),
    c("progress", { ":percentage": "amount", color: "#078369", "stroke-width": 12 }),
  );
  preview(
    "progress",
    "流动条纹",
    "同时开启 `striped` 和 `striped-flow` 表示任务正在运行。开启系统减少动画后条纹会保持静止。",
    { percentage: 72, striped: true, "striped-flow": true, "stroke-width": 16 },
  );
  preview(
    "result",
    "替换图标和操作区",
    "使用 `icon` 插槽替换结果图形，在 `extra` 插槽中提供跳回说明的入口。",
    { title: "材料已归档", description: "可前往帮助页面查看归档规则" },
    undefined,
    [
      icon("check", { slot: "icon", size: 48 }),
      c("link", { slot: "extra", href: "#api" }, "查看说明"),
    ],
  );
  preview(
    "skeleton",
    "自定义占位布局",
    "把两组行数不同的骨架放到 `template` 插槽中，分别预留标题与摘要的空间。",
    { loading: true },
    undefined,
    [
      c("space", { direction: "vertical", slot: "template", style: { width: "100%" } }, [
        c("skeleton", { rows: 1 }),
        c("skeleton", { rows: 2 }),
      ]),
    ],
  );
  add(
    "skeleton",
    "切换加载状态",
    "切换开关改变 `loading`，加载完成时骨架会让位给默认插槽里的真实内容。",
    c("switch", { "active-text": "加载中" }, "", true),
    c("skeleton", { ":loading": "enabled", animated: true, rows: 2 }, [box("本周新增 24 个项目")]),
  );
  add(
    "skeleton",
    "重复列表占位",
    "给列表的前三行各放一组占位内容，使用相同的行数和间距模拟即将加载的列表。",
    ...Array.from({ length: 3 }, () => c("skeleton", { rows: 1 })),
  );
  const rows = teams
    .concat(["财务", "人事", "法务", "市场"])
    .map((team, i) => ({ team, count: [26, 17, 35, 24, 12, 16, 7, 21][i] }));
  const columns = [
    { prop: "team", label: "部门" },
    { prop: "count", label: "人数", sortable: true },
  ];
  preview(
    "table",
    "固定表头与最大高度",
    "设置 `height` 限制内容区。向下滚动时表头保持在顶部，行数较少时表格按内容收缩。",
    { height: 175, data: rows, columns },
  );
  preview(
    "table",
    "单行高亮",
    "打开 `highlight-current-row` 后，点击任意行，将高亮移到当前部门。",
    { data: rows.slice(0, 3), columns, "highlight-current-row": true },
  );
  preview(
    "table",
    "超长文本提示",
    "把鼠标移到省略的内容上查看全文。完整显示的单元格不会弹出提示。可用 `tooltip-options` 调整提示位置和延迟。",
    {
      "show-overflow-tooltip": true,
      columns: [{ label: "项目", prop: "name" }],
      data: [{ name: longTitle }],
      style: { maxWidth: "225px" },
    },
  );
  preview(
    "table",
    "序号列",
    "在列配置最前面插入 `type` 为 index 的列。按人数重新排序后，序号保持连续。",
    { data: rows.slice(0, 4), columns: [{ type: "index", label: "序号", width: 66 }, ...columns] },
  );
  for (const slug of ["table", "table-v2"]) {
    add(
      slug,
      "按关键字筛选",
      "在输入框中键入部门名或人数。表格直接绑定搜索词，清空输入框即可恢复完整数据。",
      c("input", { clearable: true, placeholder: "部门或人数" }, "", ""),
      c(slug, { data: rows, columns, height: 212, ":filter-text": "text" }),
    );
    preview(
      slug,
      "格式化单元格",
      "在列的 `formatter` 中给人数添加单位。点击表头仍然按原始数值排序。",
      {
        data: rows.slice(0, 4),
        columns: [columns[0], { ...columns[1], formatter: (row, column, value) => value + " 人" }],
      },
    );
    preview(
      slug,
      "勾选和排序",
      "先勾选一行，再点击人数表头切换排序。选择状态会跟随原始数据行，表头复选框显示半选状态。",
      {
        data: rows,
        columns: [{ type: "selection", width: 48 }, ...columns],
        height: 190,
        border: true,
      },
    );
  }
  preview(
    "table-v2",
    "随容器改变宽度",
    "让虚拟表格占满父级宽度。纵向限制视口高度，滚动时按行高替换进入可见区的数据。",
    {
      height: 148,
      "row-height": 34,
      columns,
      data: rows.concat(rows.map((row) => ({ ...row, team: row.team + "二组" }))),
      style: { width: "100%" },
    },
  );
  add(
    "tag",
    "标签尺寸",
    "同一状态分别使用三种尺寸，表格中可选小号，筛选栏里可使用默认或大号。",
    ...sizes("tag", { type: "success" }, "进行中"),
  );
  preview(
    "timeline",
    "最新记录在前",
    "按时间升序声明节点，添加 `reverse` 只反转视觉上的显示顺序。",
    { reverse: true },
    undefined,
    example("timeline").children,
  );
  preview(
    "timeline",
    "节点中的操作记录",
    "将日期和负责人写在时间戳中，正文使用卡片展示每次修改的具体内容。",
    {},
    undefined,
    ["提交排期", "确认排期"].map((label, i) =>
      c("timeline-item", { timestamp: "6 月 " + (11 + i) + " 日 · 林晓" }, [
        c("card", { shadow: "never" }, label),
      ]),
    ),
  );
  add(
    "tour",
    "指定引导目标",
    "通过目标元素的选择器将提示放在筛选按钮附近。关闭引导后，目标上的高亮随之移除。",
    button("筛选", { id: "tour-filter" }),
    {
      ...c(
        "tour",
        {
          steps: [
            { target: "#tour-filter", title: "筛选项目", description: "在这里按团队查找项目。" },
          ],
        },
        "",
        false,
      ),
      trigger: "开始引导",
    },
  );
  add(
    "statistic",
    "统计卡片",
    "把指标放进一张卡片中，使用后缀说明单位，底部展示统计时间范围。",
    c("card", { footer: "最近 7 天", shadow: "hover" }, [
      c("statistic", { title: "活跃成员", value: 1260, suffix: " 人" }),
    ]),
  );
  preview(
    "segmented",
    "垂直选择",
    "将方向设为 vertical，选项按上下顺序排列，适用于窄侧栏。",
    { options: nav, direction: "vertical" },
    "动态",
  );
  preview(
    "segmented",
    "自定义选项和禁用项",
    "给选项设置独立的显示名称和保存值。禁用的选项仍然可见，但不能选中。",
    {
      options: [
        { label: "日", value: "day" },
        { label: "周", value: "week" },
        { label: "月", value: "month", disabled: true },
      ],
    },
    "day",
  );
  preview(
    "segmented",
    "撑满容器",
    "开启 `block` 让所有选项平分可用宽度。调整窗口大小可以看到宽度随之改变。",
    { options: nav, block: true },
    "团队",
  );
  for (const slug of ["tree", "tree-v2"]) {
    add(
      slug,
      "过滤节点",
      "输入“前端”查看匹配的叶子和它的父级路径。清空搜索词后恢复之前的展开状态。",
      c("input", { clearable: true, placeholder: "筛选部门" }, "", ""),
      c(slug, { data, ":filter-text": "text" }),
    );
    preview(
      slug,
      "指定展开的分支",
      "将展开键和勾选键分开配置。默认只展开市场运营，父节点根据子节点勾选结果显示半选。",
      { data, "default-expanded-keys": [2], "show-checkbox": true },
      [21],
    );
    preview(
      slug,
      "禁用指定节点",
      "尝试勾选产品研发。后端处于禁用状态，父级的全选和取消操作都会跳过这个节点。",
      { data, "default-expand-all": true, "show-checkbox": true },
      [],
    );
  }

  // 导航
  add(
    "affix",
    "在滚动容器中固定",
    "滚动下面的列表，操作栏会留在容器顶部。滚动外层页面时它会随容器一起离开。",
    c("scrollbar", { height: "170px" }, [
      c("affix", { offset: 0 }, [button("固定操作", { type: "primary" })]),
      ...example("scrollbar").children,
    ]),
  );
  preview(
    "anchor",
    "自定义链接文字",
    "通过对象数组把标题和页面锚点分开。点击类型声明或源码，地址片段也会同步变化。",
    {
      options: [
        { label: "类型定义", value: "#types" },
        { label: "实现代码", value: "#source" },
      ],
    },
    "#types",
  );
  add(
    "backtop",
    "自定义返回图标",
    "先在列表内向下滚动，右下方出现返回按钮。点击后只会滚动这一个列表。",
    c("div", { id: "scroll-compact", class: "scroll-demo" }, example("scrollbar").children),
    c("backtop", { target: "#scroll-compact", "visibility-height": 20, right: 26, bottom: 190 }, [
      icon("arrow-up"),
    ]),
  );
  preview(
    "breadcrumb",
    "图标分隔符",
    "使用 `separator-icon` 替代斜线。每一段之间的图标都来自 CSDN 图标库。",
    { options: nav, "separator-icon": "arrow-right" },
  );
  preview(
    "breadcrumb",
    "可点击的层级",
    "用子标签为每一级指定不同的链接地址。最后一项只展示当前页面名称。",
    {},
    undefined,
    [
      c("breadcrumb-item", { href: "#variants" }, "示例"),
      c("breadcrumb-item", { href: "#api" }, "参数"),
      c("breadcrumb-item", {}, "属性"),
    ],
  );
  preview(
    "dropdown",
    "命令与禁用项",
    "展开菜单选择命令，下面会显示对应的内部值。停用的菜单项无法触发命令。",
    {
      label: "文件操作",
      options: [
        { label: "复制", value: "copy" },
        { label: "归档", value: "archive" },
        { label: "删除", value: "delete", disabled: true },
      ],
    },
    "",
  );
  preview(
    "dropdown",
    "用子标签定义菜单",
    "将常用命令逐项写入默认插槽，使用 `command` 把菜单文字与程序处理的标识分开。",
    { label: "导出为" },
    "",
    [
      c("dropdown-item", { command: "csv" }, "表格 CSV"),
      c("dropdown-item", { command: "pdf" }, "文档 PDF"),
    ],
  );
  preview(
    "menu",
    "多级导航",
    "有子项的分组可以展开或折叠。点击成员或权限，观察绑定值如何切换到具体菜单。",
    {
      options: [
        { label: "概览", value: "home" },
        {
          label: "团队管理",
          value: "team",
          children: [
            { label: "成员", value: "people" },
            { label: "权限", value: "roles" },
          ],
        },
      ],
    },
    "home",
  );
  preview(
    "menu",
    "禁用菜单项",
    "对暂时没有使用权限的入口加上 `disabled`，其余菜单仍可以切换。",
    {
      options: ["首页", "订单", { label: "结算", value: "billing", disabled: true }],
      mode: "horizontal",
    },
    "首页",
  );
  preview(
    "page-header",
    "自定义返回图标",
    "通过 `icon` 改变返回按钮前的图形，标题文字不受影响。点击按钮会触发 back 事件。",
    { icon: "arrow-left", title: "列表", content: "订单详情" },
  );
  preview(
    "page-header",
    "只显示返回文字",
    "把 `icon` 设为 none，保留可点击的文字。适合空间有限的详情页标题栏。",
    { icon: "none", title: "上一级", content: "交付记录" },
  );
  add(
    "page-header",
    "配合面包屑",
    "上方的面包屑展示所属层级，下方用页头展示当前记录和局部操作。",
    c("space", { direction: "vertical", alignment: "stretch", style: { width: "100%" } }, [
      c("breadcrumb", { options: nav }),
      c("page-header", { content: "项目详情" }),
    ]),
  );
  preview(
    "page-header",
    "主标题和操作插槽",
    "在默认插槽补充状态，用 `extra` 放置右侧按钮。窄屏下标题和操作会自动换行。",
    { title: "订单", content: "申请单 " },
    undefined,
    [c("tag", { type: "success" }, "通过"), button("打印", { slot: "extra" })],
  );
  preview(
    "steps",
    "步骤说明",
    "在每个 `csdn-step` 上增加说明。`active` 从 0 开始，当前处于第二步。",
    { active: 1 },
    undefined,
    ["提交", "审核", "完成"].map((title, i) =>
      c("step", { title, description: ["已提交", "等待审批", "发送通知"][i] }),
    ),
  );
  add(
    "steps",
    "动态切换步骤",
    "用数字输入框控制当前步骤。达到步骤总数时，所有步骤都显示完成状态。",
    c("input-number", { min: 0, max: 3 }, "", 1),
    c("steps", { options: ["填写", "确认", "提交"], ":active": "count" }),
  );
  preview(
    "tabs",
    "带边框的卡片",
    "将 `type` 设为 border-card，标签和面板共用一条外边框，激活项与正文连接。",
    { type: "border-card" },
    "0",
    example("tabs").children,
  );
  preview(
    "tabs",
    "在面板中放置组件",
    "把成员信息放到第一个面板，把权限说明放到第二个面板。每个面板使用自己的名称标识。",
    {},
    "members",
    [
      c("tab-pane", { name: "members", label: "成员" }, [c("tag", {}, "产品负责人")]),
      c("tab-pane", { name: "access", label: "权限" }, [box("只有负责人可以发布")]),
    ],
  );
  preview(
    "tabs",
    "指定首次打开的页签",
    "将绑定值设为记录页的名称，并禁用中间一项。切换时下方显示当前面板名称。",
    {},
    "log",
    [
      c("tab-pane", { name: "main", label: "资料" }, "基本资料"),
      c("tab-pane", { name: "draft", label: "草稿", disabled: true }, "不可用"),
      c("tab-pane", { name: "log", label: "记录" }, "最近编辑记录"),
    ],
  );
  // 反馈
  preview(
    "alert",
    "自定义关闭文案",
    "通过 `close-text` 将关闭图标改成文字，点击后当前提示从页面中收起。",
    { type: "info", title: "设置已保存", "close-text": "知道了" },
  );
  preview(
    "alert",
    "文字居中",
    "通过 `center` 在横幅中居中显示文字。隐藏关闭按钮后，标题会保持水平居中。",
    { center: true, closable: false, title: "今晚将进行例行维护" },
  );
  preview(
    "alert",
    "补充说明",
    "标题用来概括当前状态，`description` 补充具体原因与用户可采取的操作。",
    { type: "warning", title: "存储空间不足", description: "请先移除不需要的文件，再继续上传。" },
  );
  preview(
    "alert",
    "同时显示图标和说明",
    "开启 `show-icon` 后，图形与语义色共同提示结果，说明行提供后续操作的信息。",
    {
      type: "success",
      title: "预约成功",
      description: "请在活动开始前十分钟签到。",
      "show-icon": true,
    },
  );
  for (const slug of ["dialog", "drawer"]) {
    scope(
      slug,
      "插入表格",
      "把审批名单放进默认插槽。打开后可以在浮层内查看各部门人数并按人数排序。",
      { title: "参与部门", width: "450px" },
      [c("table", { columns, data: rows.slice(0, 3) })],
    );
    scope(
      slug,
      "自定义标题栏",
      "使用 `header` 插槽加入状态标签，组件自身的关闭按钮仍然可以使用。",
      { title: "审核记录", message: "当前记录尚未完成审核。" },
      [c("space", { slot: "header" }, [text("审核记录"), c("tag", { type: "warning" }, "待处理")])],
    );
    scope(
      slug,
      "防止误关",
      "关闭点击遮罩和按 Escape 退出的行为。只能通过面板内的关闭或操作按钮退出。",
      {
        title: "草稿尚未保存",
        message: "请选择保留或放弃本次编辑。",
        "cancel-button-text": "放弃",
        "confirm-button-text": "保留",
        "close-on-click-modal": false,
        "close-on-press-escape": false,
      },
    );
  }
  scope(
    "dialog",
    "拖动标题栏",
    "设置 `draggable` 后，按住标题栏可移动窗口。默认限制在当前视口内，关闭后恢复初始位置。",
    { title: "快捷预览", message: "拖动标题栏试试。", draggable: true },
  );
  scope(
    "dialog",
    "垂直居中",
    "启用 `align-center` 让面板在屏幕中央打开。`center` 则控制面板内文字的位置。",
    {
      title: "确认操作",
      "align-center": true,
      message: "确定将此记录归档吗？",
    },
  );
  scope(
    "dialog",
    "关闭后重置输入",
    "打开后输入文本，再关闭并重新打开。`destroy-on-close` 会销毁内部输入区并重置临时输入。",
    {
      title: "临时备注",
      "show-input": true,
      placeholder: "输入本次备注",
      "destroy-on-close": true,
    },
  );
  scope(
    "drawer",
    "拖动调整宽度",
    "将鼠标移到抽屉的左边缘，按住并拖动。`min-size` 与 `max-size` 在调整时限制可用范围。",
    {
      title: "阅读设置",
      resizable: true,
      "min-size": "240px",
      "max-size": "70%",
      message: "试着向左拖动边缘扩大面板。",
    },
  );
  scope(
    "message-box",
    "拖动弹窗",
    "在弹窗上设置 `draggable`，按住标题拖到合适的位置后，再完成确认操作。",
    { title: "移动文件", draggable: true, message: "确认移动到归档目录？" },
  );
  scope(
    "message-box",
    "操作图标",
    "通过 `icon` 选择 CSDN Icons 中的图标，`type` 控制操作的语义颜色。",
    { title: "下载完成", icon: "success", type: "success", message: "文件已保存。" },
  );
  scope(
    "message-box",
    "输入校验",
    "填写 4 至 8 位数字并确认。`input-pattern` 校验输入，校验失败时保留内容，显示 `input-error-message`。",
    {
      title: "输入订单编号",
      "show-input": true,
      "input-pattern": "^[0-9]{4,8}$",
      "input-error-message": "请输入 4 至 8 位数字",
    },
  );
  preview(
    "tooltip",
    "焦点与延迟",
    "使用 Tab 将焦点移到按钮，等待 300 毫秒后显示提示。焦点移走时关闭。",
    { trigger: "focus", "show-after": 300, placement: "top-start", content: "按 Enter 执行操作" },
    undefined,
    [button("聚焦查看")],
  );
  preview(
    "popover",
    "右键浮层",
    "在按钮上右键单击打开浮层，`placement` 控制边缘对齐，`auto-close` 在三秒后关闭。",
    {
      trigger: "contextmenu",
      placement: "bottom-start",
      width: 220,
      "auto-close": 3000,
      content: "右键菜单可以放入常用操作。",
    },
    undefined,
    [button("点击右键")],
  );
  preview(
    "progress",
    "未知进度",
    "使用 `indeterminate` 表示正在处理但无法预估完成时间。`duration` 控制每轮动画的秒数。",
    { indeterminate: true, duration: 2, "show-text": false },
  );
  scope(
    "dialog",
    "居中显示内容",
    "使用 `center` 将标题、正文和底部按钮居中，适合短小的确认信息。",
    {
      center: true,
      title: "提交完成",
      message: "申请已发送给审批人。",
      "show-cancel-button": false,
    },
  );
  scope(
    "dialog",
    "全屏对话框",
    "启用 `fullscreen` 后面板占满视口。点击关闭按钮或按 Escape 回到示例页面。",
    { fullscreen: true, title: "文件预览" },
    [photo({ style: { width: "100%", height: "55vh" } })],
  );
  scope(
    "drawer",
    "无标题抽屉",
    "设定空标题，将说明写在正文中。右上角仍然保留关闭按钮。",
    { title: "", message: "直接展示操作说明和快捷入口。" },
  );
  add(
    "loading",
    "手动切换加载",
    "开关控制内容区能否交互，加载期间遮罩下的按钮无法点击。",
    c("switch", { "active-text": "加载中" }, "", false),
    c("loading", { ":loading": "enabled", text: "读取中" }, [box("本周数据汇总")]),
  );
  scope(
    "loading",
    "全屏加载",
    "点击后遮罩覆盖整个页面，示例会在 1.5 秒后恢复，避免一直阻止操作。",
    { fullscreen: true, text: "准备工作区…" },
  );
  scope(
    "message",
    "手动关闭",
    "将 `duration` 设为 0 并提供关闭按钮。消息会一直保留到手动关闭。",
    { message: "导出任务已完成", type: "success", duration: 0, "show-close": true },
  );
  scope(
    "message",
    "简洁消息",
    "为提示使用浅色背景和窄边框，保留状态图标，避免大片强调色。",
    { message: "已复制链接", type: "info", plain: true },
  );
  scope(
    "message-box",
    "自定义按钮文案",
    "通过设置确认和取消按钮的文案，让用户在关闭提示前看清两种选择。",
    {
      title: "有未保存内容",
      message: "要保留这份草稿吗？",
      "confirm-button-text": "保存草稿",
      "cancel-button-text": "放弃",
    },
  );
  scope(
    "message-box",
    "居中确认",
    "将短提示和操作居中排列。关闭后可以重新打开查看初始状态。",
    { title: "发送邀请", message: "确认向所选成员发送邀请吗？", center: true },
  );
  scope(
    "message-box",
    "插入富文本内容",
    "用组件插槽传入结构化内容，强调文字与说明可以采用不同颜色。",
    { title: "配额提醒" },
    [text("剩余空间仅 5%", { type: "danger" }), text("，请及时归档。")],
  );
  scope(
    "notification",
    "隐藏关闭按钮",
    "适合无需确认的短通知。关闭图标隐藏后，仍应保留合理的自动关闭时间。",
    { title: "同步完成", message: "已更新 12 条记录。", duration: 2600, "show-close": false },
  );
  scope(
    "notification",
    "带进度的通知",
    "设置 `progress: true`，进度条显示通知自动关闭前的剩余时间。将鼠标移入通知，进度条和计时器都会暂停。",
    {
      title: "导出完成",
      message: "报表已生成，5 秒后关闭此通知。",
      duration: 5000,
      progress: true,
    },
  );
  const notice = (tag, trigger, props) => ({ ...c(tag, props), trigger });
  for (const tag of ["message", "notification"]) {
    const isMsg = tag === "message";
    const positions = ["top-left", "top-right", "bottom-left", "bottom-right"];
    if (isMsg) positions.push("top", "bottom");
    add(
      tag,
      "自定义位置",
      isMsg
        ? "用 `placement` 选择六个显示位置。默认在页面顶部居中，同一位置的消息依次排列。"
        : "用 `position` 指定通知出现的角落。不同位置的通知各自排列，可以连续点击比较。",
      ...positions.map((pos, i) =>
        notice(tag, ["左上", "右上", "左下", "右下", "顶部", "底部"][i], {
          [isMsg ? "placement" : "position"]: pos,
          message: "当前位置为 " + pos,
        }),
      ),
    );
    scope(
      tag,
      "显示可信 HTML",
      "`message` 默认按纯文本展示。仅对自己编写的固定内容开启 `dangerouslyUseHTMLString`，不要拼接用户输入。",
      { message: "已保存到 <strong>我的草稿</strong>", dangerouslyUseHTMLString: true },
    );
    add(
      tag,
      "关闭全部",
      "调用服务时返回单个实例，调用它的 `close()` 可单独关闭。这里连续打开几条，再用 `closeAll()` 一次关闭同类反馈。",
      notice(tag, "保持显示", { message: "定时任务正在执行", duration: 0, showClose: true }),
      notice(tag, "关闭全部", { closeAll: true }),
    );
  }
  scope(
    "message",
    "合并相同消息",
    "设置 `grouping: true` 后，连续点击会在同一条消息的右上角累计次数，并重新开始计时。",
    { message: "此文件已存在", type: "warning", grouping: true, showClose: true },
  );
  scope(
    "notification",
    "调整偏移",
    "用 `offset` 在默认间距上增加 80 像素。关闭右上角的其他通知后再试，可以看清顶部间距。",
    { title: "日程提醒", message: "项目评审还有十分钟开始。", offset: 80 },
  );
  scope(
    "notification",
    "动态生成正文",
    "传入 `message` 函数，在每次打开通知时读取当前时间并返回正文。也可以返回一个新的 DOM 节点。",
    { title: "保存完成", message: () => "保存时间 " + new Date().toLocaleTimeString() },
  );
  scope(
    "notification",
    "分段进度与悬停",
    "传入 `progress` 对象设置颜色阈值、粗细和百分比。`pauseOnHover: false` 让鼠标移入时倒计时继续。",
    {
      title: "备份完成",
      message: "稍后自动关闭",
      duration: 6000,
      pauseOnHover: false,
      progress: {
        strokeWidth: 6,
        showText: true,
        color: [
          { color: "#d53a56", percentage: 25 },
          { color: "#078369", percentage: 100 },
        ],
      },
    },
  );
  preview(
    "popconfirm",
    "悬停触发",
    "将触发方式改为 hover。移到操作按钮上展开确认层，移入浮层可继续确认或取消。",
    { trigger: "hover", title: "确认归档吗？" },
    undefined,
    [button("归档")],
  );
  preview(
    "popover",
    "展示自定义内容",
    "在 `content` 插槽中放入标签和团队名，触发元素则使用 `reference` 插槽。",
    { trigger: "click", title: "负责人" },
    undefined,
    [
      button("查看成员", { slot: "reference" }),
      c("space", { slot: "content" }, [text("方宁"), c("tag", {}, "设计")]),
    ],
  );
  preview(
    "popover",
    "浮层里的操作",
    "让浮层包含可以操作的开关。点击按钮后可以修改通知偏好，再点一次收起浮层。",
    { trigger: "click" },
    undefined,
    [button("通知设置"), c("switch", { slot: "content", "active-text": "接收通知" })],
  );
  preview(
    "tooltip",
    "多行说明",
    "标题概括操作，正文进一步解释限制。悬停在按钮上查看提示内容。",
    { title: "导出报表", content: "最多可导出最近三个月的记录。" },
    undefined,
    [button("导出")],
  );
  preview(
    "tooltip",
    "富文本提示",
    "通过 `content` 插槽展示带图标的文字，让提示的结构直接在模板里可见。",
    {},
    undefined,
    [button("格式要求"), c("space", { slot: "content" }, [icon("check"), text("支持 PDF 文件")])],
  );
  preview(
    "tooltip",
    "浅色主题",
    "将 `effect` 设置为 light，在浅色背景上用边框和阴影区分浮层。",
    { effect: "light", content: "按回车确认" },
    undefined,
    [button("悬停查看")],
  );
  add(
    "divider",
    "垂直分隔线",
    "在同一行的两个链接之间插入分隔线。`direction` 决定使用垂直或水平布局。",
    c("space", {}, [
      c("link", { href: "#api" }, "接口"),
      c("divider", { direction: "vertical" }),
      c("link", { href: "#source" }, "源码"),
    ]),
  );
  preview(
    "watermark",
    "多行水印",
    "将组织名称和资料等级分成两行。通过 `height` 给每组文字预留足够的行高。",
    { content: "设计中心\n内部资料", height: 48, gap: [22, 8] },
    undefined,
    [box("项目分析 · 季度报告", { style: { paddingBlock: "24px" } })],
  );
  preview(
    "watermark",
    "图片水印",
    "给 `image` 传入本地图片地址，配合宽高与间距重复显示标志。",
    { image: "/csdn.svg", width: 34, height: 34, gap: [28, 14] },
    undefined,
    [box("内部设计资料", { style: { paddingBlock: "32px" } })],
  );

  // 从外部控制组件。生成器分别使用原生元素、Vue 模板引用及 React ref。
  const target = (node) => ({ ...node, targetRef: true });
  const call = (label, command) => ({ ...button(label), command });
  add(
    "scrollbar",
    "手动控制滚动",
    "通过组件引用调用 `setScrollTop`。滚动位置只影响下面的列表，外层文档保持不动。",
    call("回到顶部", "setScrollTop(0)"),
    call("向下 120 像素", "setScrollTop(120)"),
    target(example("scrollbar")),
  );
  add(
    "scrollbar",
    "监听滚动末尾",
    "将无限滚动组件作为列表的滚动区域，设置 `distance` 在到达底部前发出加载事件。",
    c("scrollbar", { "max-height": "180px" }, [
      c("infinite-scroll", { height: "128px", distance: 20 }, example("scrollbar").children),
    ]),
  );
  preview(
    "container",
    "侧栏贯穿整个页面",
    "先放置侧栏，再将页头、正文和页脚包进右侧的纵向容器。对比侧栏与页头谁占据左上角。",
    { direction: "horizontal" },
    undefined,
    [c("aside", { width: "72px" }, "菜单"), example("container")],
  );
  preview(
    "mention",
    "更换触发字符",
    "输入井号和主题名的一部分，选定建议后，组件会用完整主题替换末尾的关键字。",
    { prefix: "#", options: ["发布计划", "产品评审", "产品验收"] },
    "关联话题 ",
  );
  preview(
    "rate",
    "评分文字",
    "将评价文字按从低到高的顺序放入 `texts`，移动鼠标可以预览每个分数的含义。",
    { texts: ["很差", "较差", "一般", "满意", "很满意"] },
    4,
  );
  preview(
    "rate",
    "使用其他图标",
    "通过 `icon` 选择图标库中的图形，配合自定义颜色制作收藏热度评分。",
    { icon: "heart", color: "#ce3360" },
    3,
  );
  add(
    "calendar",
    "外部日历工具栏",
    "通过日历实例的 `selectDate` 控制翻月或回到今天。翻月只改变面板，点击日期才改变选中值。",
    call("上一月", "selectDate('prev-month')"),
    call("今天", "selectDate('today')"),
    call("下一月", "selectDate('next-month')"),
    target(c("calendar", {}, "", "2026-06-03")),
  );
  preview(
    "date-picker-panel",
    "标记特殊日期",
    "以日期为插槽名称，为 6 月 18 日添加小标记。仍然可以像普通日期一样选择它。",
    {},
    "2026-06-15",
    [text("•", { slot: "2026-06-18", type: "danger" })],
  );
  preview(
    "date-picker",
    "默认面板月份",
    "初始绑定为空，打开后先展示 2028 年 5 月。只有选择具体日期才会对外写入值。",
    { "default-value": "2028-05-01" },
    "",
  );
  preview(
    "date-picker",
    "显示格式与绑定值",
    "面板选中后按年、月、日用斜线显示。下方变量保留带连字符的标准日期字符串。",
    { format: "YYYY/MM/DD" },
    "2026-06-12",
  );
  preview(
    "date-picker",
    "自定义日期单元格",
    "通过日期插槽在目标日追加标记。打开日历查看 6 月 18 日的标记，并点击它选中日期。",
    {},
    "2026-06-05",
    [text("•", { slot: "2026-06-18", type: "danger" })],
  );
  preview(
    "datetime-picker",
    "格式化日期和时间",
    "日期部分使用斜线，小时和分钟使用 24 小时制。绑定的数据仍以 T 连接日期和时间部分。",
    { format: "YYYY/MM/DD HH:mm" },
    "2026-06-12T09:30",
  );
  preview(
    "time-select",
    "十二小时制",
    "用 `format` 显示上午和下午，用 `value-format` 保存 24 小时制的时间。",
    { format: "hh:mm A", "value-format": "HH:mm", start: "11:00", end: "15:00" },
    "13:30",
  );
  add(
    "upload",
    "用按钮清空文件列表",
    "挑选一到三个本地文件，再调用 `clearFiles` 清空列表。这里没有配置上传地址，不会发送文件。",
    target(c("upload", { multiple: true, limit: 3 }, "", [])),
    call("清空文件", "clearFiles()"),
  );
  add(
    "image",
    "通过按钮预览图片",
    "通过组件引用调用 `openPreview`。点击图片本身不会放大，预览层可以通过 Escape 关闭。",
    target(photo({ style: { width: "180px", height: "100px" } })),
    call("放大查看", "openPreview()"),
  );
  add(
    "carousel",
    "外部切换控件",
    "给每张轮播图设置名称，再使用 `prev`、`next` 和 `setActiveItem` 通过按钮切换。",
    target(
      c(
        "carousel",
        { height: "130px", autoplay: false, "show-arrow": false },
        slides.map((slide, i) => ({ ...slide, props: { name: "slide-" + i } })),
        0,
      ),
    ),
    call("上一张", "prev()"),
    call("下一张", "next()"),
    call("跳到第三张", "setActiveItem('slide-2')"),
  );
  preview(
    "progress",
    "条内显示百分比",
    "适当增加 `stroke-width`，将进度文字放到已完成区域右端，为左右两侧留出空间。",
    { percentage: 68, "text-inside": true, "stroke-width": 22 },
  );
  preview(
    "progress",
    "替换进度文字",
    "把完成数量放进默认插槽，进度条依然按百分比绘制。适用于有明确总任务数的场景。",
    { percentage: 75 },
    undefined,
    "已完成 6 / 8",
  );
  add(
    "table-v2",
    "滚动到指定行",
    "本例采用固定行高。调用 `scrollToRow` 时传入从零开始的下标，直接跳到对应位置。",
    call("定位第六行", "scrollToRow(5)"),
    call("返回第一行", "scrollToRow(0)"),
    target(c("table-v2", { data: rows, columns, height: 132, "row-height": 36 })),
  );
  for (const slug of ["table", "table-v2"]) {
    add(
      slug,
      "从表格外控制排序",
      "使用表格实例的 `sort` 方法指定字段和方向。点击人数表头也可继续改变排序。",
      call("从高到低", "sort('count', 'descending')"),
      call("从低到高", "sort('count', 'ascending')"),
      target(c(slug, { data: rows, columns, height: 208 })),
    );
  }
  variants.table.push({ name: "自定义列模板", source: tableColumnSource });
  usage.table["自定义列模板"] =
    '将鼠标移到姓名标签上，查看这一行的姓名和地址。点击 `Edit` 或 `Delete`，下方会显示操作和从 0 开始的行号。两个回调都会在控制台输出行号和行对象，示例保留原始数据。\nVue 的每一列都使用 `#default="scope"`。`scope.row` 是当前行，`scope.$index` 是行号。姓名列用气泡的 `#reference` 放置触发标签，用气泡的默认插槽显示详情。';
  variants.table.push({ name: "自定义表头与排序", source: tableHeaderSource });
  usage.table["自定义表头与排序"] =
    '成员列的表头显示记录总数。Vue 使用 `#header`，React 传入 `renderHeader`，HTML 绑定 `:render-header`。点击成员表头排序，再点「查看」，观察行号如何随顺序变化。';
  variants.table.push({ name: "展开行与列筛选", source: tableDetailSource });
  usage.table["展开行与列筛选"] =
    '点击「部门」旁的筛选图标，勾选一个或多个部门后点「筛选」。重置可恢复所有行。\n点击「展开」，在详情里填写备注。开启 `preserve-expanded-content` 后，折叠再展开仍能看到刚才输入的内容。Vue 列的 `#expand` 定义按钮内容，`#default` 定义行详情，`#filter-icon` 可根据面板的打开状态切换图标。';
  add(
    "tree",
    "通过方法更新选中节点",
    "用 `setCheckedKeys` 传入叶子键，观察父级的半选标记。传空数组即可取消全部勾选。",
    call("仅选择设计", "setCheckedKeys([11])"),
    call("清空选择", "setCheckedKeys([])"),
    target(c("tree", { data, "show-checkbox": true, "default-expand-all": true })),
  );
  scope(
    "tour",
    "不显示遮罩",
    "将 `mask` 设为 false，只显示引导卡片。可直接操作页面其余位置，点完成结束引导。",
    { mask: false, steps: [{ title: "快捷筛选", description: "输入名称可以快速找到组件。" }] },
  );
  scope(
    "tour",
    "自定义遮罩颜色",
    "通过 `mask-color` 设置半透明背景。尽量保留页面轮廓，让用户知道当前所处位置。",
    {
      "mask-color": "rgba(26, 45, 86, .55)",
      steps: [{ title: "完成配置", description: "确认后可以继续浏览其他示例。" }],
    },
  );
  preview(
    "affix",
    "固定操作栏",
    "将多个常用操作放在同一个固钉里。滚动到顶栏下方后，整组操作会一起停留。",
    { offset: 86 },
    undefined,
    [c("space", {}, [button("保存", { type: "primary" }), button("预览")])],
  );
  add(
    "anchor",
    "搭配固钉",
    "给锚点外层加上固钉。滚动时，导航链接会在示例容器的可用范围内保持可见。",
    c("affix", { offset: 88 }, [
      c("anchor", { options: example("anchor").props.options, direction: "horizontal" }),
    ]),
  );
  add(
    "backtop",
    "独立的滚动目标",
    "使用独立的目标选择器，向下滚动该区域 50 像素后，在页面右下方出现返回按钮。",
    c("div", { id: "backtop-details", class: "scroll-demo" }, example("scrollbar").children),
    c(
      "backtop",
      { target: "#backtop-details", "visibility-height": 50, right: 90, bottom: 50 },
      "↑",
    ),
  );
  preview(
    "dropdown",
    "点击后保持展开",
    "当 `hide-on-click` 关闭时可连续选择多条命令。点击下拉区域外部收起菜单。",
    { options: nav, "hide-on-click": false, label: "切换栏目" },
    "",
  );
  add(
    "dropdown",
    "下拉按钮大小",
    "使用 `size` 调整触发按钮大小，三份菜单展示相同的候选项。",
    ...sizes("dropdown", { label: "更多操作", options: nav }),
  );
  preview(
    "steps",
    "为每步指定图标",
    "在子步骤上指定不同的图标。已完成步骤显示勾号，其余步骤显示各自的图形。",
    { active: 1 },
    undefined,
    ["编辑", "检查", "下载"].map((title, i) =>
      c("step", { title, icon: ["edit", "search", "download"][i] }),
    ),
  );
  preview(
    "popconfirm",
    "附加确认说明",
    "把需要确认的对象放在 `content` 插槽内，避免标题过长而看不清操作目标。",
    { title: "确认移出分组吗？" },
    undefined,
    [button("移出"), text("设计协作组", { slot: "content", type: "primary" })],
  );
}
