# 基础组件

> 由 `pnpm run docs` 从 `src/docs/api` 和组件目录生成。请修改源数据后重新生成。

[全部 API](README.md) · [开发手册](../DEVELOPMENT.md)

<a id="button"></a>

## 按钮 Button

[文档示例](../../examples/button.html) · [HTML](../../examples/html/button.html) · [Vue](../../examples/vue/button.vue) · [React](../../examples/react/button.jsx)

### `cv-button` · `CvButton`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `primary \| success \| warning \| danger \| info` | `—` | 外观类型，读取后移除宿主上的 type。通过 :type 动态切换，组内可继承。 |
| `native-type` | `button \| submit \| reset` | `button` | 原生按钮的表单行为，JS 属性为 nativeType。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `loading` | `boolean` | `false` | 显示加载指示器并阻止点击。 |
| `plain` | `boolean` | `false` | 朴素样式。 |
| `round` | `boolean` | `false` | 胶囊圆角。 |
| `circle` | `boolean` | `false` | 等宽高的圆形按钮。 |
| `dashed` | `boolean` | `false` | 虚线边框。 |
| `text` | `boolean` | `false` | 文字按钮。 |
| `bg` | `boolean` | `false` | 给文字按钮添加背景。 |
| `link` | `boolean` | `false` | 链接外观。 |
| `color` | `string` | `—` | CSS 颜色值，例如 #5754d9。 |
| `dark` | `boolean` | `false` | 深色背景适配。 |
| `icon` | `string` | `—` | Civic Icons 名称，如 search。 |
| `loading-icon` | `string` | `—` | 加载时替代默认旋转指示器的图标名。 |
| `auto-insert-space` | `boolean` | `false` | 自动分隔两个汉字。 |
| `autofocus` | `boolean` | `false` | 挂载后请求焦点。 |
| `aria-label` | `string` | `—` | 纯图标按钮的可访问名称。 |
| `tag` | `button \| a \| span \| div` | `button` | 内部渲染的元素。 |
| `href` | `string` | `—` | tag 为 a 时的链接地址。 |
| `target` | `string` | `—` | 链接打开位置。 |
| `rel` | `string` | `—` | 链接关系。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `MouseEvent` | 点击或键盘激活。调用 preventDefault() 可取消原生表单动作。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `ref` | `HTMLElement \| null` | 只读属性，内部交互元素，也可通过 ::part(button) 设置样式。 |
| `shouldAddSpace` | `boolean` | 只读属性，当前是否自动分隔文字。 |
| `size` | `string` | 当前生效尺寸，包含继承值。 |
| `type` | `string` | 当前生效的视觉类型，包含继承值。 |
| `disabled` | `boolean` | 当前是否禁用，包含继承状态。 |
| `click()` | `void` | 在可用状态触发点击。 |
| `focus(options?)` | `void` | 将焦点移至内部元素，参数为 FocusOptions。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 按钮文本及内容。 |
| `icon` | 自定义前置图标，优先于 icon。 |
| `loading` | 加载中的图标或内容。 |

### `cv-button-group` · `CvButtonGroup`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `primary \| success \| warning \| danger \| info` | `—` | 语义颜色。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `direction` | `horizontal \| vertical` | `horizontal` | 排列方向。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 一组 cv-button，子按钮可覆盖组的类型和尺寸。 |

<a id="border"></a>

## 边框 Border

[文档示例](../../examples/border.html) · [HTML](../../examples/html/border.html) · [Vue](../../examples/vue/border.vue) · [React](../../examples/react/border.jsx)

### `cv-border` · `CvBorder`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `string` | `solid` | CSS 边框样式，如 solid、dashed、dotted。 |
| `width` | `string` | `1px` | 边框宽度。 |
| `color` | `string` | `var(--line)` | 边框颜色。 |
| `radius` | `string` | `6px` | 圆角半径。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 子元素或文本。 |

<a id="color"></a>

## 色彩 Color

[文档示例](../../examples/color.html) · [HTML](../../examples/html/color.html) · [Vue](../../examples/vue/color.vue) · [React](../../examples/react/color.jsx)

### `cv-color` · `CvColor`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `color` | `string` | `var(--accent)` | CSS 颜色值，例如 #5754d9。 |
| `type` | `primary \| success \| warning \| danger \| info` | `—` | 语义颜色。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `select` | `string` | 点击色块后返回浏览器计算的背景色。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 色块上的说明，默认显示颜色值。 |

<a id="container"></a>

## 布局容器 Container

[文档示例](../../examples/container.html) · [HTML](../../examples/html/container.html) · [Vue](../../examples/vue/container.vue) · [React](../../examples/react/container.jsx)

### `cv-container` · `CvContainer`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `direction` | `horizontal \| vertical` | `自动` | 包含直属页头或页脚时自动纵向，其余情况横向。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 放置页头、侧栏、主体、页脚或嵌套容器。 |

### `cv-header` · `CvHeader`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `height` | `string` | `60px` | 区域高度，含 CSS 单位。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 子元素或文本。 |

### `cv-footer` · `CvFooter`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `height` | `string` | `60px` | 区域高度，含 CSS 单位。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 子元素或文本。 |

### `cv-aside` · `CvAside`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `width` | `string` | `300px` | 侧栏宽度。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 子元素或文本。 |

### `cv-main` · `CvMain`

| 插槽 | 说明 |
| --- | --- |
| `默认` | 可滚动的主体内容。 |

<a id="icon"></a>

## 图标 Icon

[文档示例](../../examples/icon.html) · [HTML](../../examples/html/icon.html) · [Vue](../../examples/vue/icon.vue) · [React](../../examples/react/icon.jsx)

### `cv-icon` · `CvIcon`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name` | `string` | `—` | 图标名，例如 arrow-right 或 rocket。 |
| `size` | `number \| CSS 长度` | `1em` | 数字按像素处理。 |
| `color` | `string` | `继承` | 主描边颜色。 |
| `variant` | `line \| duotone` | `line` | 双色模式单独着色细节路径。 |
| `accent` | `string` | `#12b3a1` | 细节颜色。 |
| `stroke-width` | `number` | `1.8` | 描边宽度，范围 0.5 至 4。 |
| `label` | `string` | `—` | 提供后 SVG 设置为图像角色，否则作为装饰隐藏。 |
| `spin` | `boolean` | `false` | 循环旋转，遵循减少动态效果偏好。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `getIcon(name)` | `Glyph \| undefined` | 模块导出，查找名称、分类与路径。 |
| `iconSvg(name, options?)` | `string` | 模块导出，生成 SVG 字符串。选项含 size、color、accent、variant、strokeWidth、label。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 自定义 SVG，优先于内置图标。 |

<a id="layout"></a>

## 布局 Layout

[文档示例](../../examples/layout.html) · [HTML](../../examples/html/layout.html) · [Vue](../../examples/vue/layout.vue) · [React](../../examples/react/layout.jsx)

### `cv-row` · `CvRow`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `tag` | `string` | `div` | 内部布局标签，例如 section、ul、div。 |
| `gutter` | `number` | `0` | 列间距，单位 px。 |
| `align` | `string` | `center` | 交叉轴对齐方式。 |
| `alignment` | `string` | `—` | 优先于 align。 |
| `justify` | `string` | `flex-start` | 主轴对齐方式。 |
| `direction` | `horizontal \| vertical` | `horizontal` | 排列方向。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 放置 cv-col，超过 24 栏自动换行。 |

### `cv-col` · `CvCol`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `tag` | `string` | `div` | 内部列标签，例如 li、article、div。 |
| `push` | `number` | `0` | 向后移动的栏数。 |
| `pull` | `number` | `0` | 向前移动的栏数。 |
| `xs` | `number` | `—` | 宽度小于 768px 时占用的栏数。 |
| `span` | `number` | `24` | 占用的栏数，范围 0 至 24。 |
| `sm` | `number` | `—` | 视口宽度达到 768px 后所占栏数，未指定时沿用上一档。 |
| `md` | `number` | `—` | 视口宽度达到 992px 后所占栏数，未指定时沿用上一档。 |
| `lg` | `number` | `—` | 视口宽度达到 1200px 后所占栏数，未指定时沿用上一档。 |
| `xl` | `number` | `—` | 视口宽度达到 1920px 后所占栏数，未指定时沿用上一档。 |
| `offset` | `number` | `0` | 左侧空出的栏数，范围 0 至 24。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 子元素或文本。 |

### `cv-layout` · `CvLayout`

| 插槽 | 说明 |
| --- | --- |
| `默认` | 块级布局包装容器。 |

<a id="link"></a>

## 链接 Link

[文档示例](../../examples/link.html) · [HTML](../../examples/html/link.html) · [Vue](../../examples/vue/link.vue) · [React](../../examples/react/link.jsx)

### `cv-link` · `CvLink`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `href` | `string` | `#` | 目标地址。 |
| `target` | `string` | `_self` | 打开方式。 |
| `type` | `primary \| success \| warning \| danger \| info` | `—` | 语义颜色。 |
| `underline` | `hover \| always \| never` | `hover` | 下划线显示方式。 |
| `icon` | `string` | `—` | 前置图标名。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `MouseEvent` | 激活链接，禁用时阻止跳转。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 链接内容。 |
| `icon` | 自定义前置图标。 |

<a id="text"></a>

## 文本 Text

[文档示例](../../examples/text.html) · [HTML](../../examples/html/text.html) · [Vue](../../examples/vue/text.vue) · [React](../../examples/react/text.jsx)

### `cv-text` · `CvText`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `color` | `string` | `—` | CSS 颜色值，例如 #5754d9。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `type` | `primary \| success \| warning \| danger \| info` | `—` | 语义颜色。 |
| `truncated` | `boolean` | `false` | 超出宽度时单行省略。 |
| `line-clamp` | `number` | `—` | 最多显示的行数，设置后启用多行省略。 |
| `tag` | `string` | `span` | 内部文字标签，如 span、p、strong、em、del、mark。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `isTruncated` | `boolean` | 只读，内容是否超出可显示的宽度或高度。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 子元素或文本。 |

<a id="scrollbar"></a>

## 滚动条 Scrollbar

[文档示例](../../examples/scrollbar.html) · [HTML](../../examples/html/scrollbar.html) · [Vue](../../examples/vue/scrollbar.vue) · [React](../../examples/react/scrollbar.jsx)

### `cv-scrollbar` · `CvScrollbar`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `id` | `string` | `—` | 同步到滚动内容容器的 ID。 |
| `tag` | `string` | `div` | 内容标签，如 div、ul、section。 |
| `native` | `boolean` | `false` | 使用浏览器自带的滚动条。 |
| `always` | `boolean` | `false` | 有溢出内容时始终显示滚动条。 |
| `min-size` | `number` | `20` | 滑块最小长度，单位 px。 |
| `noresize` | `boolean` | `false` | 不自动监听视口或内容尺寸变化。 |
| `mask` | `boolean \| top \| bottom \| left \| right` | `false` | 尚有可滚动内容时在相应边缘淡出。 |
| `role` | `string` | `region` | 滚动区域角色。 |
| `aria-label` | `string` | `—` | 无障碍名称。 |
| `aria-orientation` | `string` | `—` | 滚动方向。 |
| `tabindex` | `number` | `0` | 视口焦点顺序。 |
| `distance` | `number` | `0` | 距边缘多少像素触发 end-reached。 |
| `wrap-class` | `string` | `—` | 滚动容器类名。 |
| `view-class` | `string` | `—` | 内容容器类名。 |
| `wrap-style` | `string \| object \| array` | `—` | 滚动容器样式。 |
| `view-style` | `string \| object \| array` | `—` | 内容容器样式。 |
| `height` | `string` | `auto` | 滚动视口高度。 |
| `max-height` | `string` | `none` | 最大高度。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `end-reached` | `top \| bottom \| left \| right` | 向某方向滚动到边缘时触发。 |
| `scroll` | `{ scrollTop, scrollLeft }` | 滚动位置，单位 px。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `handleScroll()` | `void` | 手动处理滚动并派发事件。 |
| `update()` | `void` | 重新计算滑块位置、长度和边缘遮罩。 |
| `wrapRef` | `HTMLElement` | 只读，原生滚动容器。 |
| `setScrollTop(px)` | `void` | 设置纵向位置。 |
| `setScrollLeft(px)` | `void` | 设置横向位置。 |
| `scrollTo(x, y)` | `void` | 滚动到坐标，也可传入一个 ScrollToOptions 对象。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 滚动内容，视口可通过 ::part(wrap) 访问。 |

<a id="space"></a>

## 间距 Space

[文档示例](../../examples/space.html) · [HTML](../../examples/html/space.html) · [Vue](../../examples/vue/space.vue) · [React](../../examples/react/space.jsx)

### `cv-space` · `CvSpace`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `size` | `number \| [number, number] \| CSS 长度 \| small \| default \| large` | `8px` | 元素间距，数组依次指定水平和垂直距离。三个预设分别为 8、12、16px。 |
| `direction` | `horizontal \| vertical` | `horizontal` | 排列方向。 |
| `wrap` | `boolean` | `false` | 允许换行。 |
| `prefix-cls` | `string` | `cv-space` | 子元素插槽及分隔符的样式类前缀。 |
| `spacer` | `string \| number` | `—` | 相邻子元素之间的分隔符。 |
| `class` | `string` | `—` | 容器的附加类名。 |
| `style` | `string` | `—` | 容器的行内样式。 |
| `fill` | `boolean` | `false` | 允许子元素伸展填满可用宽度。 |
| `fill-ratio` | `number` | `100` | 子元素的起始占比。 |
| `align` | `string` | `center` | 交叉轴对齐方式。 |
| `alignment` | `string` | `—` | 优先于 align。 |
| `justify` | `string` | `flex-start` | 主轴对齐方式。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 子元素或文本。 |

<a id="splitter"></a>

## 分隔面板 Splitter

[文档示例](../../examples/splitter.html) · [HTML](../../examples/html/splitter.html) · [Vue](../../examples/vue/splitter.vue) · [React](../../examples/react/splitter.jsx)

### `cv-splitter` · `CvSplitter`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `v-model` | `(number \| string)[]` | `—` | 面板尺寸，末项填充剩余空间。拖动后回写各面板像素数。 |
| `sizes` | `(number \| string)[]` | `—` | 通过 :sizes 或 .sizes 设置各面板初始宽高。 |
| `direction` | `horizontal \| vertical` | `horizontal` | 排列方向。 |
| `layout` | `string` | `—` | 未设置 direction 时使用的排列方向。 |
| `lazy` | `boolean` | `false` | 拖动时仅移动分隔条，松开后更新尺寸。 |
| `height` | `string` | `200px` | 面板总高度。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `number[]` | 调整后的各面板像素数。 |
| `resize-start` | `number` | 开始拖动的分隔条下标。 |
| `resize` | `{ index, sizes }` | 分隔条下标与所有面板的新尺寸，单位为 px。 |
| `resize-end` | `number` | 结束拖动的分隔条下标。 |
| `collapse` | `{ index, type, sizes }` | 收起或展开面板，type 为 start 或 end。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 两个或更多 cv-splitter-panel。 |

### `cv-splitter-panel` · `CvSplitterPanel`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `size` | `number \| string` | `均分` | 初始尺寸，如 32% 或 180px。 |
| `min` | `number \| string` | `24` | 最小尺寸，支持像素和百分比。 |
| `max` | `number \| string` | `—` | 最大尺寸，支持像素和百分比。 |
| `resizable` | `boolean` | `true` | 允许鼠标或键盘调整相邻分隔条。 |
| `collapsible` | `boolean` | `false` | 显示折叠和展开按钮。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:size` | `number` | 调整后的面板尺寸，单位 px。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `splitterPanelRef` | `HTMLElement` | 当前分割面板元素。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 子元素或文本。 |
| `start-collapsible` | 自定义分隔条前侧折叠图标。 |
| `end-collapsible` | 自定义分隔条后侧折叠图标。 |

<a id="typography"></a>

## 排版 Typography

[文档示例](../../examples/typography.html) · [HTML](../../examples/html/typography.html) · [Vue](../../examples/vue/typography.vue) · [React](../../examples/react/typography.jsx)

### `cv-typography` · `CvTypography`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `size` | `number` | `16` | 字号，单位 px。 |
| `weight` | `string` | `400` | 字重。 |
| `line-height` | `number` | `1.6` | 行高倍数。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 子元素或文本。 |
