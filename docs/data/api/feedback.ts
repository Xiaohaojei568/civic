import {
  type Api,
  p,
  str,
  num,
  bool,
  event,
  slot,
  method,
  model,
  disabled,
  visible,
  visibility,
} from "./shared";
const title = str("title", "标题。");
const message = str("message", "未传默认插槽时显示的消息。");
const tone = p("type", "primary | info | success | warning | error", "反馈类型。", "info");
const close = event("close", "—", "关闭时触发。");
const update = event("update:modelValue", "boolean", "回写可见性。");
const actions = [
  str("confirm-button-text", "确认按钮文字。", "确定"),
  str("cancel-button-text", "取消按钮文字。", "取消"),
];
const body = slot("自定义消息内容。");
const box = method(
  "messageBox(text, title?, mode?)",
  "模块导出。mode 为 alert、confirm（默认）或 prompt。确认返回 true 或输入文本，取消返回 false。",
  "Promise<boolean | string>",
);
function modal(drawer = false, service = false): Api {
  return {
    props: [
      model("boolean", "控制开关，支持 v-model:visible。", "false"),
      bool("open", "是否打开。JS 设置 .open 时调用 show 或 close。"),
      bool("visible", "与 open 等效的可见性属性。"),
      { ...title, initial: service ? "提示" : "空字符串" },
      str("aria-label", "弹层的无障碍名称，未设置时读取 title。"),
      bool("center", service ? "标题、正文和操作居中。" : "标题和底部操作栏居中。"),
      bool("modal", "显示背景遮罩。", true),
      bool("modal-penetrable", "modal 为 false 时允许交互穿过背景。"),
      bool("lock-scroll", "打开期间锁定页面滚动。", true),
      num("open-delay", "打开延时，单位毫秒。", 0),
      num("close-delay", "关闭延时，单位毫秒。", 0),
      num("z-index", "非模态弹窗的定位层级。", 2000),
      bool("destroy-on-close", "首次打开时创建面板内容，关闭后销毁并重置内置输入。外部传入的插槽节点由调用方管理。"),
      ...(!service ? [
        bool("append-to-body", "打开时把弹层挂载到 document.body，关闭后放回原位置。"),
        p("append-to", "string | HTMLElement", "指定挂载容器，优先于 append-to-body。可传选择器，也可用 JS 属性 appendTo 传入元素。"),
        str("custom-class", "对话框元素的附加类名。"),
        p("transition", "string | object", "传入过渡名称，none 关闭动画。对象可设 name、enterActiveClass、leaveActiveClass 和 duration。duration 可传毫秒数或 { enter, leave }。"),
      ] : []),
      p(
        "before-close",
        service ? "(action, instance, done) => void" : "(done: (cancel?: boolean) => void) => void",
        "调用 done() 继续关闭，done(true) 取消。可返回 Promise，等待期间忽略重复关闭请求。直接更新绑定值会跳过拦截，组件卸载后旧回调失效。",
      ),
      str("close-icon", "关闭图标。", "close"),
      num("header-aria-level", "标题的无障碍层级。", 2),
      ...["modal", "header", "body", "footer"].map((area) =>
        str(area + "-class", "面板或对应区域的附加类名。"),
      ),
      ...(drawer
        ? [
            bool("with-header", "显示标题和关闭按钮。", true),
            p("resizable", "boolean | { minSize?, maxSize? }", "拖动边缘或聚焦手柄后按方向键调整尺寸。Home 和 End 跳到边界，Shift 加快步进。对象内的范围优先于单独属性。", "false"),
            p("min-size", "number | string", "最小尺寸，支持像素和视口百分比。", "4px"),
            p("max-size", "number | string", "最大尺寸，支持像素和视口百分比。", "100%"),
          ]
        : [
            bool("draggable", "拖动标题栏移动面板。"),
            bool("overflow", "允许拖到窗口之外。"),
            bool("align-center", "垂直居中。"),
            str("top", "顶部距离。", "15vh"),
          ]),
      ...(service
        ? [
            tone,
            str("icon", "正文图标。"),
            str("custom-class", "附加面板类名。"),
            p("customStyle", "CSSStyleDeclaration", "服务选项，传入行内样式对象。"),
            bool("autofocus", "打开时聚焦输入框。", true),
            bool("round-button", "圆角操作按钮。"),
            str("button-size", "操作按钮尺寸。", "default"),
            bool("distinguish-cancel-and-close", "服务区分 cancel 与 close 结果。"),
            bool("close-on-hash-change", "URL 哈希改变时关闭。", true),
            bool("dangerously-use-html-string", "仅可用于受信任的固定 HTML 正文。"),
            p("appendTo", "string | HTMLElement", "服务挂载容器。", "document.body"),
            p("callback", "(action, instance) => void", "服务关闭后的动作回调。"),
            str("input-type", "输入框类型。设置为 textarea 时支持多行输入，回车换行，点击确定提交。", "text"),
            str("input-placeholder", "输入占位文字。"),
            str("input-value", "输入初始值。"),
            p("input-pattern", "RegExp | string", "提交前需要匹配的正则表达式。"),
            p("input-validator", "(value) => string | boolean", "返回错误文案或 false 阻止确认。"),
            str("input-error-message", "校验失败提示。"),
          ]
        : []),
      bool("show-confirm-button", "显示确认按钮。", true),
      bool("confirm-button-disabled", "禁用确认操作，同时阻止输入框按 Enter 提交。实例上可设置 confirmButtonDisabled。"),
      ...["confirm", "cancel"].flatMap((action) => [
        str(action + "-button-type", "按钮类型。"),
        str(action + "-button-class", "按钮类名。"),
        str(action + "-button-loading-icon", "异步操作时的图标名。", "loading"),
        bool(action + "-button-loading", "显示加载图标并禁用该按钮。可在 beforeClose 中通过实例设置。"),
      ]),
      ...(!drawer ? [bool("fullscreen", "弹窗铺满视口。")] : []),
      message,
      p("width", "number | string", "弹层宽度，数字按像素处理。", drawer ? "取 size" : service ? "420px" : "50%"),
      ...(drawer
        ? [
            p("size", "number | string", "抽屉宽度或纵向抽屉高度。支持像素和视口百分比。", "30%"),
            p("direction", "rtl | ltr | ttb | btt", "依次从右、左、上、下展开。", "rtl"),
          ]
        : []),
      bool("show-close", "显示右上角关闭按钮。", true),
      bool("close-on-click-modal", "点击遮罩执行取消。", true),
      bool("close-on-press-escape", "Escape 只作用于最上层，关闭此选项不会将按键传给下层弹窗。", true),
      bool("show-input", "显示输入框。"),
      str("placeholder", "输入提示。"),
      bool("show-cancel-button", "显示取消按钮。", true),
      ...actions,
    ],
    events: [
      update,
      event("open", "boolean", "面板打开前。"),
      event("open-auto-focus", "—", "打开时优先聚焦插槽中带 autofocus 的元素，随后触发。"),
      event("opened", "—", "弹层进入动画结束后触发。"),
      event("close-auto-focus", "—", "尝试将焦点还给打开弹层前的元素后触发。"),
      event("closed", "string", "关闭完成后触发，返回关闭原因。"),
      ...(drawer
        ? ["resize-start", "resize", "resize-end"].map((k) =>
            event(k, "number", "原生事件的 detail 为尺寸像素值，sourceEvent 为指针或键盘事件。Vue 回调接收 (event, size)，React 通过 event.detail 读取尺寸。"),
          )
        : []),
      event("before-close", "string", "通过组件请求关闭时触发，可 preventDefault() 阻止。"),
      event("close-error", "unknown", "异步 beforeClose 拒绝时保留弹窗，event.detail 为失败原因，可再次尝试关闭。"),
      event("confirm", "string", "点击确认，返回输入文本，可阻止关闭。"),
      event("cancel", "string", "取消操作，返回输入文本，可阻止关闭。"),
      event("close", "string", "关闭原因，如 close、cancel 或 confirm。"),
    ],
    methods: [
      method("show()", "打开弹层。"),
      method("close(action?)", "请求关闭，默认原因为 close。"),
      method("handleClose()", "通过关闭拦截器请求关闭。"),
      ...(!drawer ? [method("resetPosition()", "还原拖动前的位置。")] : []),
      ...(service
        ? [
            box,
            method(
              "messageBox.alert / confirm / prompt",
              "传入正文、标题与配置。确认时返回 confirm 或 { value, action }，取消时捕获 cancel 或 close。",
              "Promise",
            ),
            method("messageBox.close()", "关闭服务创建的弹窗。"),
          ]
        : []),
    ],
    slots: [body, slot(service ? "替换标题文字，保留右上角关闭按钮。" : "自定义标题。Vue 作用域参数包含 close、titleId 和 titleClass，可将 titleId 绑定到自定义标题。", "header"),
      slot("标题备用插槽，header 优先。", "title"), slot("替换整个底部操作栏。", "footer")],
  };
}
function toast(notification = false): Api {
  const fn = notification ? "notify" : "message";
  return {
    props: [
      model(
        "boolean",
        "控制一个浮层，关闭后可再次设为 true。多次调用服务可同时打开多个实例。",
        "未绑定时显示",
      ),
      title,
      p(
        "message",
        "string | Node | (() => string | Node)",
        "字符串可以直接写在标签上，节点和函数通过 JS 属性或服务传递。支持默认插槽。",
      ),
      p(
        "type",
        "primary | info | success | warning | error",
        "控制状态颜色和默认图标。",
        notification ? "无" : "info",
      ),
      num("duration", "自动关闭时间，单位毫秒。0 表示手动关闭。" +
        (notification ? "按 Delete 或 Backspace 暂停计时，按其他键继续，Esc 关闭。" : ""), notification ? 4500 : 3000),
      bool("show-close", "显示关闭按钮。", notification),
      bool("pause-on-hover", "悬停时暂停，移出后按剩余时间继续。", true),
      ...(notification
        ? [
            p(
              "position",
              "top-right | top-left | bottom-right | bottom-left",
              "固定在视口的指定角落。",
              "top-right",
            ),
            p(
              "progress",
              "boolean | NoticeProgress",
              "显示关闭倒计时。可配置 color（颜色、分段数组或函数）、strokeWidth、showText、format、striped 和 status。duration 为 0 时不显示。",
              "false",
            ),
          ]
        : [
            p(
              "placement",
              "top | bottom | top-left | top-right | bottom-left | bottom-right",
              "顶部、底部居中或四角。",
              "top",
            ),
            bool("plain", "使用白底或深色主题的面板底色。"),
            bool("grouping", "服务选项。合并同一容器和位置的相同文本、同一个节点或同一个渲染函数。合并后更新类型、重复次数并重新计时。"),
            num("repeat-num", "右上角合并次数，超过 1 时显示。", 1),
          ]),
      num(
        "offset",
        notification
          ? "在默认 16px 间距上增加的偏移量。"
          : "与视口边缘的最小距离。多条消息之间至少保留 16px，offset 不会逐条累加。",
        notification ? 0 : 16,
      ),
      str("icon", "状态图标名称。服务也可传 DOM 节点。"),
      str("close-icon", "关闭图标名称。服务也可传 DOM 节点。", "close"),
      str("custom-class", "为面板增加类名。服务同时为宿主加类，可用 ::part(panel) 修改样式。"),
      num("z-index", "定位层级，0 使用默认值。浏览器顶层浮层按打开顺序排列。", 0),
      bool(
        "dangerously-use-html-string",
        "仅可信的固定字符串可启用 HTML 解析，绝不能传入未清理的用户内容。",
      ),
      p(
        "appendTo",
        "string | HTMLElement",
        "服务选项。指定宿主挂载的选择器或元素，不改变视口定位。",
        "document.body",
      ),
      p("onClose", "(instance) => void", "服务选项。关闭时执行一次。"),
      p("onClick", "(event: MouseEvent) => void", "服务选项。点击正文时触发，点击关闭图标不触发。"),
    ],
    events: [visibility, update, close, event("click", "MouseEvent", "点击浮层正文。")],
    methods: [
      method("close()", "关闭当前实例并清理计时器，服务创建的实例会移出 DOM。"),
      method(
        fn + "(textOrOptions)",
        "传入字符串或选项对象，服务选项使用驼峰名称，例如 showClose 和 customClass。",
        notification ? "csdn-notification" : "csdn-message",
      ),
      ...["primary", "info", "success", "warning", "error"].map((type) =>
        method(
          fn + "." + type + "(textOrOptions)",
          "直接打开 " + type + " 类型的浮层。",
          notification ? "csdn-notification" : "csdn-message",
        ),
      ),
      method(fn + ".closeAll(type?)", "关闭此类浮层，传入 type 可只关闭指定状态。"),
      notification
        ? method("notify.updateOffsets(position?)", "重新测量指定角落的通知高度，按 16px 间距排列。默认更新右上角 top-right。")
        : method("message.closeAllByPlacement(placement)", "关闭指定位置的所有消息，其他位置的消息保持显示。"),
    ],
    slots: [body, slot("替代状态图标。", "icon"), slot("替代关闭图标。", "close-icon")],
  };
}
function floating(kind: "popconfirm" | "popover" | "tooltip"): Api {
  const confirm = kind === "popconfirm";
  return {
    props: [
      model("boolean", "浮层是否显示，也可写 v-model:visible。", "false"),
      confirm ? visible : { ...visible, description: "单向传入可见状态时仅由外部控制，点击和悬停不会自动更改。需要自动触发和回写时使用 v-model:visible。" },
      title,
      str("content", "浮层内容。"),
      p(
        "trigger",
        "hover | click | focus | contextmenu | string[]",
        "触发方式。",
        confirm ? "click" : "hover",
      ),
      p(
        "placement",
        "top | bottom | left | right，可加 -start / -end",
        "相对触发元素的位置。空间不足时尝试反向。",
        confirm ? "top" : "bottom",
      ),
      p("fallback-placements", "string[]", "首选方向放不下时尝试的方向。"),
      p("trigger-keys", "string[]", "切换浮层的键盘按键。", "Enter, Space, NumpadEnter"),
      num("offset", "距触发器的像素数。", "Tooltip 12，其他 9"),
      str("width", "内容宽度，数字表示像素。", "Tooltip 自适应，其他 150"),
      bool("show-arrow", "显示指向触发器的箭头。", true),
      num("arrow-offset", "箭头距面板边缘的额外留白。", 5),
      bool("virtual-triggering", "允许将组件外的元素用作触发器。"),
      p("virtual-ref", "HTMLElement | { getBoundingClientRect, contextElement? }", "开启虚拟触发后，通过 .virtualRef 指定参照对象。更换时自动解除旧事件。"),
      bool("focus-on-target", "悬停时将焦点移到触发元素。"),
      bool("persistent", "隐藏后保留面板 DOM。", kind === "popover"),
      ...(kind === "popover" ? [str("tabindex", "内容区域的键盘焦点顺序。", "0")] : []),
      bool("teleported", "浏览器支持时，将面板展示在顶层。", true),
      p("append-to", "string | HTMLElement", "指定浮层内容挂载容器。可传 CSS 选择器或元素。teleported 为 false 时留在组件内，关闭时归还插槽节点。"),
      p("popper-options", "object", "支持 placement 和 modifiers。offset 用 [横向偏移, 距离]，flip 可设置 enabled 和 fallbackPlacements，preventOverflow 与 arrow 可设置 padding。定位后调用 onFirstUpdate({ placement, elements })。"),
      str("transition", "none 关闭动画，zoom 使用缩放，fade 使用淡入淡出。"),
      str("popper-class", "面板的附加类名。"),
      p("popper-style", "string | object", "面板的行内 CSS 或驼峰样式对象。"),
      str("aria-label", "浮层的无障碍名称。"),
      bool("raw-content", "将可信的固定 content 解析为 HTML，不可用于未经处理的输入。"),
      bool("enterable", "鼠标可进入浮层。", true),
      num("show-after", "延时显示的毫秒数。", 0),
      num("hide-after", "延时隐藏的毫秒数。", 200),
      num("auto-close", "显示后自动关闭的毫秒数，0 不自动关闭。", 0),
      p("effect", "light | dark", "浮层主题。", "Tooltip 为 dark，其余为 light"),
      disabled,
      ...(confirm
        ? [
            ...actions,
            str("icon", "确认图标。", "warning"),
            str("icon-color", "图标颜色。"),
            bool("hide-icon", "隐藏图标。"),
            str("confirm-button-type", "确认按钮类型。", "primary"),
            str("cancel-button-type", "取消按钮类型。", "text"),
          ]
        : []),
    ],
    events: [
      visibility,
      ...[
        "before-show",
        "before-enter",
        "after-enter",
        "before-hide",
        "before-leave",
        "after-leave",
      ].map((name) => event(name, "—", "浮层显示或隐藏前后的生命周期。")),
      event("show", "—", "浮层展开。"),
      event("hide", "—", "浮层隐藏。"),
      ...(confirm ? [event("confirm", "—", "确认操作。"), event("cancel", "—", "取消操作。")] : []),
    ],
    methods: [
      method("show(event?)", "跳过显示延迟打开，传入的事件作为触发原因。"),
      method("hide(event?)", "跳过收起延迟关闭。"),
      method("onOpen(event?)", "打开浮层，与 show 相同。"),
      method("onClose(event?)", "关闭浮层，与 hide 相同。"),
      method("focus(options?)", "将焦点移到触发元素。"),
      method("focusContent(options?)", "打开浮层并聚焦内容区域。按 Escape 返回触发元素。"),
      method("updatePopper()", "重新定位。"),
      method("isFocusInsideContent()", "检查内容是否有焦点。", "boolean"),
      method("popperRef", "获取浮层元素。", "HTMLElement | null"),
      method("contentRef", "获取浮层内容容器。", "HTMLElement | null"),
    ],
    slots: [
      ...(confirm ? [slot("自定义底部按钮。Vue 通过 #actions=\"{ confirm, cancel }\" 将两个回调绑定到按钮的点击事件。", "actions")] : []),
      slot("未指定 reference 时作为触发元素。Popover 指定 reference 后作为正文。"),
      slot("触发元素。", "reference"),
      slot("替代 content 属性的复杂内容。", "content"),
    ],
  };
}
export const feedback: Record<string, Api> = {
  alert: {
    props: [
      title,
      tone,
      str("description", "详细说明。"),
      p("effect", "light | dark", "背景深浅。", "light"),
      bool("center", "内容居中。"),
      bool("show-icon", "显示状态图标。"),
      bool("closable", "显示关闭按钮。", true),
      str("close-text", "以自定义文字替代关闭图标。"),
    ],
    events: [event("close", "MouseEvent", "返回点击关闭按钮的原始事件。可调用 preventDefault() 保持显示。")],
    slots: [
      slot("自定义说明，优先于 description。"),
      slot("自定义标题。", "title"),
      slot("开启 show-icon 后替换状态图标。", "icon"),
    ],
  },
  dialog: modal(),
  drawer: modal(true),
  "message-box": modal(false, true),
  loading: {
    props: [
      model("boolean", "是否显示遮罩，调用 close() 时回写。", "true"),
      bool("loading", "是否加载中。设置为 false 显示原内容。", true),
      str("text", "加载提示。", "加载中"),
      bool("fullscreen", "让遮罩覆盖整个窗口。"),
      bool("lock", "锁定背景滚动。"),
      str("background", "遮罩背景色。"),
      str("custom-class", "自定义类名。"),
      str("spinner", "自定义旋转图标名称。"),
      str("svg", "传入 SVG 几何图形片段，支持 path、circle、ellipse、line、rect、polygon、polyline。事件、脚本和外部资源会被忽略。"),
      str("svg-view-box", "图形坐标系，服务选项名为 svgViewBox。", "0 0 50 50"),
      p("v-loading", "boolean", "给容器添加遮罩。HTML 使用项目的脚本绑定，Vue 从 csdn-ui/vue 导入 vLoading。支持 .body、.fullscreen 和 .lock 修饰符。"),
      ...["text", "spinner", "svg", "svg-view-box", "background", "custom-class"].map(name =>
        str("element-loading-" + name, "在使用 v-loading 的容器上设置遮罩的 " + name + " 属性。"),
      ),
      p("target", "string | HTMLElement", "服务作用的元素。", "document.body"),
      bool("body", "服务遮罩挂到 body，跟随目标移动。"),
      p("beforeClose", "() => boolean | void", "服务关闭前返回 false 可阻止关闭。"),
      p("closed", "() => void", "服务释放后执行。"),
    ],
    events: [
      update,
      close,
      event("before-close", "—", "可阻止关闭。"),
      event("closed", "—", "遮罩已关闭。"),
    ],
    methods: [
      method("close()", "关闭加载遮罩。"),
      method("setText(text)", "更新加载提示，可传入字符串或 DOM 节点。"),
      method(
        "loading(options?)",
        "创建加载遮罩。未指定目标时默认全屏，并复用现有全屏实例。",
        "csdn-loading",
      ),
    ],
    slots: [slot("加载时暂时禁止交互的内容。"), slot("替换加载动画。", "spinner")],
  },
  message: toast(),
  notification: toast(true),
  popconfirm: floating("popconfirm"),
  popover: floating("popover"),
  tooltip: floating("tooltip"),
};
