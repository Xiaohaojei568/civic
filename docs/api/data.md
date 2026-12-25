# 数据展示

> 由 `pnpm run docs` 从 `src/docs/api` 和组件目录生成。请修改源数据后重新生成。

[全部 API](README.md) · [开发手册](../DEVELOPMENT.md)

<a id="avatar"></a>

## 头像 Avatar

[文档示例](../../examples/avatar.html) · [HTML](../../examples/html/avatar.html) · [Vue](../../examples/vue/avatar.vue) · [React](../../examples/react/avatar.jsx)

### `cv-avatar` · `CvAvatar`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `src` | `string` | `—` | 图片地址。 |
| `alt` | `string` | `—` | 图片替代文本。 |
| `fit` | `cover \| contain \| fill \| none \| scale-down` | `cover` | 图片适配方式。 |
| `lazy` | `boolean` | `false` | 浏览器延迟加载。 |
| `size` | `number \| small \| large` | `40` | 边长，以 px 为单位。small 为 24，large 为 56。 |
| `shape` | `circle \| square` | `circle` | 头像形状。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `load` | `string` | 加载成功的图片地址。 |
| `error` | `string` | 加载失败的图片地址。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 未提供图片或加载失败时的替代内容。 |

<a id="badge"></a>

## 徽章 Badge

[文档示例](../../examples/badge.html) · [HTML](../../examples/html/badge.html) · [Vue](../../examples/vue/badge.vue) · [React](../../examples/react/badge.jsx)

### `cv-badge` · `CvBadge`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `number \| string` | `—` | 角标内容。 |
| `max` | `number` | `不限` | 超过上限显示上限加 +。 |
| `is-dot` | `boolean` | `false` | 仅显示圆点。 |
| `hide` | `boolean` | `false` | 隐藏角标。 |
| `type` | `primary \| success \| warning \| danger \| info` | `danger` | 语义颜色。 |
| `color` | `string` | `—` | 自定义角标颜色，优先于 type。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 需要角标的元素。 |

<a id="calendar"></a>

## 日历 Calendar

[文档示例](../../examples/calendar.html) · [HTML](../../examples/html/calendar.html) · [Vue](../../examples/vue/calendar.vue) · [React](../../examples/react/calendar.jsx)

### `cv-calendar` · `CvCalendar`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| Date` | `今天` | 输入日期或 Date 对象，选中后返回 YYYY-MM-DD 字符串。 |
| `value / model-value` | `string \| Date` | `今天` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `min` | `string` | `—` | 最早可选日期。 |
| `max` | `string` | `—` | 最晚可选日期。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| Date` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| Date` | 值更新时触发。 |
| `change` | `string \| Date` | 选定或确认修改时触发。 |
| `select` | `string` | 点击日期后返回选中日期。 |
| `panel-change` | `string` | 切月或回到今天时返回面板日期。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `selectDate(key)` | `void` | 传入 prev-month、next-month 切月，或 today 选中今天。 |

| 插槽 | 说明 |
| --- | --- |
| `YYYY-MM-DD` | 指定日期的附加内容，例如 slot="2026-05-08"。 |

<a id="card"></a>

## 卡片 Card

[文档示例](../../examples/card.html) · [HTML](../../examples/html/card.html) · [Vue](../../examples/vue/card.vue) · [React](../../examples/react/card.jsx)

### `cv-card` · `CvCard`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `header` | `string` | `—` | 头部标题。 |
| `footer` | `string` | `—` | 底部文本。 |
| `shadow` | `always \| hover \| never` | `always` | 阴影显示时机。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 主体内容。 |
| `header` | 自定义头部。 |
| `footer` | 自定义底部。 |

<a id="carousel"></a>

## 走马灯 Carousel

[文档示例](../../examples/carousel.html) · [HTML](../../examples/html/carousel.html) · [Vue](../../examples/vue/carousel.vue) · [React](../../examples/react/carousel.jsx)

### `cv-carousel` · `CvCarousel`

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

| 插槽 | 说明 |
| --- | --- |
| `默认` | 每个直接子元素是一张幻灯片。 |

### `cv-carousel-item` · `CvCarouselItem`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name` | `string` | `下标字符串` | 面板标识。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 主体内容。 |

<a id="collapse"></a>

## 折叠面板 Collapse

[文档示例](../../examples/collapse.html) · [HTML](../../examples/html/collapse.html) · [Vue](../../examples/vue/collapse.vue) · [React](../../examples/react/collapse.jsx)

### `cv-collapse` · `CvCollapse`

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

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| string[]` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| string[]` | 值更新时触发。 |
| `change` | `string \| string[]` | 选定或确认修改时触发。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 添加 cv-collapse-item 面板。 |

### `cv-collapse-item` · `CvCollapseItem`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name` | `string` | `下标字符串` | 面板标识。 |
| `title` | `string` | `—` | 标题文字。 |
| `label` | `string` | `—` | 优先于 title 的标题。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 主体内容。 |

<a id="descriptions"></a>

## 描述列表 Descriptions

[文档示例](../../examples/descriptions.html) · [HTML](../../examples/html/descriptions.html) · [Vue](../../examples/vue/descriptions.vue) · [React](../../examples/react/descriptions.jsx)

### `cv-descriptions` · `CvDescriptions`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `—` | 标题文字。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `direction` | `string` | `—` | 设为 vertical 时文字在内容上面。 |
| `column` | `number` | `3` | 每行排列的项目数。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 放入 cv-descriptions-item。 |

### `cv-descriptions-item` · `CvDescriptionsItem`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | `—` | 项目名称。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 项目的值。 |

<a id="empty"></a>

## 空状态 Empty

[文档示例](../../examples/empty.html) · [HTML](../../examples/html/empty.html) · [Vue](../../examples/vue/empty.vue) · [React](../../examples/react/empty.jsx)

### `cv-empty` · `CvEmpty`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `—` | 标题文字。 |
| `description` | `string` | `暂无数据` | 说明文本，优先于 sub-title。 |
| `sub-title` | `string` | `—` | 补充说明。 |

| 插槽 | 说明 |
| --- | --- |
| `icon` | 自定义图标或插图。 |
| `默认` | 主体内容。 |
| `extra` | 操作按钮或链接。 |

<a id="image"></a>

## 图片 Image

[文档示例](../../examples/image.html) · [HTML](../../examples/html/image.html) · [Vue](../../examples/vue/image.vue) · [React](../../examples/react/image.jsx)

### `cv-image` · `CvImage`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `src` | `string` | `—` | 图片地址。 |
| `alt` | `string` | `—` | 图片替代文本。 |
| `fit` | `cover \| contain \| fill \| none \| scale-down` | `cover` | 图片适配方式。 |
| `lazy` | `boolean` | `false` | 浏览器延迟加载。 |
| `preview` | `boolean` | `false` | 点击放大，按 Escape 或点击预览关闭。 |
| `preview-src-list` | `string[]` | `—` | 仅启用当前图片的预览，未实现多图切换。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `load` | `string` | 加载成功的图片地址。 |
| `error` | `string` | 加载失败的图片地址。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `openPreview()` | `void` | 手动打开当前图片的预览。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 未提供图片或加载失败时的替代内容。 |

<a id="infinite-scroll"></a>

## 无限滚动 Infinite Scroll

[文档示例](../../examples/infinite-scroll.html) · [HTML](../../examples/html/infinite-scroll.html) · [Vue](../../examples/vue/infinite-scroll.vue) · [React](../../examples/react/infinite-scroll.jsx)

### `cv-infinite-scroll` · `CvInfiniteScroll`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `height` | `string` | `200px` | 滚动容器高度。 |
| `distance` | `number` | `12` | 距底部多少 px 触发。 |
| `delay` | `number` | `180` | 两次触发的最小间隔，单位 ms。 |
| `disabled` | `boolean` | `false` | 暂停触发 load。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `load` | `—` | 滚动接近底部，请追加内容或停止加载。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 滚动列表，可动态追加。 |

<a id="pagination"></a>

## 分页 Pagination

[文档示例](../../examples/pagination.html) · [HTML](../../examples/html/pagination.html) · [Vue](../../examples/vue/pagination.vue) · [React](../../examples/react/pagination.jsx)

### `cv-pagination` · `CvPagination`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `number` | `1` | 当前页码，从 1 开始。 |
| `value / model-value` | `number` | `1` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `current-page` | `number` | `1` | 初始页码，v-model:current-page 可单独回写。 |
| `page-size` | `number` | `10` | 每页条数，支持 v-model:page-size。 |
| `total` | `number` | `0` | 总记录数。 |
| `pager-count` | `number` | `7` | 最多显示的数字按钮数量，取 5 至 21 的奇数。 |
| `hide-on-single-page` | `boolean` | `false` | 仅一页时隐藏分页器。 |
| `page-count` | `number` | `自动计算` | 直接指定页数，优先于 total。 |
| `page-sizes` | `number[]` | `[10, 20, 50, 100]` | 可选的每页条数。 |
| `layout` | `string` | `prev,pager,next` | 用逗号组合 total、sizes、prev、pager、next、jumper。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `number` | 交互产生新值，v-model 据此回写。 |
| `input` | `number` | 值更新时触发。 |
| `change` | `number` | 选定或确认修改时触发。 |
| `current-change` | `number` | 页码更新。 |
| `size-change` | `number` | 每页条数更新，随后回到第一页。 |

<a id="progress"></a>

## 进度条 Progress

[文档示例](../../examples/progress.html) · [HTML](../../examples/html/progress.html) · [Vue](../../examples/vue/progress.vue) · [React](../../examples/react/progress.jsx)

### `cv-progress` · `CvProgress`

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
| `默认` | 替换直线进度条的百分比文本。 |

<a id="result"></a>

## 结果 Result

[文档示例](../../examples/result.html) · [HTML](../../examples/html/result.html) · [Vue](../../examples/vue/result.vue) · [React](../../examples/react/result.jsx)

### `cv-result` · `CvResult`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `—` | 标题文字。 |
| `description` | `string` | `—` | 说明文本，优先于 sub-title。 |
| `sub-title` | `string` | `—` | 补充说明。 |
| `icon` | `success \| warning \| error \| info` | `success` | 结果图标和颜色。 |

| 插槽 | 说明 |
| --- | --- |
| `icon` | 自定义图标或插图。 |
| `默认` | 主体内容。 |
| `extra` | 操作按钮或链接。 |

<a id="skeleton"></a>

## 骨架屏 Skeleton

[文档示例](../../examples/skeleton.html) · [HTML](../../examples/html/skeleton.html) · [Vue](../../examples/vue/skeleton.vue) · [React](../../examples/react/skeleton.jsx)

### `cv-skeleton` · `CvSkeleton`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `loading` | `boolean` | `true` | 为 false 时显示真实内容。 |
| `rows` | `number` | `3` | 正文行数，另含一行标题。 |
| `animated` | `boolean` | `false` | 默认骨架的渐变动画。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 加载结束后的内容。 |
| `template` | 自定义骨架。 |

<a id="table"></a>

## 表格 Table

[文档示例](../../examples/table.html) · [HTML](../../examples/html/table.html) · [Vue](../../examples/vue/table.vue) · [React](../../examples/react/table.jsx)

### `cv-table` · `CvTable`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `Row[]` | `[]` | 选中行。请传入来自 data 的原始行对象，需配置 selection 列。 |
| `data` | `object[]` | `[]` | 数据源。可通过 :data 或元素的 data 属性传入对象数组。 |
| `columns` | `Column[]` | `自动推断` | 列定义优先于子标签。字段支持 prop、dataKey 或 key，表头支持 label 或 title。可传入 formatter(row, column, value, index)。 |
| `selection` | `Row[]` | `[]` | 通过 :selection 或 .selection 控制选中行。 |
| `height` | `number` | `自适应` | 视口最大高度，单位 px。 |
| `row-height` | `number` | `42` | 行高，最小 24px。虚拟表格按固定行高计算。 |
| `filter-text` | `string` | `—` | 按单元格原始值过滤行。 |
| `show-overflow-tooltip` | `boolean` | `false` | 为单元格提供完整内容的原生标题提示。 |
| `highlight-current-row` | `boolean` | `false` | 点击时高亮当前行。 |
| `stripe` | `boolean` | `false` | 交替行底色。 |
| `border` | `boolean` | `false` | 显示单元格边框。 |
| `empty-text` | `string` | `暂无数据` | 无数据时的提示。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `selection-change` | `Row[]` | 勾选行或全选时回写 v-model。 |
| `sort-change` | `{ prop, order }` | 排序字段与方向。 |
| `row-click` | `Row` | 被点击的行对象。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `clearSelection()` | `void` | 取消所有勾选并触发 selection-change。 |
| `getSelectionRows()` | `Row[]` | 读取当前勾选的行。 |
| `scrollToRow(index)` | `void` | 滚动到指定行，下标从 0 开始。 |
| `sort(key, order?)` | `void` | 按列排序。order 为 ascending（默认）或 descending。 |

### `cv-table-column` · `CvTableColumn`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `prop` | `string` | `—` | 行对象中的字段名。 |
| `label` | `string` | `字段名` | 表头。 |
| `type` | `selection \| index` | `数据列` | 可选特殊列，分别表示勾选和序号。 |
| `sortable` | `boolean` | `false` | 允许点击表头切换排序。 |
| `width` | `number \| CSS 长度` | `auto` | 数字表示像素。 |

<a id="table-v2"></a>

## 虚拟化表格 Virtualized Table

[文档示例](../../examples/table-v2.html) · [HTML](../../examples/html/table-v2.html) · [Vue](../../examples/vue/table-v2.vue) · [React](../../examples/react/table-v2.jsx)

### `cv-table-v2` · `CvTableV2`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `Row[]` | `[]` | 选中行。请传入来自 data 的原始行对象，需配置 selection 列。 |
| `data` | `object[]` | `[]` | 数据源。可通过 :data 或元素的 data 属性传入对象数组。 |
| `columns` | `Column[]` | `自动推断` | 列定义优先于子标签。字段支持 prop、dataKey 或 key，表头支持 label 或 title。可传入 formatter(row, column, value, index)。 |
| `selection` | `Row[]` | `[]` | 通过 :selection 或 .selection 控制选中行。 |
| `height` | `number` | `310` | 视口最大高度，单位 px。 |
| `row-height` | `number` | `42` | 行高，最小 24px。虚拟表格按固定行高计算。 |
| `filter-text` | `string` | `—` | 按单元格原始值过滤行。 |
| `show-overflow-tooltip` | `boolean` | `false` | 为单元格提供完整内容的原生标题提示。 |
| `highlight-current-row` | `boolean` | `false` | 点击时高亮当前行。 |
| `stripe` | `boolean` | `false` | 交替行底色。 |
| `border` | `boolean` | `false` | 显示单元格边框。 |
| `empty-text` | `string` | `暂无数据` | 无数据时的提示。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `selection-change` | `Row[]` | 勾选行或全选时回写 v-model。 |
| `sort-change` | `{ prop, order }` | 排序字段与方向。 |
| `row-click` | `Row` | 被点击的行对象。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `clearSelection()` | `void` | 取消所有勾选并触发 selection-change。 |
| `getSelectionRows()` | `Row[]` | 读取当前勾选的行。 |
| `scrollToRow(index)` | `void` | 滚动到指定行，下标从 0 开始。 |
| `sort(key, order?)` | `void` | 按列排序。order 为 ascending（默认）或 descending。 |

### `cv-table-column` · `CvTableColumn`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `prop` | `string` | `—` | 行对象中的字段名。 |
| `label` | `string` | `字段名` | 表头。 |
| `type` | `selection \| index` | `数据列` | 可选特殊列，分别表示勾选和序号。 |
| `sortable` | `boolean` | `false` | 允许点击表头切换排序。 |
| `width` | `number \| CSS 长度` | `auto` | 数字表示像素。 |

<a id="tag"></a>

## 标签 Tag

[文档示例](../../examples/tag.html) · [HTML](../../examples/html/tag.html) · [Vue](../../examples/vue/tag.vue) · [React](../../examples/react/tag.jsx)

### `cv-tag` · `CvTag`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `primary \| success \| warning \| danger \| info` | `—` | 语义颜色。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `label` | `string` | `—` | 未传插槽时的标签名称。 |
| `closable` | `boolean` | `false` | 显示关闭按钮。 |
| `round` | `boolean` | `false` | 胶囊形外观。 |
| `effect` | `light \| dark \| plain` | `light` | 填充方式。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `close` | `—` | 关闭前触发，可调用 preventDefault() 阻止。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `close()` | `void` | 请求关闭标签。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 标签内容。 |

<a id="timeline"></a>

## 时间线 Timeline

[文档示例](../../examples/timeline.html) · [HTML](../../examples/html/timeline.html) · [Vue](../../examples/vue/timeline.vue) · [React](../../examples/react/timeline.jsx)

### `cv-timeline` · `CvTimeline`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `reverse` | `boolean` | `false` | 反转节点的视觉顺序。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 按顺序放置 cv-timeline-item。 |

### `cv-timeline-item` · `CvTimelineItem`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `timestamp` | `string` | `—` | 时间说明。 |
| `type` | `primary \| success \| warning \| danger \| info` | `—` | 语义颜色。 |
| `color` | `string` | `—` | 自定义节点颜色。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 事件描述。 |

<a id="tour"></a>

## 漫游式引导 Tour

[文档示例](../../examples/tour.html) · [HTML](../../examples/html/tour.html) · [Vue](../../examples/vue/tour.vue) · [React](../../examples/react/tour.jsx)

### `cv-tour` · `CvTour`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `boolean` | `false` | 控制引导显示，关闭时回写 false。 |
| `open` | `boolean` | `false` | 打开引导。 |
| `mask` | `boolean` | `true` | 引导时显示遮罩，使用字符串 false 关闭。 |
| `mask-color` | `string` | `—` | 引导遮罩的 CSS 颜色。 |
| `steps` | `Step[]` | `—` | 每项使用 target 选择器、title 和 description。 |
| `data` | `object[]` | `[]` | 未提供 steps 时的步骤数据源。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `boolean` | 调用 start 或关闭时回写。 |
| `change` | `number` | 切换后的步骤索引。 |
| `finish` | `—` | 完成最后一步。 |
| `close` | `—` | 引导结束或被关闭。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `start()` | `void` | 从第一步开始。 |
| `close()` | `void` | 关闭并取消高亮。 |

### `cv-tour-step` · `CvTourStep`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `target` | `string` | `—` | 目标元素选择器。 |
| `title` | `string` | `—` | 标题文字。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 步骤说明文本。 |

<a id="tree"></a>

## 树形控件 Tree

[文档示例](../../examples/tree.html) · [HTML](../../examples/html/tree.html) · [Vue](../../examples/vue/tree.vue) · [React](../../examples/react/tree.jsx)

### `cv-tree` · `CvTree`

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

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `node-click` | `TreeNode` | 被点击的节点。 |
| `update:modelValue` | `Key` | 点击节点文字时回写键。 |
| `input` | `Key` | 当前节点更新。 |
| `change` | `Key` | 选定节点。 |
| `check-change` | `Key[]` | 回写所有完全选中的键。部分选中的父节点显示横线，不进入数组。 |
| `node-expand` | `TreeNode` | 展开节点。 |
| `node-collapse` | `TreeNode` | 收起节点。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `filter(term)` | `void` | 按节点 label 筛选，传空字符串还原。 |
| `getCheckedKeys()` | `Key[]` | 获取勾选节点键。 |
| `getHalfCheckedKeys()` | `Key[]` | 获取部分选中的父节点键，包含深层祖先。 |
| `setCheckedKeys(keys)` | `void` | 按键设置勾选集合并更新父子状态，不派发用户交互事件。 |

<a id="tree-v2"></a>

## 虚拟化树形控件 Virtualized Tree

[文档示例](../../examples/tree-v2.html) · [HTML](../../examples/html/tree-v2.html) · [Vue](../../examples/vue/tree-v2.vue) · [React](../../examples/react/tree-v2.jsx)

### `cv-tree-v2` · `CvTreeV2`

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

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `node-click` | `TreeNode` | 被点击的节点。 |
| `update:modelValue` | `Key` | 点击节点文字时回写键。 |
| `input` | `Key` | 当前节点更新。 |
| `change` | `Key` | 选定节点。 |
| `check-change` | `Key[]` | 回写所有完全选中的键。部分选中的父节点显示横线，不进入数组。 |
| `node-expand` | `TreeNode` | 展开节点。 |
| `node-collapse` | `TreeNode` | 收起节点。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `filter(term)` | `void` | 按节点 label 筛选，传空字符串还原。 |
| `getCheckedKeys()` | `Key[]` | 获取勾选节点键。 |
| `getHalfCheckedKeys()` | `Key[]` | 获取部分选中的父节点键，包含深层祖先。 |
| `setCheckedKeys(keys)` | `void` | 按键设置勾选集合并更新父子状态，不派发用户交互事件。 |

<a id="statistic"></a>

## 统计 Statistic

[文档示例](../../examples/statistic.html) · [HTML](../../examples/html/statistic.html) · [Vue](../../examples/vue/statistic.vue) · [React](../../examples/react/statistic.jsx)

### `cv-statistic` · `CvStatistic`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `—` | 标题文字。 |
| `value` | `number` | `0` | 需要格式化的数值。 |
| `precision` | `number` | `0` | 小数位数，0 至 15。 |
| `prefix` | `string` | `—` | 数字前缀。 |
| `suffix` | `string` | `—` | 数字后缀或单位。 |

| 插槽 | 说明 |
| --- | --- |
| `prefix` | 自定义前缀。 |
| `suffix` | 自定义后缀。 |

<a id="segmented"></a>

## 分段控制器 Segmented

[文档示例](../../examples/segmented.html) · [HTML](../../examples/html/segmented.html) · [Vue](../../examples/vue/segmented.vue) · [React](../../examples/react/segmented.jsx)

### `cv-segmented` · `CvSegmented`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| number` | `空` | 选中的选项值。 |
| `value / model-value` | `string \| number` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `block` | `boolean` | `false` | 占满可用宽度。 |
| `direction` | `horizontal \| vertical` | `horizontal` | 排列方向。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| number` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| number` | 值更新时触发。 |
| `change` | `string \| number` | 选定或确认修改时触发。 |
