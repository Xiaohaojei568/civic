import { bool, event, method, num, p, slot, str, type Api, type Row } from "./shared";

export function addSelectionDocs(reference: Record<string, Api>) {
  // 同一属性名可按组件覆盖默认值或类型，避免重复显示。
  function merge(rows: Row[] = [], ...changes: Row[]) {
    return [...new Map([...rows, ...changes].map(row => [row.name, row])).values()];
  }
  for (const name of ["select", "select-v2", "cascader", "mention", "autocomplete", "tree-select",
    "color-picker", "time-select", "date-picker", "datetime-picker", "time-picker"]) {
    const api = reference[name];
    api.props = merge(api.props,
      bool("teleported", "默认在浏览器顶层展开。设为 false 时在组件内部定位。", true),
      p("append-to", "string | Element", "指定浮层容器，可传 CSS 选择器或已挂载的元素。"),
      p("popper-options", "object", "支持 placement 以及 offset、flip 两个修饰器的偏移和备选方位。"),
      p("fallback-placements", "string[]", "首选方向空间不足时按顺序尝试的方位。"),
    );
    if (!name.includes("date") && name !== "time-picker") {
      api.props = merge(api.props, bool("persistent", "关闭后在组件内部保留面板节点。"));
    }
    if (["color-picker", "time-select"].includes(name)) {
      api.events = merge(api.events, event("focus", "FocusEvent", "获得焦点。"), event("blur", "FocusEvent", "失去焦点。"));
      api.props = merge(api.props, str("id", "触发按钮的标识。"), bool("validate-event", "启用表单交互校验。", true));
    }
  }
  for (const name of ["select", "select-v2", "cascader", "mention", "autocomplete", "tree-select"]) {
    const api = reference[name];
    api.props = merge(api.props,
      p("popper-style", "string | object", "设置下拉面板样式，可传 CSS 文本或样式对象。"),
      str("autocomplete", "原生输入框的自动补全策略。", "off"),
    );
    api.events = merge(api.events,
      event("end-reached", "top | bottom | left | right", "滚动至边缘时返回方向。"),
    );
    if (name === "autocomplete") api.props = merge(api.props, p("fit-input-width", "boolean | number", "设为 true 采用触发器宽度，也可指定像素值。"));
    if (name === "mention" || name === "autocomplete") continue;
    api.props = merge(api.props, str("effect", "dark 使用深色面板。", "light"));
    if (name === "cascader") api.events = merge(api.events, event("close", "—", "面板收起时触发。"));
    if (name === "select" || name === "select-v2") {
      api.props = merge(api.props, str("tag-type", "多选标签的颜色类型。", "info"), str("tag-effect", "标签样式，可选 light、dark 或 plain。", "light"));
      api.slots = merge(api.slots, slot("Vue 的 #label 接收 { label, value, index }，自定义单选结果或每个多选标签的内容。index 为选项列表中的下标，未找到时为 -1。", "label"));
    }
    api.props = merge(api.props,
      p("empty-values", "unknown[]", "认作空值的单选值列表，匹配时显示占位文字。", "[]"),
      p("value-on-clear", "unknown | (() => unknown)", "清空单选时写入的值，级联路径和多选清空为数组。", "空字符串"),
      p("fit-input-width", "boolean | number", "true 跟随触发器宽度，数字指定面板像素宽度。", String(name === "select-v2")),
    );
    if (name === "select" || name === "select-v2") {
      api.props = merge(api.props,
        p("props", "object", "通过 label、value、disabled 和 options 映射名称、值、禁用状态和分组子选项。"),
        bool("scrollbar-always-on", "为列表保留纵向滚动条。"),
        bool("remote-show-suffix", "远程搜索时保留后缀图标。"),
      );
      api.slots = merge(api.slots, slot("替换整个多选标签区域，优先于 #label。Vue 中可用 #tag=\"{ data, selectDisabled, deleteTag }\" 取得全部已选项和禁用状态。点击移除时调用 deleteTag($event, item)，item 为 data 中的对应项。", "tag"));
    }
  }
  for (const name of ["tree", "tree-v2", "tree-select"]) {
    const api = reference[name];
    api.props = merge(api.props,
      bool("highlight-current", "高亮当前节点。关闭高亮后仍可通过 getCurrentNode() 读取当前项。"),
      bool("scrollbar-always-on", "为树列表保留纵向滚动条。"),
      p("props", "{ value?, label?, children?, disabled?, isLeaf?, class? }",
        "指定键、标签、子节点和复选框禁用字段。懒加载用 isLeaf 标识叶子。class 可传字段名或 (data, node) => string | Record<string, boolean>。"),
      p("render-content", "(h, { node, data, store }) => Node | string",
        "自定义节点标签，保留展开箭头与勾选框。h 可用标签名、属性和子内容创建 DOM 元素。store 为组件实例。"),
    );
  }
  const treeSelect = reference["tree-select"];
  treeSelect.props = merge(treeSelect.props,
    p("cache-data", "TreeNode[]", "补充懒加载之前的标签。实际数据加载后优先显示真实节点，缓存不进入下拉列表。", "[]"),
    num("indent", "每层节点缩进，单位 px。", 14),
    bool("accordion", "展开时收起同级的其他分支。"),
    bool("check-on-click-node", "勾选模式下点击节点名称时同步勾选。"),
    bool("check-on-click-leaf", "勾选模式下允许点击叶子名称切换复选框。", true),
    bool("expand-on-click-node", "勾选模式下允许点击父节点名称切换展开状态。", true),
  );
  const virtual = reference["select-v2"];
  virtual.slots = merge(virtual.slots, slot("通过 options 或 data 提供选项时，用 Vue 的 #default=\"{ item, index, selected, disabled }\" 自定义可见行。index 是筛选后的下标，分组标题单独显示。"));
  virtual.props = merge(virtual.props,
    num("height", "下拉列表的最大可见高度，单位 px。", 274),
    num("item-height", "固定行高，单位 px。", 34),
    num("estimated-option-height", "启用动态行高，以估计值定位，渲染后按实际高度校正。"),
  );
  const cascade = reference.cascader;
  cascade.props = merge(cascade.props,
    p("props", "object", "可配置字段映射、multiple、emitPath、checkStrictly、expandTrigger、hoverThreshold、showPrefix、checkOnClickNode、checkOnClickLeaf、lazy 和 lazyLoad。"),
    p("before-filter", "(query) => boolean | Promise", "筛选前校验。返回 false 或拒绝 Promise 时保留上次结果。"),
    p("show-checked-strategy", "parent | child", "级联多选全部勾选时，parent 用上层路径汇总显示，绑定值仍为已选叶子。", "child"),
    bool("virtual-scroll", "仅渲染当前滚动区域附近的级联节点。"),
    num("height", "虚拟滚动时每列可见高度，单位 px。", 204),
    num("item-size", "虚拟滚动时每项高度，单位 px。", 34),
  );
  const mention = reference.mention;
  mention.props = merge(mention.props,
    p("v-model", "string", "输入完整文本。选中后从当前触发符到光标处替换为候选值，保留光标后的内容。", "空"),
    p("prefix", "string | string[]", "触发提及的单字符，多个触发符可传数组。", "@"),
    p("filter-option", "false | ((query, item) => boolean)", "自定义筛选，传 false 由业务端提供候选项。"),
    p("type", "text | textarea", "单行或多行输入。", "text"),
    num("rows", "多行输入框显示行数。", 2),
    num("maxlength", "输入文本的最大长度。"),
    bool("readonly", "只读，不能修改内容。"),
    bool("clearable", "允许清空内容。"),
    bool("whole", "在提及末尾按退格键，整体删除匹配候选项的提及和分隔符，支持含空格的姓名。"),
    p("check-is-whole", "(pattern, prefix) => boolean", "自定义是否整体删除，优先于 whole。"),
  );
  mention.methods = merge(mention.methods,
    method("input", "原生输入控件。", "HTMLInputElement | HTMLTextAreaElement"),
    method("inputRef", "原生输入控件。", "HTMLInputElement | HTMLTextAreaElement"),
    method("mentionPrefix", "最近一次触发查询的符号。", "string"),
  );
  mention.events = merge(mention.events,
    event("clear", "string", "清空输入框。"),
    event("select", "Option & { prefix: string }", "选中的候选项和本次触发符。"),
    event("whole-remove", "{ pattern, prefix }", "退格键整体移除提及时返回已删除的关键词和触发符。"),
  );
  mention.slots = merge(mention.slots, ...["prefix", "suffix", "prepend", "append"].map(name => slot("输入区域装饰。", name)));
}
