# 数据展示

> 由 `pnpm run docs` 从 `docs/data/api` 和组件目录生成。请修改源数据后重新生成。

[全部 API](README.md) · [开发手册](../developer.md)

<a id="avatar"></a>

## 头像 Avatar

[文档示例](http://localhost:5173/examples/avatar.html) · [HTML](../examples/html/avatar.html) · [Vue](../examples/vue/avatar.vue) · [React](../examples/react/avatar.jsx)

### `csdn-avatar` · `CsdnAvatar`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `src` | `string` | `—` | 图片地址。 |
| `alt` | `string` | `—` | 图片替代文本。 |
| `fit` | `cover \| contain \| fill \| none \| scale-down` | `cover` | 图片适配方式。 |
| `lazy` | `boolean` | `false` | 浏览器延迟加载。 |
| `size` | `number \| small \| large` | `40` | 边长，以 px 为单位。small 为 24，large 为 56。 |
| `shape` | `circle \| square` | `circle` | 头像形状。 |
| `icon` | `string` | `—` | 头像缺省图标。 |
| `src-set` | `string` | `—` | 原生 srcset 候选图片。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `load` | `string` | 加载成功的图片地址。 |
| `error` | `Event` | 图片加载失败时返回原始错误事件。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 未提供图片或加载失败时显示。若设置 icon，则优先显示图标。 |

### `csdn-avatar-group` · `CsdnAvatarGroup`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `size` | `number \| small \| large` | `40` | 边长，以 px 为单位。small 为 24，large 为 56。 |
| `shape` | `circle \| square` | `circle` | 头像形状。 |
| `collapse-avatars` | `boolean` | `false` | 折叠超出数量的头像，点击数字按钮切换展开状态。 |
| `max-collapse-avatars` | `number` | `1` | 折叠时保留的头像个数。 |
| `collapse-avatars-tooltip` | `boolean` | `false` | 悬停或聚焦数量按钮时显示其余头像。按 Escape 关闭。 |
| `effect` | `light \| dark` | `light` | 折叠头像提示框主题。 |
| `placement` | `string` | `top` | 提示框位置，支持 top、bottom、left、right 及 -start、-end 对齐方式。 |
| `popper-class` | `string` | `—` | 提示框附加类名。外部样式可通过 ::part(tooltip) 指定。 |
| `popper-style` | `string \| object` | `—` | 提示框行内样式。 |
| `collapse-class` | `string` | `—` | 折叠按钮的类名。 |
| `collapse-style` | `string \| object` | `—` | 折叠按钮行内样式。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 放置多个 csdn-avatar。 |

<a id="badge"></a>

## 徽章 Badge

[文档示例](http://localhost:5173/examples/badge.html) · [HTML](../examples/html/badge.html) · [Vue](../examples/vue/badge.vue) · [React](../examples/react/badge.jsx)

### `csdn-badge` · `CsdnBadge`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `number \| string` | `—` | 角标内容。 |
| `max` | `number` | `不限` | 超过上限显示上限加 +。 |
| `is-dot` | `boolean` | `false` | 仅显示圆点。 |
| `hide` | `boolean` | `false` | 隐藏角标。 |
| `type` | `primary \| success \| warning \| danger \| info` | `danger` | 语义颜色。 |
| `color` | `string` | `—` | 自定义角标颜色，优先于 type。 |
| `hidden` | `boolean` | `false` | 仅隐藏徽标，保留主体内容。 |
| `show-zero` | `boolean` | `true` | 值为 0 时显示徽标。 |
| `offset` | `[number, number]` | `[0, 0]` | 水平和垂直偏移，单位像素。 |
| `badge-style` | `string \| object` | `—` | 徽标行内样式。 |
| `badge-class` | `string` | `—` | 徽标类名。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 需要角标的元素。 |
| `content` | 自定义徽标内容。Vue 接收应用上限后的 value，如 99+。 |

<a id="calendar"></a>

## 日历 Calendar

[文档示例](http://localhost:5173/examples/calendar.html) · [HTML](../examples/html/calendar.html) · [Vue](../examples/vue/calendar.vue) · [React](../examples/react/calendar.jsx)

### `csdn-calendar` · `CsdnCalendar`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| Date` | `今天` | 输入日期或 Date 对象，选中后返回 YYYY-MM-DD 字符串。 |
| `value / model-value` | `string \| Date` | `今天` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `min` | `string` | `—` | 最早可选日期。 |
| `max` | `string` | `—` | 最晚可选日期。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `range` | `[Date, Date]` | `—` | 日历显示的起始与结束日期。 |
| `date-cell` | `({ data }) => string \| Node` | `—` | 自定义单元格。data 含 type、isSelected、day 和 date。 |
| `formatter` | `(value, type) => string` | `—` | 定制年、月标题，type 为 year 或 month。 |
| `controller-type` | `string` | `button` | 选择年月的方式，可用 select 或 button。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| Date` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| Date` | 值更新时触发。 |
| `change` | `string \| Date` | 选定或确认修改时触发。 |
| `select` | `string` | 点击日期后返回选中日期。 |
| `panel-change` | `string` | 切月或回到今天时返回面板日期。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `selectDate(key)` | `void` | 使用 prev-month、next-month 切月，prev-year、next-year 切年，today 回到今天。 |
| `selectedDay` | `Date` | 当前选中日期。 |
| `pickDay(date)` | `void` | 传入日期或日期字符串选中某天。 |
| `calculateValidatedDateRange(start, end)` | `[Date, Date][]` | 将同月或相邻月份的日期区间补全为周并分段。 |

| 插槽 | 说明 |
| --- | --- |
| `YYYY-MM-DD` | 指定日期的附加内容，例如 slot="2026-05-08"。 |
| `header` | Vue 用 #header="{ date }" 获取当前年月文字并自定义日历头部。 |
| `date-cell` | Vue 使用 #date-cell，React 使用 renderDateCell。日历单元格。data 包含 date、day、type 和 isSelected。 |

<a id="card"></a>

## 卡片 Card

[文档示例](http://localhost:5173/examples/card.html) · [HTML](../examples/html/card.html) · [Vue](../examples/vue/card.vue) · [React](../examples/react/card.jsx)

### `csdn-card` · `CsdnCard`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `header` | `string` | `—` | 头部标题。 |
| `footer` | `string` | `—` | 底部文本。 |
| `shadow` | `always \| hover \| never` | `always` | 阴影显示时机。 |
| `body-style` | `string \| object` | `—` | 内容区行内样式。 |
| `header-class` | `string` | `—` | 头部类名。 |
| `body-class` | `string` | `—` | 内容区类名。 |
| `footer-class` | `string` | `—` | 底部类名。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 卡片内容，body-style 可传样式字符串、对象或按顺序合并的数组。 |
| `header` | 自定义头部。 |
| `footer` | 自定义底部。 |

<a id="carousel"></a>

## 走马灯 Carousel

[文档示例](http://localhost:5173/examples/carousel.html) · [HTML](../examples/html/carousel.html) · [Vue](../examples/vue/carousel.vue) · [React](../examples/react/carousel.jsx)

### `csdn-carousel` · `CsdnCarousel`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `number \| string` | `0` | 按索引或名称指定当前项，切换回写从 0 开始的索引。 |
| `value / model-value` | `number \| string` | `0` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `height` | `string` | `220px` | 轮播区域高度。 |
| `show-indicators` | `boolean` | `true` | 显示指示器。 |
| `show-arrow` | `boolean` | `true` | 显示切换箭头。 |
| `autoplay` | `boolean` | `true` | 自动切换，悬停时暂停。 |
| `interval` | `number` | `3000` | 自动切换间隔，最短 300ms。 |
| `loop` | `boolean` | `true` | 到边界后循环。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `initial-index` | `number` | `0` | 初始下标。 |
| `trigger` | `string` | `hover` | 指示器触发方式 hover 或 click。 |
| `indicator-position` | `string` | `—` | outside 外置指示器，none 隐藏。 |
| `arrow` | `string` | `always` | always、hover 或 never。 |
| `type` | `string` | `—` | 设为 card 显示相邻项。 |
| `card-scale` | `number` | `0.83` | 卡片侧边缩放。 |
| `direction` | `string` | `—` | 设为 vertical 时纵向排列指示器。 |
| `pause-on-hover` | `boolean` | `true` | 悬停暂停。 |
| `motion-blur` | `boolean` | `false` | 切换时使用模糊过渡。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `number \| string` | 交互产生新值，v-model 据此回写。 |
| `input` | `number \| string` | 值更新时触发。 |
| `change` | `number \| string` | 选定或确认修改时触发。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `prev()` | `void` | 上一张。 |
| `next()` | `void` | 下一张。 |
| `setActiveItem(indexOrName)` | `void` | 按索引或名称切换。 |
| `activeIndex` | `number` | 当前幻灯片下标。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 每个直接子元素是一张幻灯片。 |

### `csdn-carousel-item` · `CsdnCarouselItem`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name` | `string` | `下标字符串` | 面板标识。 |
| `label` | `string` | `—` | 指示器文字。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 主体内容。 |

<a id="collapse"></a>

## 折叠面板 Collapse

[文档示例](http://localhost:5173/examples/collapse.html) · [HTML](../examples/html/collapse.html) · [Vue](../examples/vue/collapse.vue) · [React](../examples/react/collapse.jsx)

### `csdn-collapse` · `CsdnCollapse`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| string[]` | `空` | 展开的面板名数组，手风琴模式使用单个名称。 |
| `value / model-value` | `string \| string[]` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `icon-position` | `string` | `right` | 设为 left 时将图标放到左侧。 |
| `expand-icon` | `string` | `—` | 展开操作的图标。 |
| `collapse-icon` | `string` | `—` | 收起操作的图标。 |
| `accordion` | `boolean` | `false` | 只允许展开一项。 |
| `active-name` | `string` | `—` | 指定当前面板名，可改用 v-model。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `expand-icon-position` | `string` | `—` | 展开图标位置，支持 left、right。 |
| `icon` | `string` | `—` | 统一展开或收起图标。 |
| `before-collapse` | `(name) => boolean \| Promise` | `—` | 返回 false 或拒绝 Promise 可拦截切换。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| string[]` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| string[]` | 值更新时触发。 |
| `change` | `string \| string[]` | 选定或确认修改时触发。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `activeNames` | `Key[]` | 当前展开项的名称。 |
| `setActiveNames(names)` | `void` | 设置展开项。 |
| `isActive(name)` | `boolean` | 判断指定项是否展开。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 添加 csdn-collapse-item 面板。 |

### `csdn-collapse-item` · `CsdnCollapseItem`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name` | `string` | `下标字符串` | 面板标识。 |
| `title` | `string` | `—` | 标题文字。 |
| `label` | `string` | `—` | 优先于 title 的标题。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `isActive` | `boolean` | 本项是否展开。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 主体内容。 |
| `title` | 面板标题。Vue 接收展开状态 isActive。 |
| `icon` | 展开图标。Vue 接收 isActive。 |

<a id="descriptions"></a>

## 描述列表 Descriptions

[文档示例](http://localhost:5173/examples/descriptions.html) · [HTML](../examples/html/descriptions.html) · [Vue](../examples/vue/descriptions.vue) · [React](../examples/react/descriptions.jsx)

### `csdn-descriptions` · `CsdnDescriptions`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `—` | 标题文字。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `direction` | `string` | `—` | 设为 vertical 时文字在内容上面。 |
| `column` | `number` | `3` | 每行排列的项目数。跨行项目保留占位，最后一项填满本行剩余列。 |
| `border` | `boolean` | `false` | 显示单元格边框。 |
| `extra` | `string` | `—` | 标题旁的补充内容。 |
| `label-width` | `string` | `—` | 默认标签宽度。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 放入 csdn-descriptions-item。 |
| `title` | 自定义标题。 |
| `extra` | 标题栏右侧操作。 |

### `csdn-descriptions-item` · `CsdnDescriptionsItem`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | `—` | 项目名称。 |
| `span` | `number` | `1` | 占用列数。 |
| `rowspan` | `number` | `1` | 占用行数。 |
| `width` | `string` | `—` | 单元格宽度。 |
| `min-width` | `string` | `—` | 单元格最小宽度。 |
| `label-width` | `string` | `—` | 本项标签宽度。 |
| `align` | `string` | `left` | 内容对齐方式。 |
| `label-align` | `string` | `—` | 标签对齐方式，默认继承 align。 |
| `class-name` | `string` | `—` | 内容类名。 |
| `label-class-name` | `string` | `—` | 标签类名。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 项目的值。 |
| `label` | 自定义标签。 |

<a id="empty"></a>

## 空状态 Empty

[文档示例](http://localhost:5173/examples/empty.html) · [HTML](../examples/html/empty.html) · [Vue](../examples/vue/empty.vue) · [React](../examples/react/empty.jsx)

### `csdn-empty` · `CsdnEmpty`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `—` | 标题文字。 |
| `description` | `string` | `暂无数据` | 说明文本，优先于 sub-title。 |
| `sub-title` | `string` | `—` | 补充说明。 |
| `image` | `string` | `—` | 空状态插图地址。 |
| `image-size` | `number` | `100` | 插图宽度，单位像素。 |

| 插槽 | 说明 |
| --- | --- |
| `icon` | 自定义图标或插图。 |
| `默认` | 主体内容。 |
| `extra` | 操作按钮或链接。 |
| `image` | 替换空状态插图。 |
| `description` | 自定义说明。 |
| `title` | 自定义标题。 |

<a id="image"></a>

## 图片 Image

[文档示例](http://localhost:5173/examples/image.html) · [HTML](../examples/html/image.html) · [Vue](../examples/vue/image.vue) · [React](../examples/react/image.jsx)

### `csdn-image` · `CsdnImage`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `src` | `string` | `—` | 图片地址。 |
| `alt` | `string` | `—` | 图片替代文本。 |
| `fit` | `cover \| contain \| fill \| none \| scale-down` | `cover` | 图片适配方式。 |
| `lazy` | `boolean` | `false` | 浏览器延迟加载。 |
| `preview` | `boolean` | `false` | 点击打开预览，默认按 Escape 或关闭按钮退出。 |
| `preview-src-list` | `string[]` | `—` | 预览图片地址数组，支持切换和缩放。 |
| `initial-index` | `number` | `0` | 首次预览的下标。 |
| `infinite` | `boolean` | `true` | 允许循环切换图片。 |
| `zoom-rate` | `number` | `1.2` | 缩放倍率。 |
| `min-scale` | `number` | `0.2` | 最小缩放。 |
| `max-scale` | `number` | `7` | 最大缩放。 |
| `preview-teleported` | `boolean` | `false` | 在 document.body 下显示图片预览，原始图片保持在当前位置。 |
| `loading` | `lazy \| eager` | `—` | 浏览器原生加载策略，优先于 lazy。 |
| `scroll-container` | `string` | `—` | 与 lazy 一起用，传入观察图片可见性的容器选择器。 |
| `referrerpolicy` | `string` | `—` | 图片请求的来源策略。 |
| `crossorigin` | `anonymous \| use-credentials` | `—` | 跨域图片请求凭据模式。 |
| `scale` | `number` | `1` | 初始缩放倍率。 |
| `z-index` | `number` | `2000` | 预览层的层叠顺序。 |
| `hide-on-click-modal` | `boolean` | `false` | 单击预览遮罩时关闭。 |
| `close-on-press-escape` | `boolean` | `true` | 允许按 Escape 关闭预览。 |
| `show-progress` | `boolean` | `false` | 在多图工具栏显示当前序号和总数。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `load` | `string` | 加载成功的图片地址。 |
| `error` | `string` | 加载失败的图片地址。 |
| `switch` | `number` | 切换预览图片。 |
| `close` | `void` | 关闭预览。 |
| `show` | `number` | 打开预览时返回当前图片下标。 |
| `rotate` | `number` | 返回旋转后的角度。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `openPreview()` | `void` | 手动打开当前图片的预览。 |
| `showPreview()` | `void` | 打开预览。 |
| `setActiveItem(index)` | `void` | 切换预览图片，下标从 0 开始。 |
| `close()` | `void` | 关闭图片预览。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 未提供图片或加载失败时的替代内容。 |
| `placeholder` | 等待图片加载时显示。 |
| `error` | 加载失败时优先显示的内容。 |
| `viewer` | 替换整个预览区域。 |
| `progress` | 自定义多图进度。Vue 接收 activeIndex 和 total，序号从 0 开始。 |
| `toolbar` | 自定义操作栏。Vue 接收 activeIndex、total、prev、next、setActiveItem、reset 和 actions。调用 actions('zoomIn') 放大，actions('clockwise') 顺时针旋转。 |
| `viewer-placeholder` | 预览图加载期间的占位内容。 |
| `viewer-error` | 预览图加载失败时的内容。Vue 接收 activeIndex 和 src。 |

### `csdn-image-viewer` · `CsdnImageViewer`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `url-list` | `string[]` | `—` | 要预览的图片地址。挂载后自动显示。 |
| `teleported` | `boolean` | `false` | 将预览浮层挂载到 document.body 下。关闭或卸载时自动移除并归还插槽内容。 |
| `initial-index` | `number` | `0` | 首次预览的下标。 |
| `infinite` | `boolean` | `true` | 允许循环切换图片。 |
| `zoom-rate` | `number` | `1.2` | 缩放倍率。 |
| `min-scale` | `number` | `0.2` | 最小缩放。 |
| `max-scale` | `number` | `7` | 最大缩放。 |
| `scale` | `number` | `1` | 初始缩放倍率。 |
| `z-index` | `number` | `2000` | 预览层的层叠顺序。 |
| `hide-on-click-modal` | `boolean` | `false` | 单击预览遮罩时关闭。 |
| `close-on-press-escape` | `boolean` | `true` | 允许按 Escape 关闭预览。 |
| `show-progress` | `boolean` | `false` | 在多图工具栏显示当前序号和总数。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `error` | `string` | 加载失败的图片地址。 |
| `switch` | `number` | 切换预览图片。 |
| `close` | `void` | 关闭预览。 |
| `show` | `number` | 打开预览时返回当前图片下标。 |
| `rotate` | `number` | 返回旋转后的角度。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `setActiveItem(index)` | `void` | 切换到指定图片，下标从 0 开始。 |
| `close()` | `void` | 关闭图片预览。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 预览附加内容。 |
| `progress` | 自定义多图进度。Vue 接收 activeIndex 和 total，序号从 0 开始。 |
| `toolbar` | 自定义操作栏。Vue 接收 activeIndex、total、prev、next、setActiveItem、reset 和 actions。调用 actions('zoomIn') 放大，actions('clockwise') 顺时针旋转。 |
| `viewer-placeholder` | 预览图加载期间的占位内容。 |
| `viewer-error` | 预览图加载失败时的内容。Vue 接收 activeIndex 和 src。 |

<a id="infinite-scroll"></a>

## 无限滚动 Infinite Scroll

[文档示例](http://localhost:5173/examples/infinite-scroll.html) · [HTML](../examples/html/infinite-scroll.html) · [Vue](../examples/vue/infinite-scroll.vue) · [React](../examples/react/infinite-scroll.jsx)

### `csdn-infinite-scroll` · `CsdnInfiniteScroll`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `height` | `string` | `200px` | 滚动容器高度。 |
| `immediate` | `boolean` | `true` | 首次显示时内容不足一屏则触发 load。追加内容后仍未出现滚动条时继续加载，内容高度不变时停止。 |
| `distance` | `number` | `0` | 向下滚动到距底部多少 px 时触发。 |
| `delay` | `number` | `200` | 两次触发的最小间隔，单位 ms。 |
| `disabled` | `boolean` | `false` | 暂停触发 load。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `load` | `—` | 首屏未满或向下滚动接近底部时触发。请求中或没有更多数据时可用 disabled 暂停加载。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 滚动列表，可动态追加。 |

<a id="pagination"></a>

## 分页 Pagination

[文档示例](http://localhost:5173/examples/pagination.html) · [HTML](../examples/html/pagination.html) · [Vue](../examples/vue/pagination.vue) · [React](../examples/react/pagination.jsx)

### `csdn-pagination` · `CsdnPagination`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `number` | `1` | 当前页码，从 1 开始。 |
| `value / model-value` | `number` | `1` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `current-page` | `number` | `1` | 当前页码，v-model:current-page 可单独回写。 |
| `default-current-page` | `number` | `1` | 未绑定当前页码时的初始页。 |
| `default-page-size` | `number` | `10` | 未绑定每页容量时的初始值。 |
| `background` | `boolean` | `false` | 显示分页按钮底色。 |
| `small` | `boolean` | `false` | 兼容小尺寸，推荐使用 size。 |
| `prev-text` | `string` | `—` | 上一页文字，优先于图标。 |
| `next-text` | `string` | `—` | 下一页文字，优先于图标。 |
| `prev-icon` | `string` | `arrow-left` | 上一页图标。 |
| `next-icon` | `string` | `arrow-right` | 下一页图标。 |
| `popper-class` | `string` | `—` | 页容量选择面板的附加类名。 |
| `popper-style` | `string \| object` | `—` | 页容量选择面板的样式。 |
| `teleported` | `boolean` | `true` | 允许页容量选择面板移出分页器，关闭时在选择器内部显示。 |
| `append-size-to` | `string \| Element` | `—` | 页容量面板的挂载容器。可传 CSS 选择器或 DOM 元素，需启用 teleported 且 layout 包含 sizes。 |
| `page-size` | `number` | `10` | 每页条数，支持 v-model:page-size。 |
| `total` | `number` | `0` | 总记录数。 |
| `pager-count` | `number` | `7` | 最多显示的数字按钮数量，取 5 至 21 的奇数。 |
| `hide-on-single-page` | `boolean` | `false` | 仅一页时隐藏分页器。 |
| `page-count` | `number` | `自动计算` | 直接指定页数，优先于 total。 |
| `page-sizes` | `number[]` | `[10, 20, 30, 40, 50, 100]` | 可选的每页条数。 |
| `layout` | `string` | `prev,pager,next,jumper,->,total` | 用逗号组合 total、sizes、prev、pager、next、jumper、slot。-> 将后续内容靠右排列。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `number` | 交互产生新值，v-model 据此回写。 |
| `input` | `number` | 值更新时触发。 |
| `change` | `number` | 选定或确认修改时触发。 |
| `current-change` | `number` | 页码更新。 |
| `size-change` | `number` | 调整每页条数时保留页码，超出总页数时切换到最后一页。 |
| `prev-click` | `number` | 点击上一页后返回新页码。 |
| `next-click` | `number` | 点击下一页后返回新页码。 |
| `update:current-page` | `number` | 当前页码回写。 |
| `update:page-size` | `number` | 每页容量回写。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 在 layout 的 slot 位置展示自定义内容。 |

<a id="progress"></a>

## 进度条 Progress

[文档示例](http://localhost:5173/examples/progress.html) · [HTML](../examples/html/progress.html) · [Vue](../examples/vue/progress.vue) · [React](../examples/react/progress.jsx)

### `csdn-progress` · `CsdnProgress`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `percentage` | `number` | `0` | 百分比，限制在 0 至 100。 |
| `type` | `line \| circle \| dashboard` | `line` | 进度条形态。 |
| `status` | `success \| warning \| exception` | `—` | 状态色。 |
| `color` | `string \| {color,percentage}[] \| Function` | `—` | 自定义颜色、分段阈值或颜色函数，优先于状态。 |
| `indeterminate` | `boolean` | `false` | 未知进度，持续滚动或旋转。 |
| `duration` | `number` | `3` | 滚动及条纹动画的周期，单位秒。 |
| `stroke-linecap` | `butt \| round \| square` | `round` | 环形进度条两端的形状。 |
| `format` | `(percentage: number) => string` | `—` | 通过 JS 属性设置显示文本的格式。 |
| `stroke-width` | `number` | `直线 8，圆形 7` | 线宽，单位 px。 |
| `width` | `number` | `122` | 环形或仪表盘宽度。 |
| `striped-flow` | `boolean` | `false` | 让条纹持续移动。 |
| `striped` | `boolean` | `false` | 直线进度条显示斜纹。 |
| `show-text` | `boolean` | `true` | 显示百分比文字。 |
| `text-inside` | `boolean` | `false` | 将百分比放在直线进度条内。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 替换直线、环形或仪表盘的进度文本。Vue 通过 #default="{ percentage }" 获取当前百分比。 |

<a id="result"></a>

## 结果 Result

[文档示例](http://localhost:5173/examples/result.html) · [HTML](../examples/html/result.html) · [Vue](../examples/vue/result.vue) · [React](../examples/react/result.jsx)

### `csdn-result` · `CsdnResult`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `—` | 标题文字。 |
| `description` | `string` | `—` | 说明文本，优先于 sub-title。 |
| `sub-title` | `string` | `—` | 补充说明。 |
| `icon` | `success \| warning \| error \| info` | `info` | 结果图标和颜色。 |

| 插槽 | 说明 |
| --- | --- |
| `icon` | 自定义图标或插图。 |
| `默认` | 主体内容。 |
| `extra` | 操作按钮或链接。 |
| `title` | 自定义标题。 |
| `sub-title` | 自定义副标题。 |

<a id="skeleton"></a>

## 骨架屏 Skeleton

[文档示例](http://localhost:5173/examples/skeleton.html) · [HTML](../examples/html/skeleton.html) · [Vue](../examples/vue/skeleton.vue) · [React](../examples/react/skeleton.jsx)

### `csdn-skeleton` · `CsdnSkeleton`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `loading` | `boolean` | `true` | 为 false 时显示真实内容。 |
| `rows` | `number` | `3` | 正文行数，另含一行标题。 |
| `animated` | `boolean` | `false` | 默认骨架的渐变动画。 |
| `count` | `number` | `1` | 默认骨架重复次数。 |
| `throttle` | `number \| { leading?, trailing?, initVal? }` | `0` | 延迟显示的毫秒数，或分别设置显示、隐藏延迟与初始状态。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 加载结束后的内容。 |
| `template` | 自定义骨架。Vue 按 count 重复渲染，接收从 0 开始的 index。 |

### `csdn-skeleton-item` · `CsdnSkeletonItem`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `variant` | `p \| text \| h1 \| h3 \| caption \| button \| image \| circle \| rect` | `text` | 占位形状。 |

<a id="table"></a>

## 表格 Table

[文档示例](http://localhost:5173/examples/table.html) · [HTML](../examples/html/table.html) · [Vue](../examples/vue/table.vue) · [React](../examples/react/table.jsx)

### `csdn-table` · `CsdnTable`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `Row[]` | `[]` | 选中行。请传入来自 data 的原始行对象，需配置 selection 列。 |
| `data` | `object[]` | `[]` | 数据源。可通过 :data 或元素的 data 属性传入对象数组。 |
| `columns` | `Column[]` | `自动推断` | 列定义优先于子标签。使用列插槽时请省略 columns。通过 children 嵌套列可生成分组表头。字段支持 prop、dataKey 或 key，表头支持 label 或 title。支持 formatter(row, column, value, index)、cellRenderer、selectable(row, index)、filters、filteredValue、filterMethod、sortMethod、sortBy、sortOrders、renderHeader 和 renderExpanded。虚拟列还可用 headerCellRenderer 返回表头内容。 |
| `selection` | `Row[]` | `[]` | 通过 :selection 或 .selection 控制选中行。 |
| `height` | `number` | `自适应` | 视口最大高度，单位 px。 |
| `row-height` | `number` | `42` | 行高，最小 24px。 |
| `max-height` | `number` | `—` | 最大高度，单位 px。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `show-header` | `boolean` | `true` | 显示表头。 |
| `current-row-key` | `string` | `—` | 按 row-key 指定当前行。 |
| `filter-text` | `string` | `—` | 过滤单元格原始值，树形结构保留匹配行的父路径。 |
| `default-sort` | `{ prop, order }` | `—` | 首屏排序，order 为 ascending 或 descending。 |
| `row-class-name` | `string \| ({ row, rowIndex }) => string` | `—` | 数据行类名。 |
| `cell-class-name` | `string \| ({ row, rowIndex, column, columnIndex }) => string` | `—` | 单元格类名。 |
| `row-style` | `object \| function` | `—` | 行样式或返回样式对象的行回调。 |
| `cell-style` | `object \| function` | `—` | 单元格样式或返回样式对象的单元格回调。 |
| `header-row-class-name` | `string \| function` | `—` | 表头行类名或接收 { row, rowIndex } 的函数。 |
| `header-cell-class-name` | `string \| function` | `—` | 表头单元格类名，回调参数还包括 column 和 columnIndex。 |
| `header-row-style` | `object \| function` | `—` | 表头行样式。 |
| `header-cell-style` | `object \| function` | `—` | 表头单元格样式。 |
| `allow-drag-last-column` | `boolean` | `true` | 允许拖动末列右边界调整宽度，需开启 border。 |
| `lazy` | `boolean` | `false` | 首次展开带有 hasChildren 标记的行时请求子行，字段名可用 tree-props.hasChildren 指定。 |
| `load` | `(row, treeNode, resolve) => void \| Promise<Row[]>` | `—` | 用 resolve(children) 提交子行，也可直接返回子行数组或 Promise。失败后可再次展开重试。 |
| `show-summary` | `boolean` | `false` | 在表尾显示可见行的数值合计。 |
| `sum-text` | `string` | `合计` | 合计首列文字。 |
| `summary-method` | `({ columns, data }) => unknown[]` | `—` | 按列返回自定义合计值。 |
| `span-method` | `(context) => [rowspan, colspan] \| object` | `—` | 按行列索引合并单元格，返回 0 时跳过被覆盖位置。 |
| `row-expandable` | `(row, index) => boolean` | `—` | 决定行能否展开。 |
| `tooltip-formatter` | `({ row, column, cellValue }) => string` | `—` | 定制悬浮提示文本。 |
| `table-layout` | `fixed \| auto` | `fixed` | 表格列宽布局。 |
| `fit` | `boolean` | `true` | 将列宽铺满表格容器。关闭后优先按各列指定宽度之和显示，未提供完整列宽时由浏览器按内容布局。 |
| `preserve-expanded-content` | `boolean` | `false` | 折叠时保留展开行的 DOM 和输入状态。建议同时指定唯一的 row-key。 |
| `scrollbar-always-on` | `boolean` | `false` | 始终为滚动条预留区域。 |
| `scrollbar-tabindex` | `number` | `—` | 表格滚动区域的键盘焦点顺序。 |
| `show-overflow-tooltip` | `boolean \| object` | `—` | 鼠标移到被截断的单元格时显示完整内容，可传入提示配置。 |
| `tooltip-effect` | `dark \| light` | `dark` | 溢出提示的配色。 |
| `tooltip-options` | `object` | `—` | 可设置 placement、offset、effect、popperClass、popperStyle、showAfter、hideAfter、enterable。列上的同名选项优先。 |
| `append-filter-panel-to` | `string` | `—` | 筛选面板挂载目标的 CSS 选择器。省略时挂载到表格内部。 |
| `flexible` | `boolean` | `false` | 使表格所在的父容器允许收窄，避免在弹性布局中撑宽页面。 |
| `native-scrollbar` | `boolean` | `false` | 采用系统默认滚动条样式。 |
| `highlight-current-row` | `boolean` | `false` | 点击时高亮当前行。 |
| `stripe` | `boolean` | `false` | 交替行底色。 |
| `border` | `boolean` | `false` | 显示单元格边框。 |
| `empty-text` | `string` | `暂无数据` | 无数据时的提示。 |
| `row-key` | `string \| (row) => Key` | `id` | 行标识字段路径或取键函数。 |
| `tree-props` | `{ children?, checkStrictly? }` | `—` | 指定子行字段和父子选择是否独立。 |
| `default-expand-all` | `boolean` | `false` | 默认展开子行。 |
| `expand-row-keys` | `Key[]` | `—` | 默认展开的行键。 |
| `indent` | `number` | `16` | 子行缩进像素。 |
| `select-on-indeterminate` | `boolean` | `true` | 半选时点击表头全选。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `selection-change` | `Row[]` | 勾选行或全选时回写 v-model。 |
| `sort-change` | `{ prop, order }` | 排序字段与方向。 |
| `row-click` | `Row` | 被点击的行对象。 |
| `load-error` | `{ row, error }` | 异步加载子行失败。 |
| `header-dragend` | `{ newWidth, oldWidth, column, event }` | 拖动列边界或使用方向键完成调宽。 |
| `filter-change` | `Record<string, unknown[]>` | 列筛选改变时返回该列标识和选择值。 |
| `cell-click` | `{ row, column, rowIndex, columnIndex, cell, event }` | 单元格交互。 |
| `cell-dblclick` | `{ row, column, rowIndex, columnIndex, cell, event }` | 单元格交互。 |
| `cell-contextmenu` | `{ row, column, rowIndex, columnIndex, cell, event }` | 单元格交互。 |
| `cell-mouse-enter` | `{ row, column, rowIndex, columnIndex, cell, event }` | 单元格交互。 |
| `cell-mouse-leave` | `{ row, column, rowIndex, columnIndex, cell, event }` | 单元格交互。 |
| `row-dblclick` | `{ row, event }` | 表格行交互。 |
| `row-contextmenu` | `{ row, event }` | 表格行交互。 |
| `header-click` | `{ column, event }` | 表头交互。 |
| `header-contextmenu` | `{ column, event }` | 表头交互。 |
| `select` | `{ selection, row }` | 手动勾选行。 |
| `select-all` | `Row[]` | 切换全选。 |
| `current-change` | `object` | 当前行和原来的行。 |
| `expand-change` | `{ row, expanded, expandedRows? }` | 普通表格的展开列提供当前已展开行数组 expandedRows，树形表格使用布尔值 expanded。 |
| `scroll` | `{ scrollTop, scrollLeft }` | 表格滚动。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `clearSelection()` | `void` | 取消所有勾选并触发 selection-change。 |
| `getSelectionRows()` | `Row[]` | 读取当前勾选的行。 |
| `scrollToRow(index, strategy?)` | `void` | 从 0 开始定位。start、center、end 分别对齐顶部、中间和底部。auto 使目标行完整可见，smart 对远距离目标居中。 |
| `sort(key, order?)` | `void` | 按列排序。order 为 ascending（默认）或 descending。 |
| `columns` | `Column[]` | 通过 columns 传入的列定义。 |
| `getHalfSelectionRows()` | `Row[]` | 读取树形数据的半选行。 |
| `toggleRowSelection(row, selected?, ignoreSelectable?)` | `void` | 勾选或取消勾选行。第三个参数为 false 时遵循选择列的 selectable。 |
| `toggleAllSelection()` | `void` | 切换当前筛选范围内可选行的勾选。 |
| `toggleRowExpansion(row, expanded?)` | `void` | 切换树形行的展开状态。 |
| `setCurrentRow(row?)` | `void` | 设置当前行，省略参数时取消高亮。 |
| `clearSort()` | `void` | 恢复数据原始顺序。 |
| `clearFilter()` | `void` | 清空表格关键词。 |
| `doLayout()` | `void` | 重新渲染表格布局。 |
| `scrollTo(options)` | `void` | 传入滚动选项或两个数值坐标。 |
| `setScrollTop(top)` | `void` | 设置垂直滚动距离。 |
| `setScrollLeft(left)` | `void` | 设置水平滚动距离。 |
| `updateKeyChildren(key, children)` | `void` | 按 row-key 替换子行。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 通过 csdn-table-column 声明列。 |
| `empty` | 空表格时替换提示。 |
| `append` | 表格末尾追加内容。 |
| `header-prop` | 覆盖指定列标题，prop 替换为实际字段名。 |
| `cell-key-prop` | 覆盖单元格，key 和 prop 替换为实际行键和字段名。 |
| `expand-key` | 指定行的展开内容，key 替换为 row-key 值。 |
| `footer` | 自定义表尾内容。 |
| `overlay` | 加载或遮罩内容。 |
| `header` | Vue 使用 #header，React 使用 renderHeader。自定义标题，接收 column 和 $index。 |
| `expand` | Vue 使用 #expand，React 使用 renderExpand。自定义展开内容，接收 row 和 $index。 |

### `csdn-table-column` · `CsdnTableColumn`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `prop` | `string` | `—` | 行对象中的字段名。使用列模板直接读取 row 时可省略。按字段排序、筛选时应指定。 |
| `property` | `string` | `—` | prop 的别名，同时设置时优先使用 prop。 |
| `label` | `string` | `字段名` | 表头。 |
| `type` | `selection \| index \| expand` | `数据列` | 勾选、序号、展开详情。 |
| `index` | `number \| (index) => string \| number` | `1` | 序号起始值或按下标生成序号的函数。 |
| `column-key` | `string` | `—` | 筛选时的列键，默认使用 prop。 |
| `sortable` | `boolean \| custom` | `false` | 点击表头排序，custom 时仅发出事件。 |
| `sort-by` | `string \| string[] \| function` | `—` | 用于排序的字段、多个排序字段或取值函数。 |
| `sort-orders` | `(string \| null)[]` | `—` | 点击表头时的排序循环，null 表示取消排序。 |
| `sort-method` | `(a, b) => number` | `—` | 同级行的排序比较函数。 |
| `cell-renderer` | `(scope: ColumnScope) => unknown` | `—` | 原生 HTML 通过列的 cellRenderer 属性返回文本或 DOM 节点。Vue 使用 #default，React 使用 renderCell 返回 JSX。 |
| `render-header` | `(scope: ColumnHeaderScope) => unknown` | `—` | 原生 HTML 和 React 使用 renderHeader 自定义表头。Vue 使用 #header。 |
| `formatter` | `(row, column, value, index) => unknown` | `—` | 格式化单元格展示值。 |
| `selectable` | `(row, index) => boolean` | `—` | 选择列中允许用户勾选的行。 |
| `reserve-selection` | `boolean` | `false` | 切换数据后按 row-key 保留之前的勾选，适用于跨页选择。 |
| `filters` | `{ text, value }[]` | `—` | 列筛选候选项。 |
| `filtered-value` | `unknown[]` | `—` | 列初始筛选条件。 |
| `filter-method` | `(value, row, column) => boolean` | `—` | 匹配筛选值和行数据。 |
| `filter-multiple` | `boolean` | `true` | 多选模式点击确认后应用。关闭多选时，点击选项立即筛选。 |
| `filter-placement` | `string` | `—` | 筛选面板相对触发按钮的位置，例如 top-start。 |
| `filter-class-name` | `string` | `—` | 附加在筛选面板上的类名。 |
| `tooltip-formatter` | `({ row, column, cellValue }) => string` | `—` | 覆盖当前列的悬浮提示文本。 |
| `resizable` | `boolean` | `true` | 在开启 border 后允许调整本列宽度。 |
| `fixed` | `left \| right \| boolean` | `—` | 固定到左右边缘，建议指定像素宽度。 |
| `align` | `left \| center \| right` | `left` | 单元格水平对齐。 |
| `header-align` | `left \| center \| right` | `—` | 表头水平对齐，默认沿用 align。 |
| `class-name` | `string` | `—` | 单元格类名。 |
| `label-class-name` | `string` | `—` | 表头类名。 |
| `show-overflow-tooltip` | `boolean \| object` | `—` | 单独启用、关闭或配置该列的溢出提示。 |
| `min-width` | `number` | `—` | 未指定 width 时的参考宽度。 |
| `width` | `number \| CSS 长度` | `auto` | 数字表示像素。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | Vue 用 #default="scope" 自定义整列。列前加 @vue-generic {User} 可指定 scope.row 的类型。column 是列配置，$index 和 rowIndex 是排序、筛选后的行下标，columnIndex 是列下标，cellData 是字段值。下标从 0 开始。嵌套子列可创建分组表头。 |
| `header` | Vue 用 #header="{ column, $index }" 替换当前列表头。$index 和 columnIndex 表示从 0 开始的列下标。 |
| `expand` | 自定义展开按钮内容。expanded 表示已展开，expandable 表示允许展开。行详情仍使用默认插槽。HTML 和 React 使用 renderExpand。 |
| `filter-icon` | 自定义筛选图标。filterOpened 表示面板展开，filteredValue 是已应用的值。HTML 和 React 使用 renderFilterIcon。 |

<a id="table-v2"></a>

## 虚拟化表格 Virtualized Table

[文档示例](http://localhost:5173/examples/table-v2.html) · [HTML](../examples/html/table-v2.html) · [Vue](../examples/vue/table-v2.vue) · [React](../examples/react/table-v2.jsx)

### `csdn-table-v2` · `CsdnTableV2`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `Row[]` | `[]` | 选中行。请传入来自 data 的原始行对象，需配置 selection 列。 |
| `data` | `object[]` | `[]` | 数据源。可通过 :data 或元素的 data 属性传入对象数组。 |
| `columns` | `Column[]` | `自动推断` | 列定义优先于子标签。使用列插槽时请省略 columns。通过 children 嵌套列可生成分组表头。字段支持 prop、dataKey 或 key，表头支持 label 或 title。支持 formatter(row, column, value, index)、cellRenderer、selectable(row, index)、filters、filteredValue、filterMethod、sortMethod、sortBy、sortOrders、renderHeader 和 renderExpanded。虚拟列还可用 headerCellRenderer 返回表头内容。 |
| `selection` | `Row[]` | `[]` | 通过 :selection 或 .selection 控制选中行。 |
| `height` | `number` | `310` | 视口最大高度，单位 px。 |
| `row-height` | `number` | `42` | 行高，最小 24px。 |
| `max-height` | `number` | `—` | 最大高度，单位 px。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `show-header` | `boolean` | `true` | 显示表头。 |
| `current-row-key` | `string` | `—` | 按 row-key 指定当前行。 |
| `filter-text` | `string` | `—` | 过滤单元格原始值，树形结构保留匹配行的父路径。 |
| `default-sort` | `{ prop, order }` | `—` | 首屏排序，order 为 ascending 或 descending。 |
| `row-class-name` | `string \| ({ row, rowIndex }) => string` | `—` | 数据行类名。 |
| `cell-class-name` | `string \| ({ row, rowIndex, column, columnIndex }) => string` | `—` | 单元格类名。 |
| `row-style` | `object \| function` | `—` | 行样式或返回样式对象的行回调。 |
| `cell-style` | `object \| function` | `—` | 单元格样式或返回样式对象的单元格回调。 |
| `header-row-class-name` | `string \| function` | `—` | 表头行类名或接收 { row, rowIndex } 的函数。 |
| `header-cell-class-name` | `string \| function` | `—` | 表头单元格类名，回调参数还包括 column 和 columnIndex。 |
| `header-row-style` | `object \| function` | `—` | 表头行样式。 |
| `header-cell-style` | `object \| function` | `—` | 表头单元格样式。 |
| `allow-drag-last-column` | `boolean` | `true` | 允许拖动末列右边界调整宽度，需开启 border。 |
| `lazy` | `boolean` | `false` | 首次展开带有 hasChildren 标记的行时请求子行，字段名可用 tree-props.hasChildren 指定。 |
| `load` | `(row, treeNode, resolve) => void \| Promise<Row[]>` | `—` | 用 resolve(children) 提交子行，也可直接返回子行数组或 Promise。失败后可再次展开重试。 |
| `show-summary` | `boolean` | `false` | 在表尾显示可见行的数值合计。 |
| `sum-text` | `string` | `合计` | 合计首列文字。 |
| `summary-method` | `({ columns, data }) => unknown[]` | `—` | 按列返回自定义合计值。 |
| `span-method` | `(context) => [rowspan, colspan] \| object` | `—` | 按行列索引合并单元格，返回 0 时跳过被覆盖位置。 |
| `row-expandable` | `(row, index) => boolean` | `—` | 决定行能否展开。 |
| `tooltip-formatter` | `({ row, column, cellValue }) => string` | `—` | 定制悬浮提示文本。 |
| `table-layout` | `fixed \| auto` | `fixed` | 表格列宽布局。 |
| `fixed` | `boolean` | `false` | 使用指定列宽，不将多余空间分配给列。 |
| `scrollbar-always-on` | `boolean` | `false` | 始终为滚动条预留区域。 |
| `scrollbar-tabindex` | `number` | `—` | 表格滚动区域的键盘焦点顺序。 |
| `fixed-data` | `Row[]` | `[]` | 始终显示在表头下方的行，不参与排序、筛选和勾选。回调下标从 -1 依次递减。 |
| `header-class` | `string \| function` | `—` | 表头行类名。函数接收 columns、headerIndex 和 rowIndex。 |
| `header-props` | `object \| function` | `—` | 向表头行追加 class、style、title、data-*、aria-* 和 onClick 等原生事件。 |
| `header-cell-props` | `object \| function` | `—` | 向表头单元格追加属性。函数参数还包含 column 和 columnIndex。 |
| `row-class` | `string \| function` | `—` | 数据行类名。函数使用 { rowData, rowIndex, rowKey, columns } 判断行状态。 |
| `row-props` | `object \| function` | `—` | 向数据行追加属性、样式或 DOM 事件，函数参数同 row-class。 |
| `row-event-handlers` | `Record<string, function>` | `—` | 按 onClick、onDblclick、onMouseenter 等名称提供行事件，接收 { rowData, rowIndex, rowKey, columns, event }。 |
| `cell-props` | `object \| function` | `—` | 为单元格提供属性、样式和 DOM 事件。函数参数比 row-props 多 column、columnIndex 和 cellData。 |
| `data-getter` | `function` | `—` | 自定义取值。函数接收 { rowData, rowIndex, column, columnIndex, dataKey, columns }，列上的 dataGetter 优先。只影响渲染。 |
| `cache` | `number` | `3` | 视口上下额外渲染的行数。 |
| `estimated-row-height` | `number` | `—` | 传入正数启用动态行高。未渲染行按此高度估算，已渲染行按实际内容测量。默认允许长文本换行，估算值最小 24px。 |
| `width` | `number` | `—` | 滚动区域宽度，单位 px。列宽总和超过此宽度时可横向滚动。列的 fixed 设为 true、left 或 right 可固定在相应一侧。 |
| `header-height` | `number` | `—` | 表头高度，默认与行高相同。 |
| `footer-height` | `number` | `0` | 为 footer 插槽在视口底部预留固定高度，单位 px。为 0 时随内容滚动。 |
| `h-scrollbar-size` | `number` | `6` | 水平滚动条高度，单位 px。不支持自定义滚动条的浏览器使用系统细滚动条。 |
| `v-scrollbar-size` | `number` | `6` | 垂直滚动条宽度，单位 px。实际显示也受系统滚动条偏好影响。 |
| `indent-size` | `number` | `16` | 每级子行缩进。 |
| `expand-column-key` | `string` | `—` | 显示展开按钮的列。 |
| `expanded-row-keys` | `Key[]` | `—` | 展开行的键。 |
| `default-expanded-row-keys` | `Key[]` | `—` | 默认展开行的键。 |
| `sort-by` | `{ key, order }` | `—` | 按列排序，order 为 asc 或 desc。 |
| `sort-state` | `Record<string, 'asc' \| 'desc' \| null>` | `—` | 按列 key 同时控制多个排序标记。传入后组件保留 data 的顺序，点击表头触发 column-sort，由调用方更新数据和标记。 |
| `show-overflow-tooltip` | `boolean \| object` | `—` | 鼠标移到被截断的单元格时显示完整内容，可传入提示配置。 |
| `tooltip-effect` | `dark \| light` | `dark` | 溢出提示的配色。 |
| `tooltip-options` | `object` | `—` | 可设置 placement、offset、effect、popperClass、popperStyle、showAfter、hideAfter、enterable。列上的同名选项优先。 |
| `append-filter-panel-to` | `string` | `—` | 筛选面板挂载目标的 CSS 选择器。省略时挂载到表格内部。 |
| `flexible` | `boolean` | `false` | 使表格所在的父容器允许收窄，避免在弹性布局中撑宽页面。 |
| `highlight-current-row` | `boolean` | `false` | 点击时高亮当前行。 |
| `stripe` | `boolean` | `false` | 交替行底色。 |
| `border` | `boolean` | `false` | 显示单元格边框。 |
| `empty-text` | `string` | `暂无数据` | 无数据时的提示。 |
| `row-key` | `string \| (row) => Key` | `id` | 行标识字段路径或取键函数。 |
| `tree-props` | `{ children?, checkStrictly? }` | `—` | 指定子行字段和父子选择是否独立。 |
| `default-expand-all` | `boolean` | `false` | 默认展开子行。 |
| `expand-row-keys` | `Key[]` | `—` | 默认展开的行键。 |
| `indent` | `number` | `16` | 子行缩进像素。 |
| `select-on-indeterminate` | `boolean` | `true` | 半选时点击表头全选。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `selection-change` | `Row[]` | 勾选行或全选时回写 v-model。 |
| `sort-change` | `{ prop, order }` | 排序字段与方向。 |
| `row-click` | `Row` | 被点击的行对象。 |
| `load-error` | `{ row, error }` | 异步加载子行失败。 |
| `header-dragend` | `{ newWidth, oldWidth, column, event }` | 拖动列边界或使用方向键完成调宽。 |
| `filter-change` | `Record<string, unknown[]>` | 列筛选改变时返回该列标识和选择值。 |
| `cell-click` | `{ row, column, rowIndex, columnIndex, cell, event }` | 单元格交互。 |
| `cell-dblclick` | `{ row, column, rowIndex, columnIndex, cell, event }` | 单元格交互。 |
| `cell-contextmenu` | `{ row, column, rowIndex, columnIndex, cell, event }` | 单元格交互。 |
| `cell-mouse-enter` | `{ row, column, rowIndex, columnIndex, cell, event }` | 单元格交互。 |
| `cell-mouse-leave` | `{ row, column, rowIndex, columnIndex, cell, event }` | 单元格交互。 |
| `row-dblclick` | `{ row, event }` | 表格行交互。 |
| `row-contextmenu` | `{ row, event }` | 表格行交互。 |
| `header-click` | `{ column, event }` | 表头交互。 |
| `header-contextmenu` | `{ column, event }` | 表头交互。 |
| `row-expand` | `{ rowData, rowKey, expanded }` | 行展开或折叠。 |
| `expanded-rows-change` | `Key[]` | 当前展开的行键数组。 |
| `column-sort` | `{ key, order, column }` | 列排序切换。 |
| `rows-rendered` | `{ rowStartIndex, rowStopIndex, rowCacheStart, rowCacheEnd }` | 首次渲染或可视区间、缓存区间改变时触发。下标从 0 开始，包含两端。 |
| `end-reached` | `number` | 滚动到底时返回剩余距离。 |
| `select` | `{ selection, row }` | 手动勾选行。 |
| `select-all` | `Row[]` | 切换全选。 |
| `current-change` | `object` | 当前行和原来的行。 |
| `expand-change` | `{ row, expanded, expandedRows? }` | 普通表格的展开列提供当前已展开行数组 expandedRows，树形表格使用布尔值 expanded。 |
| `scroll` | `{ scrollTop, scrollLeft }` | 表格滚动。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `clearSelection()` | `void` | 取消所有勾选并触发 selection-change。 |
| `getSelectionRows()` | `Row[]` | 读取当前勾选的行。 |
| `scrollToRow(index, strategy?)` | `void` | 从 0 开始定位。start、center、end 分别对齐顶部、中间和底部。auto 使目标行完整可见，smart 对远距离目标居中。 |
| `sort(key, order?)` | `void` | 按列排序。order 为 ascending（默认）或 descending。 |
| `columns` | `Column[]` | 通过 columns 传入的列定义。 |
| `getHalfSelectionRows()` | `Row[]` | 读取树形数据的半选行。 |
| `toggleRowSelection(row, selected?, ignoreSelectable?)` | `void` | 勾选或取消勾选行。第三个参数为 false 时遵循选择列的 selectable。 |
| `toggleAllSelection()` | `void` | 切换当前筛选范围内可选行的勾选。 |
| `toggleRowExpansion(row, expanded?)` | `void` | 切换树形行的展开状态。 |
| `setCurrentRow(row?)` | `void` | 设置当前行，省略参数时取消高亮。 |
| `clearSort()` | `void` | 恢复数据原始顺序。 |
| `clearFilter()` | `void` | 清空表格关键词。 |
| `doLayout()` | `void` | 重新渲染表格布局。 |
| `scrollTo(options)` | `void` | 传入滚动选项或两个数值坐标。 |
| `setScrollTop(top)` | `void` | 设置垂直滚动距离。 |
| `setScrollLeft(left)` | `void` | 设置水平滚动距离。 |
| `updateKeyChildren(key, children)` | `void` | 按 row-key 替换子行。 |
| `scrollToLeft(left)` | `void` | 设置水平滚动距离。 |
| `scrollToTop(top)` | `void` | 设置垂直滚动距离。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 通过 csdn-table-column 声明列。 |
| `empty` | 空表格时替换提示。 |
| `append` | 表格末尾追加内容。 |
| `header-prop` | 覆盖指定列标题，prop 替换为实际字段名。 |
| `cell-key-prop` | 覆盖单元格，key 和 prop 替换为实际行键和字段名。 |
| `expand-key` | 指定行的展开内容，key 替换为 row-key 值。 |
| `footer` | 自定义表尾内容。 |
| `overlay` | 加载或遮罩内容。 |
| `cell` | Vue 使用 #cell，React 使用 renderCell。接收 cellData、rowData、rowIndex、column 和 columnIndex。 |
| `header-cell` | Vue 使用 #header-cell，React 使用 renderHeaderCell。接收 column 和 columnIndex。 |
| `row` | Vue 使用 #row，React 使用 renderRow。自定义整行，接收 cells、rowData、rowIndex、columns、depth、style 和 isScrolling。cells 是可重排的单元格节点数组。 |
| `header` | Vue 使用 #header，React 使用 renderHeader。自定义整行表头，接收 cells、columns 和 headerIndex。 |

### `csdn-table-column` · `CsdnTableColumn`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `prop` | `string` | `—` | 行对象中的字段名。使用列模板直接读取 row 时可省略。按字段排序、筛选时应指定。 |
| `property` | `string` | `—` | prop 的别名，同时设置时优先使用 prop。 |
| `label` | `string` | `字段名` | 表头。 |
| `type` | `selection \| index \| expand` | `数据列` | 勾选、序号、展开详情。 |
| `index` | `number \| (index) => string \| number` | `1` | 序号起始值或按下标生成序号的函数。 |
| `column-key` | `string` | `—` | 筛选时的列键，默认使用 prop。 |
| `sortable` | `boolean \| custom` | `false` | 点击表头排序，custom 时仅发出事件。 |
| `sort-by` | `string \| string[] \| function` | `—` | 用于排序的字段、多个排序字段或取值函数。 |
| `sort-orders` | `(string \| null)[]` | `—` | 点击表头时的排序循环，null 表示取消排序。 |
| `sort-method` | `(a, b) => number` | `—` | 同级行的排序比较函数。 |
| `cell-renderer` | `(scope: ColumnScope) => unknown` | `—` | 原生 HTML 通过列的 cellRenderer 属性返回文本或 DOM 节点。Vue 使用 #default，React 使用 renderCell 返回 JSX。 |
| `render-header` | `(scope: ColumnHeaderScope) => unknown` | `—` | 原生 HTML 和 React 使用 renderHeader 自定义表头。Vue 使用 #header。 |
| `formatter` | `(row, column, value, index) => unknown` | `—` | 格式化单元格展示值。 |
| `selectable` | `(row, index) => boolean` | `—` | 选择列中允许用户勾选的行。 |
| `reserve-selection` | `boolean` | `false` | 切换数据后按 row-key 保留之前的勾选，适用于跨页选择。 |
| `filters` | `{ text, value }[]` | `—` | 列筛选候选项。 |
| `filtered-value` | `unknown[]` | `—` | 列初始筛选条件。 |
| `filter-method` | `(value, row, column) => boolean` | `—` | 匹配筛选值和行数据。 |
| `filter-multiple` | `boolean` | `true` | 多选模式点击确认后应用。关闭多选时，点击选项立即筛选。 |
| `filter-placement` | `string` | `—` | 筛选面板相对触发按钮的位置，例如 top-start。 |
| `filter-class-name` | `string` | `—` | 附加在筛选面板上的类名。 |
| `tooltip-formatter` | `({ row, column, cellValue }) => string` | `—` | 覆盖当前列的悬浮提示文本。 |
| `resizable` | `boolean` | `true` | 在开启 border 后允许调整本列宽度。 |
| `fixed` | `left \| right \| boolean` | `—` | 固定到左右边缘，建议指定像素宽度。 |
| `align` | `left \| center \| right` | `left` | 单元格水平对齐。 |
| `header-align` | `left \| center \| right` | `—` | 表头水平对齐，默认沿用 align。 |
| `class-name` | `string` | `—` | 单元格类名。 |
| `label-class-name` | `string` | `—` | 表头类名。 |
| `show-overflow-tooltip` | `boolean \| object` | `—` | 单独启用、关闭或配置该列的溢出提示。 |
| `min-width` | `number` | `—` | 未指定 width 时的参考宽度。 |
| `width` | `number \| CSS 长度` | `auto` | 数字表示像素。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | Vue 用 #default="scope" 自定义整列。列前加 @vue-generic {User} 可指定 scope.row 的类型。column 是列配置，$index 和 rowIndex 是排序、筛选后的行下标，columnIndex 是列下标，cellData 是字段值。下标从 0 开始。嵌套子列可创建分组表头。 |
| `header` | Vue 用 #header="{ column, $index }" 替换当前列表头。$index 和 columnIndex 表示从 0 开始的列下标。 |
| `expand` | 自定义展开按钮内容。expanded 表示已展开，expandable 表示允许展开。行详情仍使用默认插槽。HTML 和 React 使用 renderExpand。 |
| `filter-icon` | 自定义筛选图标。filterOpened 表示面板展开，filteredValue 是已应用的值。HTML 和 React 使用 renderFilterIcon。 |

<a id="tag"></a>

## 标签 Tag

[文档示例](http://localhost:5173/examples/tag.html) · [HTML](../examples/html/tag.html) · [Vue](../examples/vue/tag.vue) · [React](../examples/react/tag.jsx)

### `csdn-tag` · `CsdnTag`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `primary \| success \| warning \| danger \| info` | `—` | 语义颜色。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `label` | `string` | `—` | 未传插槽时的标签名称。 |
| `closable` | `boolean` | `false` | 显示关闭按钮。 |
| `round` | `boolean` | `false` | 胶囊形外观。 |
| `effect` | `light \| dark \| plain` | `light` | 填充方式。 |
| `disable-transitions` | `boolean` | `false` | 禁用颜色过渡。 |
| `hit` | `boolean` | `false` | 使用高亮边框。 |
| `color` | `string` | `—` | 自定义背景颜色。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `close` | `—` | 关闭前触发，可调用 preventDefault() 阻止。 |
| `click` | `MouseEvent` | 点击标签正文。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `close()` | `void` | 请求关闭标签。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 标签内容。 |

### `csdn-check-tag` · `CsdnCheckTag`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `checked` | `boolean` | `false` | 标签选中状态，支持双向绑定。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `type` | `primary \| success \| warning \| danger \| info` | `—` | 语义颜色。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `boolean` | 点击后返回新的选中状态。 |
| `update:checked` | `boolean` | 回写 checked。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 可选标签的文本或图标。 |

<a id="timeline"></a>

## 时间线 Timeline

[文档示例](http://localhost:5173/examples/timeline.html) · [HTML](../examples/html/timeline.html) · [Vue](../examples/vue/timeline.vue) · [React](../examples/react/timeline.jsx)

### `csdn-timeline` · `CsdnTimeline`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `reverse` | `boolean` | `false` | 反转节点的视觉顺序。 |
| `mode` | `start \| end \| alternate \| alternate-reverse` | `start` | 时间轴与内容的排列方式。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 按顺序放置 csdn-timeline-item。 |

### `csdn-timeline-item` · `CsdnTimelineItem`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `timestamp` | `string` | `—` | 时间说明。 |
| `type` | `primary \| success \| warning \| danger \| info` | `—` | 语义颜色。 |
| `color` | `string` | `—` | 自定义节点颜色。 |
| `hide-timestamp` | `boolean` | `false` | 隐藏时间。 |
| `center` | `boolean` | `false` | 垂直居中节点。 |
| `placement` | `top \| bottom` | `bottom` | 时间放在正文上方或下方。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `icon` | `string` | `—` | 节点图标。 |
| `hollow` | `boolean` | `false` | 显示空心节点。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 事件描述。 |
| `dot` | 自定义时间轴节点。 |

<a id="tour"></a>

## 漫游式引导 Tour

[文档示例](http://localhost:5173/examples/tour.html) · [HTML](../examples/html/tour.html) · [Vue](../examples/vue/tour.vue) · [React](../examples/react/tour.jsx)

### `csdn-tour` · `CsdnTour`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `boolean` | `false` | 控制引导显示，关闭时回写 false。 |
| `open` | `boolean` | `false` | 打开引导。 |
| `mask` | `boolean \| { color?, style? }` | `true` | 设置遮罩颜色与样式。传 false 关闭。 |
| `mask-color` | `string` | `—` | 引导遮罩的 CSS 颜色。 |
| `steps` | `Step[]` | `—` | 每项使用 target 选择器、title 和 description。 |
| `data` | `object[]` | `[]` | 未提供 steps 时的步骤数据源。 |
| `current` | `number` | `0` | 步骤下标，支持 v-model:current。 |
| `placement` | `string` | `bottom` | 面板方位。 |
| `type` | `string` | `—` | primary 使用主题色。 |
| `gap` | `{ offset, radius }` | `—` | 目标的留白与圆角。offset 可分别设置横纵留白。 |
| `target-area-clickable` | `boolean` | `true` | 允许点击遮罩中高亮的目标。 |
| `show-arrow` | `boolean` | `true` | 显示指向目标的箭头。 |
| `content-style` | `CSSProperties` | `—` | 步骤面板的样式。 |
| `append-to` | `string \| Element` | `—` | 将浮层挂载至指定元素，关闭时移除。 |
| `z-index` | `number` | `2000` | 遮罩层级。 |
| `show-close` | `boolean` | `true` | 显示关闭按钮。 |
| `close-icon` | `string` | `—` | 关闭图标。 |
| `close-on-press-escape` | `boolean` | `true` | 按 Esc 退出。 |
| `scroll-into-view-options` | `ScrollIntoViewOptions \| false` | `—` | 定位到当前目标。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `boolean` | 调用 start 或关闭时回写。 |
| `change` | `number` | 切换后的步骤索引。 |
| `finish` | `—` | 完成最后一步。 |
| `close` | `—` | 引导结束或被关闭。 |
| `update:current` | `number` | 下一步或上一步的新下标。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `start()` | `void` | 从第一步开始。 |
| `close()` | `void` | 关闭并取消高亮。 |

| 插槽 | 说明 |
| --- | --- |
| `header` | 覆盖标题。 |
| `indicators` | 自定义步骤指示器。Vue 接收 current 和 total。 |

### `csdn-tour-step` · `CsdnTourStep`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `target` | `string` | `—` | 目标元素选择器。 |
| `title` | `string` | `—` | 标题文字。 |
| `description` | `string` | `—` | 步骤描述。 |
| `placement` | `string` | `—` | 单步方位。 |
| `show-close` | `boolean` | `true` | 当前步骤显示关闭图标。 |
| `close-icon` | `string` | `—` | 单步关闭图标。 |
| `show-arrow` | `boolean` | `true` | 显示当前步骤的箭头。 |
| `content-style` | `CSSProperties` | `—` | 面板的样式。 |
| `next-button-props` | `object` | `—` | 自定义下一步按钮的 children、disabled 和 onClick。 |
| `prev-button-props` | `object` | `—` | 自定义上一步按钮的 children、disabled 和 onClick。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 步骤说明文本。 |

<a id="tree"></a>

## 树形控件 Tree

[文档示例](http://localhost:5173/examples/tree.html) · [HTML](../examples/html/tree.html) · [Vue](../examples/vue/tree.vue) · [React](../examples/react/tree.jsx)

### `csdn-tree` · `CsdnTree`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `Key \| Key[]` | `空` | 默认绑定当前节点的键。开启 show-checkbox 时双向绑定勾选键数组。 |
| `data` | `TreeNode[]` | `[]` | 节点含 id、label，可带 children、disabled。 |
| `node-key` | `string` | `id` | 节点唯一键字段，缺失时取 value 或 label。 |
| `value` | `Key` | `—` | 当前高亮节点的键。 |
| `show-checkbox` | `boolean` | `false` | 显示勾选框。 |
| `check-strictly` | `boolean` | `false` | 关闭双向父子联动，各节点独立勾选。 |
| `filter-text` | `string` | `—` | 按节点名称过滤并展开匹配路径。 |
| `default-expand-all` | `boolean` | `false` | 默认展开全部。 |
| `default-expanded-keys` | `Key[]` | `[]` | 默认展开的节点键。 |
| `default-checked-keys` | `Key[]` | `[]` | 默认选中的节点键。 |
| `expand-on-click-node` | `boolean` | `true` | 点击节点文字切换展开状态。 |
| `height` | `number` | `自适应` | 视口最大高度，单位 px。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `props` | `{ value?, label?, children?, disabled?, isLeaf?, class? }` | `—` | 指定键、标签、子节点和复选框禁用字段。懒加载用 isLeaf 标识叶子。class 可传字段名或 (data, node) => string \| Record&lt;string, boolean>。 |
| `filter-node-method` | `(query, row, node) => boolean` | `—` | 按关键词过滤节点。 |
| `auto-expand-parent` | `boolean` | `true` | 展开节点时一并展开祖先。 |
| `accordion` | `boolean` | `false` | 同级节点互斥展开。 |
| `empty-text` | `string` | `—` | 空树提示。 |
| `icon` | `string` | `—` | 展开图标。 |
| `check-on-click-node` | `boolean` | `false` | 点击节点标签时切换勾选。 |
| `check-on-click-leaf` | `boolean` | `true` | 点击叶子标签切换勾选。 |
| `indent` | `number` | `19` | 每层缩进像素。 |
| `item-size` | `number` | `32` | 节点行高。 |
| `current-node-key` | `string` | `—` | 指定初始当前键。 |
| `lazy` | `boolean` | `false` | 按需加载子节点。 |
| `load` | `(node, resolve, reject) => void` | `—` | 获取子节点。 |
| `draggable` | `boolean` | `false` | 支持节点拖放。 |
| `allow-drag` | `(node) => boolean` | `—` | 限制拖动。 |
| `allow-drop` | `(source, target, type) => boolean` | `—` | 限制放置。 |
| `highlight-current` | `boolean` | `false` | 高亮当前节点。关闭高亮后仍可通过 getCurrentNode() 读取当前项。 |
| `scrollbar-always-on` | `boolean` | `false` | 为树列表保留纵向滚动条。 |
| `render-content` | `(h, { node, data, store }) => Node \| string` | `—` | 自定义节点标签，保留展开箭头与勾选框。h 可用标签名、属性和子内容创建 DOM 元素。store 为组件实例。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `node-click` | `TreeNode` | 被点击的节点。 |
| `update:modelValue` | `Key` | 点击节点文字时回写键。 |
| `input` | `Key` | 当前节点更新。 |
| `change` | `Key` | 选定节点。 |
| `check-change` | `Key[]` | 回写所有完全选中的键。部分选中的父节点显示横线，不进入数组。 |
| `node-expand` | `TreeNode` | 展开节点。 |
| `node-collapse` | `TreeNode` | 收起节点。 |
| `node-contextmenu` | `object` | 打开节点上下文菜单。 |
| `check` | `object` | 返回操作节点、全选与半选数据和键。 |
| `current-change` | `Row \| null` | 设置当前节点时触发。 |
| `load-error` | `unknown` | 加载失败。 |
| `node-drag-start` | `object` | 拖动节点。 |
| `node-drag-enter` | `object` | 拖动节点。 |
| `node-drag-leave` | `object` | 拖动节点。 |
| `node-drag-over` | `object` | 拖动节点。 |
| `node-drag-end` | `object` | 拖动节点。 |
| `node-drop` | `object` | 拖动节点。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `filter(term)` | `void` | 按节点 label 筛选，传空字符串还原。 |
| `getCheckedKeys()` | `Key[]` | 获取勾选节点键。 |
| `getHalfCheckedKeys()` | `Key[]` | 获取部分选中的父节点键，包含深层祖先。 |
| `setCheckedKeys(keys)` | `void` | 按键设置勾选集合并更新父子状态，不派发用户交互事件。 |
| `getNode(keyOrData)` | `TreeNode \| undefined` | 按键或数据查找节点，包含 parent、childNodes 和选中状态。 |
| `getCheckedNodes(leafOnly?, includeHalfChecked?)` | `Row[]` | 读取勾选的数据，可限定叶子或包含半选父项。 |
| `getHalfCheckedNodes()` | `Row[]` | 读取所有半选父项。 |
| `setCheckedNodes(nodes, leafOnly?)` | `void` | 按节点数据批量勾选。 |
| `setChecked(keyOrData, checked, deep?)` | `void` | 设置节点的勾选状态。deep 控制是否递归到子节点。 |
| `getCurrentKey()` | `Key \| null` | 当前节点的键。 |
| `getCurrentNode()` | `Row \| null` | 当前节点数据。 |
| `setCurrentKey(key)` | `void` | 按键设置当前节点，传 null 清除。 |
| `setCurrentNode(node)` | `void` | 用数据对象设置当前节点。 |
| `updateKeyChildren(key, children)` | `void` | 替换指定节点的子树。 |
| `append(data, parent?)` | `void` | 在父节点末尾添加数据，省略父节点时追加到根层级。 |
| `insertBefore(data, target)` | `void` | 插入到指定节点之前。 |
| `insertAfter(data, target)` | `void` | 插入到指定节点之后。 |
| `remove(target)` | `void` | 删除指定节点及其子树。 |
| `setExpandedKeys(keys)` | `void` | 展开指定节点和祖先，收起其余节点。 |
| `expandNode(node)` | `void` | 展开单个节点。 |
| `collapseNode(node)` | `void` | 收起单个节点。 |
| `setData(data)` | `void` | 替换数据源。 |
| `scrollTo(top)` | `void` | 垂直滚动到指定像素。 |
| `scrollToNode(key, strategy?)` | `void` | 定位可见节点。支持 auto、start、center、end、smart。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | Vue 使用 #default，React 使用 renderNode。使用 node 和 data 渲染节点文本与操作。 |
| `empty` | 空树内容。 |

<a id="tree-v2"></a>

## 虚拟化树形控件 Virtualized Tree

[文档示例](http://localhost:5173/examples/tree-v2.html) · [HTML](../examples/html/tree-v2.html) · [Vue](../examples/vue/tree-v2.vue) · [React](../examples/react/tree-v2.jsx)

### `csdn-tree-v2` · `CsdnTreeV2`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `Key \| Key[]` | `空` | 默认绑定当前节点的键。开启 show-checkbox 时双向绑定勾选键数组。 |
| `data` | `TreeNode[]` | `[]` | 节点含 id、label，可带 children、disabled。 |
| `node-key` | `string` | `id` | 节点唯一键字段，缺失时取 value 或 label。 |
| `value` | `Key` | `—` | 当前高亮节点的键。 |
| `show-checkbox` | `boolean` | `false` | 显示勾选框。 |
| `check-strictly` | `boolean` | `false` | 关闭双向父子联动，各节点独立勾选。 |
| `filter-text` | `string` | `—` | 按节点名称过滤并展开匹配路径。 |
| `default-expand-all` | `boolean` | `false` | 默认展开全部。 |
| `default-expanded-keys` | `Key[]` | `[]` | 默认展开的节点键。 |
| `default-checked-keys` | `Key[]` | `[]` | 默认选中的节点键。 |
| `expand-on-click-node` | `boolean` | `true` | 点击节点文字切换展开状态。 |
| `height` | `number` | `240` | 视口最大高度，单位 px。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `props` | `{ value?, label?, children?, disabled?, isLeaf?, class? }` | `—` | 指定键、标签、子节点和复选框禁用字段。懒加载用 isLeaf 标识叶子。class 可传字段名或 (data, node) => string \| Record&lt;string, boolean>。 |
| `filter-method` | `(query, row, node) => boolean` | `—` | 按关键词过滤节点。 |
| `auto-expand-parent` | `boolean` | `true` | 展开节点时一并展开祖先。 |
| `accordion` | `boolean` | `false` | 同级节点互斥展开。 |
| `empty-text` | `string` | `—` | 空树提示。 |
| `icon` | `string` | `—` | 展开图标。 |
| `check-on-click-node` | `boolean` | `false` | 点击节点标签时切换勾选。 |
| `check-on-click-leaf` | `boolean` | `true` | 点击叶子标签切换勾选。 |
| `indent` | `number` | `19` | 每层缩进像素。 |
| `item-size` | `number` | `32` | 节点行高。 |
| `current-node-key` | `string` | `—` | 指定初始当前键。 |
| `draggable` | `boolean` | `false` | 支持节点拖放。 |
| `allow-drag` | `(node) => boolean` | `—` | 限制拖动。 |
| `allow-drop` | `(source, target, type) => boolean` | `—` | 限制放置。 |
| `highlight-current` | `boolean` | `false` | 高亮当前节点。关闭高亮后仍可通过 getCurrentNode() 读取当前项。 |
| `scrollbar-always-on` | `boolean` | `false` | 为树列表保留纵向滚动条。 |
| `render-content` | `(h, { node, data, store }) => Node \| string` | `—` | 自定义节点标签，保留展开箭头与勾选框。h 可用标签名、属性和子内容创建 DOM 元素。store 为组件实例。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `node-click` | `TreeNode` | 被点击的节点。 |
| `update:modelValue` | `Key` | 点击节点文字时回写键。 |
| `input` | `Key` | 当前节点更新。 |
| `change` | `Key` | 选定节点。 |
| `check-change` | `Key[]` | 回写所有完全选中的键。部分选中的父节点显示横线，不进入数组。 |
| `node-expand` | `TreeNode` | 展开节点。 |
| `node-collapse` | `TreeNode` | 收起节点。 |
| `node-contextmenu` | `object` | 打开节点上下文菜单。 |
| `check` | `object` | 返回操作节点、全选与半选数据和键。 |
| `current-change` | `Row \| null` | 设置当前节点时触发。 |
| `node-drag-start` | `object` | 拖动节点。 |
| `node-drag-enter` | `object` | 拖动节点。 |
| `node-drag-leave` | `object` | 拖动节点。 |
| `node-drag-over` | `object` | 拖动节点。 |
| `node-drag-end` | `object` | 拖动节点。 |
| `node-drop` | `object` | 拖动节点。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `filter(term)` | `void` | 按节点 label 筛选，传空字符串还原。 |
| `getCheckedKeys()` | `Key[]` | 获取勾选节点键。 |
| `getHalfCheckedKeys()` | `Key[]` | 获取部分选中的父节点键，包含深层祖先。 |
| `setCheckedKeys(keys)` | `void` | 按键设置勾选集合并更新父子状态，不派发用户交互事件。 |
| `getNode(keyOrData)` | `TreeNode \| undefined` | 按键或数据查找节点，包含 parent、childNodes 和选中状态。 |
| `getCheckedNodes(leafOnly?, includeHalfChecked?)` | `Row[]` | 读取勾选的数据，可限定叶子或包含半选父项。 |
| `getHalfCheckedNodes()` | `Row[]` | 读取所有半选父项。 |
| `setCheckedNodes(nodes, leafOnly?)` | `void` | 按节点数据批量勾选。 |
| `setChecked(keyOrData, checked, deep?)` | `void` | 设置节点的勾选状态。deep 控制是否递归到子节点。 |
| `getCurrentKey()` | `Key \| null` | 当前节点的键。 |
| `getCurrentNode()` | `Row \| null` | 当前节点数据。 |
| `setCurrentKey(key)` | `void` | 按键设置当前节点，传 null 清除。 |
| `setCurrentNode(node)` | `void` | 用数据对象设置当前节点。 |
| `updateKeyChildren(key, children)` | `void` | 替换指定节点的子树。 |
| `append(data, parent?)` | `void` | 在父节点末尾添加数据，省略父节点时追加到根层级。 |
| `insertBefore(data, target)` | `void` | 插入到指定节点之前。 |
| `insertAfter(data, target)` | `void` | 插入到指定节点之后。 |
| `remove(target)` | `void` | 删除指定节点及其子树。 |
| `setExpandedKeys(keys)` | `void` | 展开指定节点和祖先，收起其余节点。 |
| `expandNode(node)` | `void` | 展开单个节点。 |
| `collapseNode(node)` | `void` | 收起单个节点。 |
| `setData(data)` | `void` | 替换数据源。 |
| `scrollTo(top)` | `void` | 垂直滚动到指定像素。 |
| `scrollToNode(key, strategy?)` | `void` | 定位可见节点。支持 auto、start、center、end、smart。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | Vue 使用 #default，React 使用 renderNode。使用 node 和 data 渲染节点文本与操作。 |
| `empty` | 空树内容。 |

<a id="statistic"></a>

## 统计 Statistic

[文档示例](http://localhost:5173/examples/statistic.html) · [HTML](../examples/html/statistic.html) · [Vue](../examples/vue/statistic.vue) · [React](../examples/react/statistic.jsx)

### `csdn-statistic` · `CsdnStatistic`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `—` | 标题文字。 |
| `value` | `number` | `0` | 需要格式化的数值。 |
| `precision` | `number` | `0` | 小数位数，0 至 15。 |
| `prefix` | `string` | `—` | 数字前缀。 |
| `suffix` | `string` | `—` | 数字后缀或单位。 |
| `group-separator` | `string` | `,` | 千分位分隔符。 |
| `decimal-separator` | `string` | `.` | 小数分隔符。 |
| `value-style` | `string \| object` | `—` | 数值行内样式。 |
| `formatter` | `(value: number) => string \| number` | `—` | 自定义格式化函数。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `displayValue` | `string` | 格式化后的数值文本。 |

| 插槽 | 说明 |
| --- | --- |
| `prefix` | 自定义前缀。 |
| `suffix` | 自定义后缀。 |
| `title` | 自定义标题。 |

### `csdn-countdown` · `CsdnCountdown`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `number \| Date` | `—` | 截止时间，数字表示毫秒时间戳。 |
| `format` | `string` | `HH:mm:ss` | 用 Y、M、D、H、m、s、S 表示年、月、日、时、分、秒和毫秒。方括号内的内容按原文显示。 |
| `value-style` | `string \| object` | `—` | 数值行内样式。 |
| `title` | `string` | `—` | 标题。 |
| `prefix` | `string` | `—` | 前缀。 |
| `suffix` | `string` | `—` | 后缀。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `number` | 剩余毫秒数变化。 |
| `finish` | `void` | 倒计时结束。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `displayValue` | `string` | 格式化后的剩余时间。 |

| 插槽 | 说明 |
| --- | --- |
| `prefix` | 自定义前缀。 |
| `suffix` | 自定义后缀。 |
| `title` | 自定义标题。 |

<a id="segmented"></a>

## 分段控制器 Segmented

[文档示例](http://localhost:5173/examples/segmented.html) · [HTML](../examples/html/segmented.html) · [Vue](../examples/vue/segmented.vue) · [React](../examples/react/segmented.jsx)

### `csdn-segmented` · `CsdnSegmented`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| number` | `空` | 选中的选项值。 |
| `value / model-value` | `string \| number` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `block` | `boolean` | `false` | 占满可用宽度。 |
| `direction` | `horizontal \| vertical` | `horizontal` | 排列方向。 |
| `label` | `string` | `—` | 没有指定 aria-label 时作为分组名称。方向键依次选择可用项，Home 和 End 选择首末项。 |
| `id` | `string` | `—` | 宿主标识。 |
| `aria-label` | `string` | `—` | 无障碍名称。 |
| `validate-event` | `boolean` | `true` | 参与表单交互校验。 |
| `props` | `object` | `—` | 指定 label、value、disabled 的字段名。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| number` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| number` | 值更新时触发。 |
| `change` | `string \| number` | 选定或确认修改时触发。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | Vue 使用 #default，React 使用 renderOption。根据 item 渲染分段选项。 |
