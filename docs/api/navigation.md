# 导航组件

> 由 `pnpm run docs` 从 `docs/data/api` 和组件目录生成。请修改源数据后重新生成。

[全部 API](README.md) · [开发手册](../developer.md)

<a id="affix"></a>

## 固钉 Affix

[文档示例](http://localhost:5173/examples/affix.html) · [HTML](../examples/html/affix.html) · [Vue](../examples/vue/affix.vue) · [React](../examples/react/affix.jsx)

### `csdn-affix` · `CsdnAffix`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `offset` | `number` | `0` | 与指定边缘的距离，单位 px。 |
| `target` | `string` | `—` | 限制吸附范围的容器选择器，也可通过 JS 传入元素。 |
| `z-index` | `number` | `100` | 吸附期间层级。 |
| `teleported` | `boolean` | `false` | 吸附时将内容挂到指定容器，解除吸附时还原。 |
| `append-to` | `string \| Element` | `body` | 开启 teleported 后使用的挂载容器。 |
| `position` | `top \| bottom` | `top` | 粘附的边缘。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `scroll` | `{ scrollTop, fixed }` | 滚动容器变化。 |
| `change` | `boolean` | 吸附状态切换。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `update()` | `void` | 重新测量吸附状态。 |
| `updateRoot()` | `void` | 重新检测滚动容器。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 要固定的元素，粘附范围由最近的滚动容器决定。 |

<a id="anchor"></a>

## 锚点 Anchor

[文档示例](http://localhost:5173/examples/anchor.html) · [HTML](../examples/html/anchor.html) · [Vue](../examples/vue/anchor.vue) · [React](../examples/react/anchor.jsx)

### `csdn-anchor` · `CsdnAnchor`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string` | `空` | 当前高亮的 href。 |
| `value / model-value` | `string` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `direction` | `horizontal \| vertical` | `vertical` | 排列方向。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |
| `container` | `string \| Element` | `window` | 滚动容器或选择器。 |
| `offset` | `number` | `0` | 锚点与滚动容器顶部的间距。 |
| `bound` | `number` | `15` | 锚点进入高亮区域的提前距离，单位 px。 |
| `duration` | `number` | `300` | 滚动动画毫秒数，0 表示立即定位。 |
| `marker` | `boolean` | `true` | 显示当前项边线。 |
| `type` | `default \| underline` | `default` | 选中项样式。 |
| `select-scroll-top` | `boolean` | `false` | 滚动到顶部时高亮第一节。关闭时清除高亮。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string` | 交互产生新值，v-model 据此回写。 |
| `input` | `string` | 值更新时触发。 |
| `change` | `string` | 选定或确认修改时触发。 |
| `click` | `MouseEvent` | 点击链接时触发。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `scrollTo(href)` | `void` | 按页内锚点定位并更新当前链接。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 放入锚点链接，支持嵌套。 |

### `csdn-anchor-link` · `CsdnAnchorLink`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `href` | `string` | `—` | 链接目标。 |
| `title` | `string` | `—` | 显示文本，未指定时使用 label 或内部文本。 |
| `label` | `string` | `—` | 项目文字。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 项目显示文本。 |

<a id="backtop"></a>

## 回到顶部 Backtop

[文档示例](http://localhost:5173/examples/backtop.html) · [HTML](../examples/html/backtop.html) · [Vue](../examples/vue/backtop.vue) · [React](../examples/react/backtop.jsx)

### `csdn-backtop` · `CsdnBacktop`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `target` | `string \| Element` | `window` | 滚动容器或选择器。找不到指定容器时按钮保持隐藏。 |
| `visibility-height` | `number` | `200` | 显示按钮所需的最小滚动距离，单位 px。 |
| `right` | `number` | `40` | 距窗口右侧像素数。 |
| `bottom` | `number` | `40` | 距窗口底部像素数。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `MouseEvent` | 点击后目标平滑滚动至顶部。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 自定义按钮图标。 |

<a id="breadcrumb"></a>

## 面包屑 Breadcrumb

[文档示例](http://localhost:5173/examples/breadcrumb.html) · [HTML](../examples/html/breadcrumb.html) · [Vue](../examples/vue/breadcrumb.vue) · [React](../examples/react/breadcrumb.jsx)

### `csdn-breadcrumb` · `CsdnBreadcrumb`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `separator-icon` | `string` | `—` | 替换文字分隔符的图标名称。 |
| `separator` | `string` | `/` | 面包屑分隔符。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `select` | `string \| number` | 选中项的标识。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 放入面包屑项目。 |

### `csdn-breadcrumb-item` · `CsdnBreadcrumbItem`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `href` | `string` | `—` | 链接目标。 |
| `index` | `string` | `下标` | 项目标识。 |
| `title` | `string` | `—` | 显示文本，未指定时使用 label 或内部文本。 |
| `label` | `string` | `—` | 项目文字。 |
| `to` | `string` | `—` | 目标 URL。 |
| `replace` | `boolean` | `false` | 跳转后替换本条历史。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 项目显示文本。 |

<a id="dropdown"></a>

## 下拉菜单 Dropdown

[文档示例](http://localhost:5173/examples/dropdown.html) · [HTML](../examples/html/dropdown.html) · [Vue](../examples/vue/dropdown.vue) · [React](../examples/react/dropdown.jsx)

### `csdn-dropdown` · `CsdnDropdown`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| number` | `空` | 最近选择的命令值。 |
| `value / model-value` | `string \| number` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `hide-on-click` | `boolean` | `true` | 选中后关闭下拉菜单。 |
| `label` | `string` | `更多操作` | 触发按钮的文字。 |
| `trigger` | `click \| hover \| focus \| contextmenu \| string[]` | `click` | 展开方式，支持组合。 |
| `loop` | `boolean` | `true` | 使用方向键时允许从末项跳到首项，或从首项跳到末项。 |
| `trigger-keys` | `string[]` | `Enter、Space、上下键` | 键盘展开时可用的按键代码。 |
| `split-button` | `boolean` | `false` | 左侧执行主操作，右侧展开菜单。选择菜单命令不会触发主操作。 |
| `type` | `primary \| success \| warning \| danger \| info` | `—` | 按钮主题，分离按钮两侧使用相同颜色。 |
| `button-props` | `object` | `—` | type、size 优先于同名属性。支持 color、plain、round、dashed、text、link、bg、dark、icon、loadingIcon、ariaLabel。分离按钮的 nativeType、onClick 只用于主按钮。loading 或 disabled 会停用两侧并收起菜单。 |
| `max-height` | `number` | `300` | 菜单最大高度，单位 px。 |
| `placement` | `string` | `bottom-end` | 显示位置，空间不足时自动翻转。 |
| `effect` | `light \| dark` | `light` | 面板主题。 |
| `virtual-triggering` | `boolean` | `false` | 绑定外部触发器。 |
| `virtual-ref` | `Element \| string` | `—` | 外部元素或选择器。 |
| `show-timeout` | `number` | `100` | 悬停展开延时。 |
| `hide-timeout` | `number` | `150` | 离开后的关闭延时。 |
| `role` | `string` | `menu` | 面板的无障碍角色。 |
| `tabindex` | `number` | `0` | 触发器焦点顺序。 |
| `popper-class` | `string` | `—` | 面板附加类名。 |
| `popper-style` | `string \| object` | `—` | 面板样式。 |
| `persistent` | `boolean` | `false` | 关闭后保留面板节点。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| number` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| number` | 值更新时触发。 |
| `change` | `string \| number` | 选定或确认修改时触发。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `click` | `MouseEvent` | 分离模式下仅点击主按钮时触发。 |
| `command` | `string \| number` | 用户选中的命令。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `handleOpen()` | `void` | 展开浮层。 |
| `handleClose()` | `void` | 关闭浮层。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 自定义触发器文字。 |
| `trigger` | 使用声明式子项时提供触发器文字。 |
| `dropdown` | 覆盖整个菜单内容。 |
| `icon` | 按钮前置图标。 |
| `arrow` | 展开按钮图标。 |

### `csdn-dropdown-item` · `CsdnDropdownItem`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `command` | `string` | `下标` | 选项对应的命令值。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `title` | `string` | `—` | 显示文本，未指定时使用 label 或内部文本。 |
| `label` | `string` | `—` | 项目文字。 |
| `divided` | `boolean` | `false` | 在此项前添加分隔线。 |
| `icon` | `string` | `—` | 命令图标。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 项目显示文本。 |
| `icon` | 自定义命令图标，优先于 icon 属性。 |

<a id="menu"></a>

## 菜单 Menu

[文档示例](http://localhost:5173/examples/menu.html) · [HTML](../examples/html/menu.html) · [Vue](../examples/vue/menu.vue) · [React](../examples/react/menu.jsx)

### `csdn-menu` · `CsdnMenu`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| number` | `空` | 当前激活菜单项的 index 或 value。 |
| `value / model-value` | `string \| number` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `mode` | `horizontal \| vertical` | `vertical` | 排列方向。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |
| `router` | `boolean \| { push(to), replace?(to) }` | `false` | 启用后按 route 或 index 跳转。传 true 使用浏览器导航，传路由实例则等待 push 或 replace 完成后再切换选中项。 |
| `collapse` | `boolean` | `false` | 收窄竖向菜单，只保留图标或标题摘要。 |
| `collapse-transition` | `boolean` | `true` | 启用菜单箭头过渡。 |
| `ellipsis` | `boolean` | `true` | 水平空间不足时将多余选项收进更多菜单。 |
| `ellipsis-icon` | `string` | `more` | 更多菜单图标。 |
| `menu-trigger` | `hover \| click` | `hover` | 横向和折叠菜单的子菜单触发方式。 |
| `close-on-click-outside` | `boolean` | `false` | 点击外部时收起竖向子菜单。 |
| `background-color` | `string` | `—` | 菜单背景。 |
| `text-color` | `string` | `—` | 菜单文字颜色。 |
| `active-text-color` | `string` | `—` | 当前项文字颜色。 |
| `popper-class` | `string` | `—` | 子菜单附加类名。 |
| `popper-style` | `string \| object` | `—` | 子菜单样式。 |
| `popper-offset` | `number` | `6` | 子菜单距离触发项的像素数。 |
| `show-timeout` | `number` | `120` | 悬停展开延时。 |
| `hide-timeout` | `number` | `220` | 移出收起延时。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `default-active` | `string` | `—` | 初始激活项。 |
| `default-openeds` | `Key[]` | `—` | 初始展开的子菜单。 |
| `unique-opened` | `boolean` | `false` | 同一级仅展开一项。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| number` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| number` | 值更新时触发。 |
| `change` | `string \| number` | 选定或确认修改时触发。 |
| `select` | `string \| number` | Vue 回调依次接收 index、indexPath 和包含路由的菜单项。HTML 通过 event.detail、event.indexPath 和 event.item 获取。 |
| `route-error` | `{ index, route, error }` | 路由跳转抛出异常时触发，保留原有选中项。 |
| `open` | `Key` | 展开子菜单。 |
| `close` | `Key` | 收起子菜单。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `open(index)` | `void` | 展开子菜单和父菜单。 |
| `close(index)` | `void` | 收起指定子菜单。 |
| `handleResize()` | `void` | 重新布局并将活动项滚入可见范围。 |
| `updateActiveIndex(index)` | `void` | 切换活动项。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 菜单项可嵌套形成子菜单。 |

### `csdn-menu-item` · `CsdnMenuItem`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `index` | `string` | `下标` | 项目标识。 |
| `title` | `string` | `—` | 显示文本，未指定时使用 label 或内部文本。 |
| `label` | `string` | `—` | 项目文字。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `icon` | `string` | `—` | 项目图标。 |
| `route` | `string \| object` | `index` | 菜单启用 router 时的跳转目标。原生模式支持 path、query 和 hash，路由实例模式可传命名路由。 |
| `replace` | `boolean` | `false` | 替换当前历史记录。 |
| `expand-close-icon` | `string` | `—` | 普通菜单收起子项时的图标，需配合 expand-open-icon。 |
| `expand-open-icon` | `string` | `—` | 普通菜单展开子项时的图标。 |
| `collapse-close-icon` | `string` | `—` | 窄菜单收起子项时的图标，需配合 collapse-open-icon。 |
| `collapse-open-icon` | `string` | `—` | 窄菜单展开子项时的图标。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `MouseEvent` | 项目点击。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 项目显示文本。 |
| `title` | 菜单项标题。 |
| `icon` | 菜单项图标。 |

<a id="page-header"></a>

## 页头 Page Header

[文档示例](http://localhost:5173/examples/page-header.html) · [HTML](../examples/html/page-header.html) · [Vue](../examples/vue/page-header.vue) · [React](../examples/react/page-header.jsx)

### `csdn-page-header` · `CsdnPageHeader`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `icon` | `string` | `back` | 返回图标，传入空字符串或 none 可隐藏图标。 |
| `title` | `string` | `返回` | 返回按钮的文字。 |
| `content` | `string` | `—` | 主标题。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `back` | `—` | 点击返回，需自行处理导航。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 标题栏下方内容。 |
| `extra` | 右侧操作区。 |
| `icon` | 覆盖返回图标。 |
| `title` | 返回文字。 |
| `content` | 主标题内容。 |
| `breadcrumb` | 页头上方面包屑。 |

<a id="steps"></a>

## 步骤条 Steps

[文档示例](http://localhost:5173/examples/steps.html) · [HTML](../examples/html/steps.html) · [Vue](../examples/vue/steps.vue) · [React](../examples/react/steps.jsx)

### `csdn-steps` · `CsdnSteps`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `active` | `number` | `0` | 当前步骤下标，从 0 开始。之前的步骤显示为完成。 |
| `direction` | `horizontal \| vertical` | `horizontal` | 排列方向。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |
| `space` | `number \| string` | `—` | 步骤间距，支持 CSS 长度。 |
| `process-status` | `wait \| process \| finish \| success \| error` | `process` | 当前步骤状态。 |
| `finish-status` | `wait \| process \| finish \| success \| error` | `finish` | 已完成步骤的状态。finish 保留序号，success 显示对勾。 |
| `align-center` | `boolean` | `false` | 水平居中对齐。 |
| `simple` | `boolean` | `false` | 简洁模式，隐藏描述。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `number` | 新下标由 event.detail 提供，旧下标由 event.previous 提供。Vue 回调接收新旧下标两个参数。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 声明步骤。 |
| `icon-index` | 通过 icon-0、title-0、description-0 等名称覆盖指定步骤。 |

### `csdn-step` · `CsdnStep`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `—` | 显示文本，未指定时使用 label 或内部文本。 |
| `label` | `string` | `—` | 项目文字。 |
| `icon` | `string` | `—` | 当前步骤和未完成步骤的图标名称。 |
| `description` | `string` | `—` | 步骤说明。 |
| `status` | `wait \| process \| finish \| success \| error` | `—` | 覆盖当前步骤的状态。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 项目显示文本。 |
| `icon` | 自定义步骤图标。 |
| `title` | 自定义步骤标题。 |
| `description` | 自定义步骤说明。 |

<a id="tabs"></a>

## 标签页 Tabs

[文档示例](http://localhost:5173/examples/tabs.html) · [HTML](../examples/html/tabs.html) · [Vue](../examples/vue/tabs.vue) · [React](../examples/react/tabs.jsx)

### `csdn-tabs` · `CsdnTabs`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string` | `首项` | 选中的面板名称。 |
| `value / model-value` | `string` | `首项` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `active-name` | `string` | `—` | 指定当前面板名，可改用 v-model。 |
| `closable` | `boolean` | `false` | 显示关闭按钮。 |
| `type` | `card \| border-card` | `常规` | 设置标签或整个区域的卡片边框。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `default-value` | `string` | `—` | 没有绑定值时选中的名称。 |
| `addable` | `boolean` | `false` | 显示新增按钮。 |
| `editable` | `boolean` | `false` | 同时允许新增和关闭。 |
| `tab-position` | `top \| bottom \| left \| right` | `top` | 标签栏方位。 |
| `stretch` | `boolean` | `false` | 平均分配标签宽度。 |
| `tabindex` | `number` | `0` | 活动标签的键盘顺序。 |
| `before-leave` | `(next, previous) => boolean \| Promise` | `—` | 切换前检查，返回 false 或拒绝 Promise 可阻止切换。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string` | 交互产生新值，v-model 据此回写。 |
| `input` | `string` | 值更新时触发。 |
| `change` | `string` | 选定或确认修改时触发。 |
| `tab-click` | `string` | 被点击的面板名称。 |
| `tab-remove` | `string` | 点击关闭按钮或按 Delete、Backspace 时触发。可调用 preventDefault() 阻止。禁用面板不可关闭。 |
| `tab-change` | `Key` | 切换后的名称。 |
| `tab-add` | `void` | 点击新增。 |
| `edit` | `object` | 新增或移除标签。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `currentName` | `Key` | 当前面板名称。 |
| `tabNavRef` | `TabsInstance` | 标签导航实例。 |
| `scrollToActiveTab()` | `void` | 将活动标签滚动至可视区域。 |
| `removeFocus()` | `void` | 移除标签焦点。 |
| `tabListRef` | `HTMLElement` | 导航栏元素。 |
| `tabBarRef` | `{ ref, update }` | 通过 ref 读取活动标签元素，通过 update() 刷新定位。 |
| `update()` | `void` | 刷新并定位当前标签。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 放入 csdn-tab-pane。 |
| `add-icon` | 新增按钮内容。 |
| `addIcon` | 新增按钮内容别名。 |

### `csdn-tab-pane` · `CsdnTabPane`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name` | `string` | `下标字符串` | 面板标识。 |
| `label` | `string \| ReactElement` | `—` | 选项卡名称。React 也可直接传入 JSX 元素。 |
| `title` | `string` | `—` | 未提供 label 时的标题。 |
| `closable` | `boolean` | `false` | 允许单独关闭当前标签页。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `lazy` | `boolean` | `false` | 首次激活时再投影面板内容。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 主体内容。 |
| `label` | 自定义标题，可包含图标、动态文字与交互内容。HTML 和 React 使用 slot="label"，Vue 使用 #label。 |
