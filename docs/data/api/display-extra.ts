import { bool, disabled, event, method, num, p, size, slot, str, tone, type Api } from "./shared";

export function addDisplayDocs(api: Record<string, Api>) {
  const viewerProps = [
    num("scale", "初始缩放倍率。", 1),
    num("z-index", "预览层的层叠顺序。", 2000),
    bool("hide-on-click-modal", "单击预览遮罩时关闭。"),
    bool("close-on-press-escape", "允许按 Escape 关闭预览。", true),
    bool("show-progress", "在多图工具栏显示当前序号和总数。"),
  ];
  const viewerEvents = [
    event("show", "number", "打开预览时返回当前图片下标。"),
    event("rotate", "number", "返回旋转后的角度。"),
  ];
  const viewerSlots = [
    slot("自定义多图进度。Vue 接收 activeIndex 和 total，序号从 0 开始。", "progress"),
    slot("自定义操作栏。Vue 接收 activeIndex、total、prev、next、setActiveItem、reset 和 actions。调用 actions('zoomIn') 放大，actions('clockwise') 顺时针旋转。", "toolbar"),
    slot("预览图加载期间的占位内容。", "viewer-placeholder"),
    slot("预览图加载失败时的内容。Vue 接收 activeIndex 和 src。", "viewer-error"),
  ];
  const style = (key: string, target: string) => p(key, "string | object", target + "行内样式。");
  const valueStyle = style("value-style", "数值");
  const close = method("close()", "关闭图片预览。");
  const viewerKeys = ["initial-index", "infinite", "zoom-rate", "min-scale", "max-scale"];
  api.image.children = {
    "csdn-image-viewer": {
      props: [
        p("url-list", "string[]", "要预览的图片地址。挂载后自动显示。"),
        bool("teleported", "将预览浮层挂载到 document.body 下。关闭或卸载时自动移除并归还插槽内容。"),
        ...api.image.props.filter(row => viewerKeys.includes(row.name)),
        ...viewerProps,
      ],
      events: [...(api.image.events ?? []).filter(row => row.name !== "load"), ...viewerEvents],
      methods: [method("setActiveItem(index)", "切换到指定图片，下标从 0 开始。"), close],
      slots: [slot("预览附加内容。"), ...viewerSlots],
    },
  };
  api.image.props.push(
    bool("preview-teleported", "在 document.body 下显示图片预览，原始图片保持在当前位置。"),
    p("loading", "lazy | eager", "浏览器原生加载策略，优先于 lazy。"),
    str("scroll-container", "与 lazy 一起用，传入观察图片可见性的容器选择器。"),
    str("referrerpolicy", "图片请求的来源策略。"),
    p("crossorigin", "anonymous | use-credentials", "跨域图片请求凭据模式。"),
    ...viewerProps,
  );
  api.image.methods?.push(close);
  api.image.events = [...(api.image.events ?? []), ...viewerEvents];
  api.image.slots = [
    ...(api.image.slots ?? []),
    slot("等待图片加载时显示。", "placeholder"),
    slot("加载失败时优先显示的内容。", "error"),
    slot("替换整个预览区域。", "viewer"),
    ...viewerSlots,
  ];
  api.avatar.props.push(str("icon", "头像缺省图标。"), str("src-set", "原生 srcset 候选图片。"));
  api.avatar.children = {
    "csdn-avatar-group": {
      props: [
        ...api.avatar.props.filter(row => ["size", "shape"].includes(row.name)),
        bool("collapse-avatars", "折叠超出数量的头像，点击数字按钮切换展开状态。"),
        num("max-collapse-avatars", "折叠时保留的头像个数。", 1),
        bool("collapse-avatars-tooltip", "悬停或聚焦数量按钮时显示其余头像。按 Escape 关闭。"),
        p("effect", "light | dark", "折叠头像提示框主题。", "light"),
        str("placement", "提示框位置，支持 top、bottom、left、right 及 -start、-end 对齐方式。", "top"),
        str("popper-class", "提示框附加类名。外部样式可通过 ::part(tooltip) 指定。"),
        style("popper-style", "提示框"),
        str("collapse-class", "折叠按钮的类名。"), style("collapse-style", "折叠按钮"),
      ],
      slots: [slot("放置多个 csdn-avatar。")],
    },
  };
  api.badge.props.push(
    bool("hidden", "仅隐藏徽标，保留主体内容。"), bool("show-zero", "值为 0 时显示徽标。", true),
    p("offset", "[number, number]", "水平和垂直偏移，单位像素。", "[0, 0]"),
    style("badge-style", "徽标"), str("badge-class", "徽标类名。"),
  );
  api.badge.slots?.push(slot("自定义徽标内容。Vue 接收应用上限后的 value，如 99+。", "content"));
  api.card.props.push(style("body-style", "内容区"), str("header-class", "头部类名。"),
    str("body-class", "内容区类名。"), str("footer-class", "底部类名。"));
  api.tag.props.push(bool("disable-transitions", "禁用颜色过渡。"), bool("hit", "使用高亮边框。"),
    str("color", "自定义背景颜色。"));
  api.tag.events?.push(event("click", "MouseEvent", "点击标签正文。"));
  api.tag.children = {
    "csdn-check-tag": {
      props: [bool("checked", "标签选中状态，支持双向绑定。"), disabled, tone],
      events: [event("change", "boolean", "点击后返回新的选中状态。"),
        event("update:checked", "boolean", "回写 checked。")],
      slots: [slot("可选标签的文本或图标。")],
    },
  };
  api.statistic.props.push(valueStyle, p("formatter", "(value: number) => string | number", "自定义格式化函数。"));
  api.statistic.slots?.push(slot("自定义标题。", "title"));
  api.statistic.children = {
    "csdn-countdown": {
      props: [
        p("value", "number | Date", "截止时间，数字表示毫秒时间戳。"),
        str("format", "用 Y、M、D、H、m、s、S 表示年、月、日、时、分、秒和毫秒。方括号内的内容按原文显示。", "HH:mm:ss"),
        valueStyle, str("title", "标题。"), str("prefix", "前缀。"), str("suffix", "后缀。"),
      ],
      events: [event("change", "number", "剩余毫秒数变化。"), event("finish", "void", "倒计时结束。")],
      methods: [method("displayValue", "格式化后的剩余时间。", "string")],
      slots: api.statistic.slots,
    },
  };
  api.descriptions.props.push(bool("border", "显示单元格边框。"), str("extra", "标题旁的补充内容。"),
    str("label-width", "默认标签宽度。"));
  api.descriptions.slots?.push(slot("自定义标题。", "title"), slot("标题栏右侧操作。", "extra"));
  const item = api.descriptions.children!["csdn-descriptions-item"];
  item.props.push(num("span", "占用列数。", 1), num("rowspan", "占用行数。", 1),
    str("width", "单元格宽度。"), str("min-width", "单元格最小宽度。"), str("label-width", "本项标签宽度。"),
    str("align", "内容对齐方式。", "left"), str("label-align", "标签对齐方式，默认继承 align。"),
    str("class-name", "内容类名。"), str("label-class-name", "标签类名。"));
  item.slots?.push(slot("自定义标签。", "label"));
  api.empty.props.push(str("image", "空状态插图地址。"), num("image-size", "插图宽度，单位像素。", 100));
  api.empty.slots?.push(slot("替换空状态插图。", "image"), slot("自定义说明。", "description"),
    slot("自定义标题。", "title"));
  api.result.slots?.push(slot("自定义标题。", "title"), slot("自定义副标题。", "sub-title"));
  api.skeleton.props.push(num("count", "默认骨架重复次数。", 1),
    p("throttle", "number | { leading?, trailing?, initVal? }", "延迟显示的毫秒数，或分别设置显示、隐藏延迟与初始状态。", "0"));
  api.skeleton.children = {
    "csdn-skeleton-item": {
      props: [p("variant", "p | text | h1 | h3 | caption | button | image | circle | rect", "占位形状。", "text")],
    },
  };
  api.timeline.props.push(p("mode", "start | end | alternate | alternate-reverse", "时间轴与内容的排列方式。", "start"));
  const eventItem = api.timeline.children!["csdn-timeline-item"];
  eventItem.props.push(bool("hide-timestamp", "隐藏时间。"), bool("center", "垂直居中节点。"),
    p("placement", "top | bottom", "时间放在正文上方或下方。", "bottom"),
    size, str("icon", "节点图标。"), bool("hollow", "显示空心节点。"));
  eventItem.slots?.push(slot("自定义时间轴节点。", "dot"));
}
