# 导航组件

> 由 `pnpm run docs` 从 `src/docs/api` 和组件目录生成。请修改源数据后重新生成。

[全部 API](README.md) · [开发手册](../DEVELOPMENT.md)

<a id="affix"></a>

## 固钉 Affix

[文档示例](../../examples/affix.html) · [HTML](../../examples/html/affix.html) · [Vue](../../examples/vue/affix.vue) · [React](../../examples/react/affix.jsx)

### `cv-affix` · `CvAffix`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `offset` | `number` | `0` | 与指定边缘的距离，单位 px。 |
| `position` | `top \| bottom` | `top` | 粘附的边缘。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 要固定的元素，粘附范围由最近的滚动容器决定。 |

<a id="anchor"></a>

## 锚点 Anchor

[文档示例](../../examples/anchor.html) · [HTML](../../examples/html/anchor.html) · [Vue](../../examples/vue/anchor.vue) · [React](../../examples/react/anchor.jsx)

### `cv-anchor` · `CvAnchor`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string` | `空` | 当前高亮的 href。 |
| `value / model-value` | `string` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `direction` | `horizontal \| vertical` | `vertical` | 排列方向。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string` | 交互产生新值，v-model 据此回写。 |
| `input` | `string` | 值更新时触发。 |
| `change` | `string` | 选定或确认修改时触发。 |

### `cv-anchor-link` · `CvAnchorLink`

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

[文档示例](../../examples/backtop.html) · [HTML](../../examples/html/backtop.html) · [Vue](../../examples/vue/backtop.vue) · [React](../../examples/react/backtop.jsx)

### `cv-backtop` · `CvBacktop`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `target` | `string` | `window` | 滚动容器的 CSS 选择器。 |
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

[文档示例](../../examples/breadcrumb.html) · [HTML](../../examples/html/breadcrumb.html) · [Vue](../../examples/vue/breadcrumb.vue) · [React](../../examples/react/breadcrumb.jsx)

### `cv-breadcrumb` · `CvBreadcrumb`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `separator-icon` | `string` | `—` | 替换文字分隔符的图标名称。 |
| `separator` | `string` | `/` | 面包屑分隔符。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `select` | `string \| number` | 选中项的标识。 |

### `cv-breadcrumb-item` · `CvBreadcrumbItem`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `href` | `string` | `—` | 链接目标。 |
| `index` | `string` | `下标` | 项目标识。 |
| `title` | `string` | `—` | 显示文本，未指定时使用 label 或内部文本。 |
| `label` | `string` | `—` | 项目文字。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 项目显示文本。 |

<a id="dropdown"></a>

## 下拉菜单 Dropdown

[文档示例](../../examples/dropdown.html) · [HTML](../../examples/html/dropdown.html) · [Vue](../../examples/vue/dropdown.vue) · [React](../../examples/react/dropdown.jsx)

### `cv-dropdown` · `CvDropdown`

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
| `trigger` | `click \| hover` | `click` | 展开菜单的方式。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| number` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| number` | 值更新时触发。 |
| `change` | `string \| number` | 选定或确认修改时触发。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `command` | `string \| number` | 用户选中的命令。 |

### `cv-dropdown-item` · `CvDropdownItem`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `command` | `string` | `下标` | 选项对应的命令值。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `title` | `string` | `—` | 显示文本，未指定时使用 label 或内部文本。 |
| `label` | `string` | `—` | 项目文字。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 项目显示文本。 |

<a id="menu"></a>

## 菜单 Menu

[文档示例](../../examples/menu.html) · [HTML](../../examples/html/menu.html) · [Vue](../../examples/vue/menu.vue) · [React](../../examples/react/menu.jsx)

### `cv-menu` · `CvMenu`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| number` | `空` | 当前激活菜单项的 index 或 value。 |
| `value / model-value` | `string \| number` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `mode` | `horizontal \| vertical` | `vertical` | 排列方向。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| number` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| number` | 值更新时触发。 |
| `change` | `string \| number` | 选定或确认修改时触发。 |
| `select` | `string \| number` | 选中项的标识。 |

### `cv-menu-item` · `CvMenuItem`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `index` | `string` | `下标` | 项目标识。 |
| `title` | `string` | `—` | 显示文本，未指定时使用 label 或内部文本。 |
| `label` | `string` | `—` | 项目文字。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 项目显示文本。 |

<a id="page-header"></a>

## 页头 Page Header

[文档示例](../../examples/page-header.html) · [HTML](../../examples/html/page-header.html) · [Vue](../../examples/vue/page-header.vue) · [React](../../examples/react/page-header.jsx)

### `cv-page-header` · `CvPageHeader`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `icon` | `string` | `back` | 返回图标，none 表示隐藏。 |
| `title` | `string` | `返回` | 返回按钮的文字。 |
| `content` | `string` | `—` | 主标题。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `back` | `—` | 点击返回，需自行处理导航。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 追加在主标题后。 |
| `extra` | 右侧操作区。 |

<a id="steps"></a>

## 步骤条 Steps

[文档示例](../../examples/steps.html) · [HTML](../../examples/html/steps.html) · [Vue](../../examples/vue/steps.vue) · [React](../../examples/react/steps.jsx)

### `cv-steps` · `CvSteps`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `active` | `number` | `0` | 当前步骤下标，从 0 开始。之前的步骤显示为完成。 |
| `direction` | `horizontal \| vertical` | `horizontal` | 排列方向。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |

### `cv-step` · `CvStep`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `—` | 显示文本，未指定时使用 label 或内部文本。 |
| `label` | `string` | `—` | 项目文字。 |
| `icon` | `string` | `—` | 当前步骤和未完成步骤的图标名称。 |
| `description` | `string` | `—` | 步骤说明。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 项目显示文本。 |

<a id="tabs"></a>

## 标签页 Tabs

[文档示例](../../examples/tabs.html) · [HTML](../../examples/html/tabs.html) · [Vue](../../examples/vue/tabs.vue) · [React](../../examples/react/tabs.jsx)

### `cv-tabs` · `CvTabs`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string` | `首项` | 选中的面板名称。 |
| `value / model-value` | `string` | `首项` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `active-name` | `string` | `—` | 指定当前面板名，可改用 v-model。 |
| `closable` | `boolean` | `false` | 显示关闭按钮。 |
| `type` | `card \| border-card` | `常规` | 设置标签或整个区域的卡片边框。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string` | 交互产生新值，v-model 据此回写。 |
| `input` | `string` | 值更新时触发。 |
| `change` | `string` | 选定或确认修改时触发。 |
| `tab-click` | `string` | 被点击的面板名称。 |
| `tab-remove` | `string` | 即将移除的面板名称，可调用 preventDefault() 阻止。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 放入 cv-tab-pane。 |

### `cv-tab-pane` · `CvTabPane`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name` | `string` | `下标字符串` | 面板标识。 |
| `label` | `string` | `—` | 选项卡名称。 |
| `title` | `string` | `—` | 未提供 label 时的标题。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 主体内容。 |
