import { bool, event, method, num, p, str, slot, type Api, type Row } from "./shared";
import { slotsFor } from "../../../src/adapters/scoped";

const treeMethods = [
  method("getNode(keyOrData)", "按键或数据查找节点，包含 parent、childNodes 和选中状态。", "TreeNode | undefined"),
  method("getCheckedNodes(leafOnly?, includeHalfChecked?)", "读取勾选的数据，可限定叶子或包含半选父项。", "Row[]"),
  method("getHalfCheckedNodes()", "读取所有半选父项。", "Row[]"),
  method("setCheckedNodes(nodes, leafOnly?)", "按节点数据批量勾选。"),
  method("setChecked(keyOrData, checked, deep?)", "设置节点的勾选状态。deep 控制是否递归到子节点。"),
  method("getCurrentKey()", "当前节点的键。", "Key | null"),
  method("getCurrentNode()", "当前节点数据。", "Row | null"),
  method("setCurrentKey(key)", "按键设置当前节点，传 null 清除。"),
  method("setCurrentNode(node)", "用数据对象设置当前节点。"),
  method("updateKeyChildren(key, children)", "替换指定节点的子树。"),
  method("append(data, parent?)", "在父节点末尾添加数据，省略父节点时追加到根层级。"),
  method("insertBefore(data, target)", "插入到指定节点之前。"),
  method("insertAfter(data, target)", "插入到指定节点之后。"),
  method("remove(target)", "删除指定节点及其子树。"),
];
const focus = [method("focus()", "聚焦控件。"), method("blur()", "移除焦点。")];
const popup = [method("handleOpen()", "展开浮层。"), method("handleClose()", "关闭浮层。")];
const tableMethods = [
  method("columns", "通过 columns 传入的列定义。", "Column[]"),
  method("getHalfSelectionRows()", "读取树形数据的半选行。", "Row[]"),
  method("toggleRowSelection(row, selected?, ignoreSelectable?)", "勾选或取消勾选行。第三个参数为 false 时遵循选择列的 selectable。"),
  method("toggleAllSelection()", "切换当前筛选范围内可选行的勾选。"),
  method("toggleRowExpansion(row, expanded?)", "切换树形行的展开状态。"),
  method("setCurrentRow(row?)", "设置当前行，省略参数时取消高亮。"),
  method("clearSort()", "恢复数据原始顺序。"),
  method("clearFilter()", "清空表格关键词。"),
  method("doLayout()", "重新渲染表格布局。"),
  method("scrollTo(options)", "传入滚动选项或两个数值坐标。"),
  method("setScrollTop(top)", "设置垂直滚动距离。"),
  method("setScrollLeft(left)", "设置水平滚动距离。"),
  method("updateKeyChildren(key, children)", "按 row-key 替换子行。"),
];
const color = method("color", "当前十六进制颜色。", "string");

export function addInstanceDocs(api: Record<string, Api>) {
  function add(slugs: string, methods: Row[], props: Row[] = [], events: Row[] = []) {
    for (const slug of slugs.split(" ")) {
      const item = api[slug];
      item.methods = [...(item.methods ?? []), ...methods];
      item.props = [...item.props, ...props];
      item.events = [...(item.events ?? []), ...events];
    }
  }
  api.splitter.children!["csdn-splitter-panel"].methods = [
    method("splitterPanelRef", "当前分割面板元素。", "HTMLElement"),
  ];
  add("autocomplete", [
    method("activated", "候选面板是否已展开。", "boolean"),
    method("handleSelect(item)", "选中一条候选数据。"),
    method("handleKeyEnter(event?)", "确认高亮项，未高亮时选第一条可用项。"),
    method("highlightedIndex", "高亮下标，-1 表示没有高亮。", "number"),
    method("highlight(index)", "高亮并滚动到候选项。"),
    method("loading", "是否正在获取数据。", "boolean"),
    method("popperRef", "候选面板元素。", "HTMLElement | null"),
    method("suggestions", "当前可选数据。", "Option[]"),
    method("getData(query)", "按关键词请求或过滤候选项。"),
  ]);
  add("mention", [
    method("input", "原生文本输入框。", "HTMLInputElement"),
    method("tooltip", "提及候选面板。", "HTMLElement | null"),
    method("dropdownVisible", "是否展开候选面板。", "boolean"),
  ]);
  add("autocomplete", [], [bool("clearable", "显示清除按钮。")], [event("clear", "void", "清空输入。")]);
  const scopes: Record<string, Record<string, string>> = {
    calendar: { "date-cell": "日历单元格。data 包含 date、day、type 和 isSelected。" },
    "date-picker date-picker-panel datetime-picker": { default: "自定义日、月、年或季度单元格。可读取 date、text、isCurrent、disabled、inRange 和 type。月和季度的 text 从 0 开始，renderText 是格式化后的文字。" },
    "tree tree-v2 tree-select": { default: "使用 node 和 data 渲染节点文本与操作。" },
    autocomplete: { default: "设置 fetch-suggestions、options 或 data 后，可用 #default=\"{ item }\" 显示候选对象的其他字段。" },
    table: { header: "自定义标题，接收 column 和 $index。", expand: "自定义展开内容，接收 row 和 $index。" },
    "table-v2": {
      cell: "接收 cellData、rowData、rowIndex、column 和 columnIndex。",
      "header-cell": "接收 column 和 columnIndex。",
      row: "自定义整行，接收 cells、rowData、rowIndex、columns、depth、style 和 isScrolling。cells 是可重排的单元格节点数组。",
      header: "自定义整行表头，接收 cells、columns 和 headerIndex。",
    },
    segmented: { default: "根据 item 渲染分段选项。" },
    transfer: { default: "使用 option 定制每行内容。" },
    cascader: { default: "通过 options 或 data 提供候选项，用 data 读取当前项，node.level 表示层级。",
      tag: "接收 labels、value、data 和 deleteTag。遍历 data 读取标签 text，调用 deleteTag(item) 移除对应路径。",
      "suggestion-item": "使用 item 和 index 渲染搜索建议。" },
    mention: { label: "自定义候选项，接收 item 和 index。" },
  };
  for (const [group, slots] of Object.entries(scopes)) {
    for (const name of group.split(" ")) {
      const renderers = slotsFor("csdn-" + name);
      api[name].slots = [...(api[name].slots ?? []), ...Object.entries(slots).map(([key, text]) => {
        const react = renderers[key] ? "，React 使用 " + renderers[key] : "";
        return slot("Vue 使用 #" + key + react + "。" + text, key === "default" ? "默认" : key);
      })];
    }
  }
  api.autocomplete.slots = [...(api.autocomplete.slots ?? []),
    ...["prefix", "suffix", "prepend", "append"].map(name => slot("输入框装饰。", name))];
  add("tree-select", [], [str("node-key", "树节点键字段。"), bool("default-expand-all", "初始展开所有节点。"),
    p("default-expanded-keys", "Key[]", "初始展开的节点键。"), p("filter-node-method", "Function", "自定义树节点过滤。")],
    ["node-click", "current-change", "check", "check-change", "node-expand", "node-collapse"].map(name => event(name, "object", "树节点交互。")));
  for (const slug of ["tree", "tree-v2"]) {
    add(slug, [], [p("props", "{ label?, value?, children?, disabled? }", "映射树数据字段。"),
      p(slug === "tree" ? "filter-node-method" : "filter-method", "(query, row, node) => boolean", "按关键词过滤节点。"),
      bool("auto-expand-parent", "展开节点时一并展开祖先。", true), bool("accordion", "同级节点互斥展开。"),
      str("empty-text", "空树提示。"), str("icon", "展开图标。"),
      bool("check-on-click-node", "点击节点标签时切换勾选。"), bool("check-on-click-leaf", "点击叶子标签切换勾选。", true)],
      [event("node-contextmenu", "object", "打开节点上下文菜单。")]);
    api[slug].slots = [...(api[slug].slots ?? []), slot("空树内容。", "empty")];
  }
  add("cascader", [], [str("separator", "路径分隔符。", " / "), bool("show-all-levels", "显示完整路径。", true),
    p("filter-method", "(option, query) => boolean", "自定义候选路径筛选。")]);
  add("tree-select", [
    method("treeRef", "操作树节点的组件实例。", "TreeSelectInstance"),
    method("selectRef", "操作选择框的组件实例。", "TreeSelectInstance"),
    method("filter(query)", "按节点名称过滤。"),
    ...treeMethods,
  ]);
  add("tree tree-v2", [
    ...treeMethods,
    method("setExpandedKeys(keys)", "展开指定节点和祖先，收起其余节点。"),
    method("expandNode(node)", "展开单个节点。"),
    method("collapseNode(node)", "收起单个节点。"),
    method("setData(data)", "替换数据源。"),
    method("scrollTo(top)", "垂直滚动到指定像素。"),
    method("scrollToNode(key, strategy?)", "定位可见节点。支持 auto、start、center、end、smart。"),
  ], [num("indent", "每层缩进像素。", 19), num("item-size", "节点行高。", 32),
    str("current-node-key", "指定初始当前键。")],
  [event("check", "object", "返回操作节点、全选与半选数据和键。"), event("current-change", "Row | null", "设置当前节点时触发。")]);
  add("cascader", [
    method("getCheckedNodes(leafOnly?)", "获取选中节点及其 pathValues、pathLabels。", "TreeNode[]"),
    method("cascaderPanelRef", "支持查询和清除选中的级联实例。", "CascaderInstance"),
    method("togglePopperVisible(visible?)", "切换下拉面板。"),
    method("contentRef", "面板内容元素。", "HTMLElement | null"),
    method("presentText", "选中文本。", "string"),
    method("clearCheckedNodes()", "清空当前选择并更新绑定值。"),
  ]);
  add("input-number input-tag time-select", focus);
  const accessible = [str("id", "宿主标识。"), str("aria-label", "无障碍名称。"), bool("validate-event", "参与表单交互校验。", true)];
  const focusEvents = [event("focus", "FocusEvent", "获得焦点。"), event("blur", "FocusEvent", "失去焦点。")];
  add("input-number", [], [...accessible, bool("readonly", "只读。"), str("placeholder", "空值提示。"),
    p("value-on-clear", "number | min | max | null", "清空时写回的值。"), str("inputmode", "输入法键盘模式。", "decimal"),
    str("align", "文本对齐方式。", "center"), bool("disabled-scientific", "限制科学计数法输入。"),
    num("tabindex", "焦点顺序。", 0), p("formatter", "(number) => string", "格式化显示文本。"),
    p("parser", "(string) => number", "把文本转换为数字。")], focusEvents);
  api["input-number"].slots = [...(api["input-number"].slots ?? []), slot("减少图标。", "decrease-icon"), slot("增加图标。", "increase-icon")];
  add("input-tag", [], [...accessible, bool("readonly", "只读。"), bool("autofocus", "自动聚焦。"),
    str("autocomplete", "自动完成方式。", "off"), num("tabindex", "焦点顺序。", 0),
    num("maxlength", "最大字符数。"), num("minlength", "最小字符数。"),
    str("tag-type", "标签颜色类型。"), str("tag-effect", "标签主题。"), str("effect", "未设置 tag-effect 时的主题。"),
    bool("draggable", "允许拖拽调整顺序。"), p("delimiter", "string | RegExp", "输入或粘贴包含分隔符的内容时批量添加，自动忽略空白项。"),
    bool("collapse-tags", "折叠超出显示数量的标签。"), num("max-collapse-tags", "最多可见标签。", 1),
    bool("collapse-tags-tooltip", "悬停查看折叠标签。"), bool("save-on-blur", "失去焦点时保存输入。", true)],
    [...focusEvents, event("drag-tag", "{ from, to, value }", "拖拽完成。"), event("clear", "void", "清除全部标签。")]);
  api["input-tag"].slots = [...(api["input-tag"].slots ?? []), slot("Vue 用 #tag=\"{ value, index }\" 定制每个可见标签。原生 HTML 按顺序使用 tag、tag-1 等。", "tag")];
  add("input-otp", [], [...accessible, p("validator", "(char, index) => boolean", "逐位判断是否允许输入。"),
    str("inputmode", "软键盘模式。", "numeric"), p("type", "outlined | filled | underlined", "输入框外观。", "outlined")], focusEvents);
  api["input-otp"].slots = [slot("Vue 通过 #separator=\"{ index }\" 自定义每个间隔，index 是左侧输入框的下标。", "separator")];
  add("slider", [], [str("aria-label", "单滑块名称。"), str("range-start-label", "下限名称。"), str("range-end-label", "上限名称。"),
    bool("vertical", "垂直方向。"), num("height", "垂直高度，单位像素。", 200), bool("show-stops", "显示步长刻度。"),
    p("marks", "Record<number, string | { label }>", "为指定位置添加文字标记。"), bool("show-tooltip", "悬停显示滑块提示。", true),
    p("format-tooltip", "(number) => string", "格式化提示。"), p("format-value-text", "(number) => string", "读屏数值文本。"),
    bool("show-input-controls", "显示数字输入框的步进按钮。", true), bool("validate-event", "参与表单校验。", true)]);
  add("rate", [], [str("id", "宿主标识。"), str("label", "评分名称。"), str("aria-label", "无障碍名称。"),
    num("low-threshold", "低分上限。", 2), num("high-threshold", "高分下限。", 4),
    p("colors", "string[] | object", "低、中、高三档颜色。"), p("icons", "string[] | object", "各档图标。"),
    str("void-color", "未选中颜色。"), str("disabled-void-color", "禁用时未选中颜色。"),
    str("void-icon", "未选中图标。"), str("disabled-void-icon", "禁用时未选中图标。"),
    str("text-color", "文本颜色。"), bool("show-text", "展示评分文字。"), str("score-template", "分值模板。", "{value}")]);
  add("segmented", [], [str("label", "没有指定 aria-label 时作为分组名称。方向键依次选择可用项，Home 和 End 选择首末项。"), ...accessible, p("props", "object", "指定 label、value、disabled 的字段名。")]);
  for (const slug of ["checkbox", "radio"]) {
    add(slug, [], [str("aria-label", "选项组名称。"), bool("validate-event", "参与校验。", true), p("props", "object", "映射选项字段。"),
      str("type", "设为 button 显示按钮选项。"), str("fill", "选中背景。"), str("text-color", "选中文字颜色。"),
      p("size", "small | default | large", "组件尺寸。")]);
    const child = api[slug].children!["csdn-" + slug];
    child.props.push(...accessible, p("size", "small | default | large", "组件尺寸。"), str("tabindex", "焦点顺序。"));
    if (slug === "checkbox") child.props.push(...["true-value", "false-value", "true-label", "false-label"]
      .map(key => p(key, "boolean | string | number", "自定义勾选或取消时的值。")), str("aria-controls", "关联的元素 ID。"));
  }
  add("transfer", [], [str("filter-placeholder", "筛选提示。", "搜索"), p("filter-method", "(query, item) => boolean", "自定义过滤。"),
    p("props", "object", "映射 key、label、disabled。"), p("target-order", "original | push | unshift", "目标列表顺序。", "original"),
    p("titles", "string[]", "两侧面板标题。"), p("button-texts", "string[]", "移动按钮文字。"),
    p("render-content", "(item) => string", "自定义行文字。"), bool("validate-event", "参与表单校验。", true),
    p("left-default-checked", "Key[]", "左侧默认勾选。"), p("right-default-checked", "Key[]", "右侧默认勾选。")],
    ["left", "right"].map(side => event(side + "-check-change", "{ keys, moved }", "Vue 接收 (keys, moved)，分别是本侧已勾选键和本次变化的键。HTML 和 React 从 event.detail 读取。")));
  api.transfer.events!.find(row => row.name === "change")!.description =
    "Vue 的 @change 接收 (value, direction, movedKeys)。direction 为 left 或 right，movedKeys 是移过的键。HTML 和 React 通过 event.detail、event.direction 和 event.movedKeys 读取。";
  api.transfer.slots = [...(api.transfer.slots ?? []),
    ...["left-footer","right-footer","left-empty","right-empty"].map(name => slot("面板底部或空状态内容。", name))];
  add("tree tree-select", [], [bool("lazy", "按需加载子节点。"), p("load", "(node, resolve, reject) => void", "获取子节点。")],
    [event("load-error", "unknown", "加载失败。")]);
  add("tree tree-v2", [], [bool("draggable", "支持节点拖放。"), p("allow-drag", "(node) => boolean", "限制拖动。"),
    p("allow-drop", "(source, target, type) => boolean", "限制放置。")],
    ["node-drag-start", "node-drag-enter", "node-drag-leave", "node-drag-over", "node-drag-end", "node-drop"].map(key => event(key, "object", "拖动节点。")));
  add("input-otp", [method("inputRefs", "各位输入框。", "HTMLInputElement[]"),
    method("focus(index?)", "聚焦指定位置，默认首位。"), focus[1]]);
  add("date-picker datetime-picker time-picker", [...focus, ...popup]);
  add("color-picker", [color, ...focus, method("show()", "展开颜色面板。"), method("hide()", "收起颜色面板。")]);
  add("color-picker-panel", [color, method("inputRef", "颜色文本框。", "HTMLInputElement"),
    method("update()", "按当前颜色重绘面板。")]);
  add("rate", [method("setCurrentValue(score)", "预览评分，不改变已提交分数。"),
    method("resetCurrentValue()", "取消预览。")]);
  add("transfer", [method("clearQuery(side)", "传 left 或 right 清空对应侧筛选词。"),
    method("leftPanel", "左侧面板，读写 query 设置筛选词。", "{ query: string }"),
    method("rightPanel", "右侧面板，读写 query 设置筛选词。", "{ query: string }")]);
  add("upload", [method("handleStart(file)", "将本地 File 加入待上传列表。调用 submit() 开始上传。"),
    method("handleRemove(file)", "移除文件并取消该文件的上传。", "Promise<void>")]);
  add("image", [method("showPreview()", "打开预览。"), method("setActiveItem(index)", "切换预览图片，下标从 0 开始。")],
    [num("initial-index", "首次预览的下标。", 0), bool("infinite", "允许循环切换图片。", true),
      num("zoom-rate", "缩放倍率。", 1.2), num("min-scale", "最小缩放。", 0.2), num("max-scale", "最大缩放。", 7)],
    [event("switch", "number", "切换预览图片。"), event("close", "void", "关闭预览。")]);
  add("calendar date-picker-panel", [
    method("selectedDay", "当前选中日期。", "Date"),
    method("pickDay(date)", "传入日期或日期字符串选中某天。"),
    method("calculateValidatedDateRange(start, end)", "将同月或相邻月份的日期区间补全为周并分段。", "[Date, Date][]"),
  ]);
  add("carousel", [method("activeIndex", "当前幻灯片下标。", "number")]);
  add("collapse", [method("activeNames", "当前展开项的名称。", "Key[]"),
    method("setActiveNames(names)", "设置展开项。"), method("isActive(name)", "判断指定项是否展开。", "boolean")]);
  api.collapse.children!["csdn-collapse-item"].methods = [method("isActive", "本项是否展开。", "boolean")];
  add("table table-v2", tableMethods,
    [p("row-key", "string | (row) => Key", "行标识字段路径或取键函数。", "id"), p("tree-props", "{ children?, checkStrictly? }", "指定子行字段和父子选择是否独立。"),
      bool("default-expand-all", "默认展开子行。"), p("expand-row-keys", "Key[]", "默认展开的行键。"),
      num("indent", "子行缩进像素。", 16), bool("select-on-indeterminate", "半选时点击表头全选。", true)],
    [event("select", "{ selection, row }", "手动勾选行。"), event("select-all", "Row[]", "切换全选。"),
      event("current-change", "object", "当前行和原来的行。"), event("expand-change", "{ row, expanded, expandedRows? }", "普通表格的展开列提供当前已展开行数组 expandedRows，树形表格使用布尔值 expanded。"),
      event("scroll", "{ scrollTop, scrollLeft }", "表格滚动。")]);
  add("table-v2", [method("scrollToLeft(left)", "设置水平滚动距离。"), method("scrollToTop(top)", "设置垂直滚动距离。")]);
  add("statistic", [method("displayValue", "格式化后的数值文本。", "string")],
    [str("group-separator", "千分位分隔符。", ","), str("decimal-separator", "小数分隔符。", ".")]);
  add("tabs", [], [str("default-value", "没有绑定值时选中的名称。"), bool("addable", "显示新增按钮。"),
    bool("editable", "同时允许新增和关闭。"), p("tab-position", "top | bottom | left | right", "标签栏方位。", "top"),
    bool("stretch", "平均分配标签宽度。"), num("tabindex", "活动标签的键盘顺序。", 0),
    p("before-leave", "(next, previous) => boolean | Promise", "切换前检查，返回 false 或拒绝 Promise 可阻止切换。")],
    [event("tab-change", "Key", "切换后的名称。"), event("tab-add", "void", "点击新增。"), event("edit", "object", "新增或移除标签。")]);
  api.tabs.slots?.push(slot("新增按钮内容。", "add-icon"), slot("新增按钮内容别名。", "addIcon"));
  api.tabs.children!["csdn-tab-pane"].props.push(bool("lazy", "首次激活时再投影面板内容。"));
  add("collapse", [], [str("expand-icon-position", "展开图标位置，支持 left、right。"),
    str("icon", "统一展开或收起图标。"), p("before-collapse", "(name) => boolean | Promise", "返回 false 或拒绝 Promise 可拦截切换。")]);
  add("carousel", [], [num("initial-index", "初始下标。", 0), str("trigger", "指示器触发方式 hover 或 click。", "hover"),
    str("indicator-position", "outside 外置指示器，none 隐藏。"), str("arrow", "always、hover 或 never。", "always"),
    str("type", "设为 card 显示相邻项。"), num("card-scale", "卡片侧边缩放。", .83),
    str("direction", "设为 vertical 时纵向排列指示器。"), bool("pause-on-hover", "悬停暂停。", true),
    bool("motion-blur", "切换时使用模糊过渡。")]);
  api.carousel.children!["csdn-carousel-item"].props.push(str("label", "指示器文字。"));
  add("tour", [], [num("current", "步骤下标，支持 v-model:current。", 0), str("placement", "面板方位。", "bottom"),
    str("type", "primary 使用主题色。"), p("gap", "{ offset, radius }", "目标的留白与圆角。offset 可分别设置横纵留白。"),
    bool("target-area-clickable", "允许点击遮罩中高亮的目标。", true),
    bool("show-arrow", "显示指向目标的箭头。", true), p("content-style", "CSSProperties", "步骤面板的样式。"),
    p("append-to", "string | Element", "将浮层挂载至指定元素，关闭时移除。"), num("z-index", "遮罩层级。", 2000),
    bool("show-close", "显示关闭按钮。", true), str("close-icon", "关闭图标。"), bool("close-on-press-escape", "按 Esc 退出。", true),
    p("scroll-into-view-options", "ScrollIntoViewOptions | false", "定位到当前目标。")],
    [event("update:current", "number", "下一步或上一步的新下标。")]);
  api.tour.slots = [slot("覆盖标题。", "header"), slot("自定义步骤指示器。Vue 接收 current 和 total。", "indicators")];
  api.tour.children!["csdn-tour-step"].props.push(str("description", "步骤描述。"), str("placement", "单步方位。"),
    bool("show-close", "当前步骤显示关闭图标。", true), str("close-icon", "单步关闭图标。"),
    bool("show-arrow", "显示当前步骤的箭头。", true), p("content-style", "CSSProperties", "面板的样式。"),
    p("next-button-props", "object", "自定义下一步按钮的 children、disabled 和 onClick。"),
    p("prev-button-props", "object", "自定义上一步按钮的 children、disabled 和 onClick。"));
  add("tabs", [method("currentName", "当前面板名称。", "Key"),
    method("tabNavRef", "标签导航实例。", "TabsInstance"),
    method("scrollToActiveTab()", "将活动标签滚动至可视区域。"), method("removeFocus()", "移除标签焦点。"),
    method("tabListRef", "导航栏元素。", "HTMLElement"),
    method("tabBarRef", "通过 ref 读取活动标签元素，通过 update() 刷新定位。", "{ ref, update }"),
    method("update()", "刷新并定位当前标签。")]);
  add("affix", [method("update()", "重新测量吸附状态。"), method("updateRoot()", "重新检测滚动容器。")],
    [], [event("scroll", "{ scrollTop, fixed }", "滚动容器变化。"), event("change", "boolean", "吸附状态切换。")]);
  add("anchor", [method("scrollTo(href)", "按页内锚点定位并更新当前链接。")]);
  add("dropdown", popup);
  add("menu", [method("open(index)", "展开子菜单和父菜单。"), method("close(index)", "收起指定子菜单。"),
    method("handleResize()", "重新布局并将活动项滚入可见范围。"), method("updateActiveIndex(index)", "切换活动项。")],
    [str("default-active", "初始激活项。"), p("default-openeds", "Key[]", "初始展开的子菜单。"),
      bool("unique-opened", "同一级仅展开一项。")],
    [event("open", "Key", "展开子菜单。"), event("close", "Key", "收起子菜单。")]);
}
