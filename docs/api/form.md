# 表单组件

> 由 `pnpm run docs` 从 `src/docs/api` 和组件目录生成。请修改源数据后重新生成。

[全部 API](README.md) · [开发手册](../DEVELOPMENT.md)

<a id="autocomplete"></a>

## 自动补全 Autocomplete

[文档示例](../../examples/autocomplete.html) · [HTML](../../examples/html/autocomplete.html) · [Vue](../../examples/vue/autocomplete.vue) · [React](../../examples/react/autocomplete.jsx)

### `cv-autocomplete` · `CvAutocomplete`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string` | `空` | 输入的文本，选择候选后采用其 label。 |
| `value / model-value` | `string` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `props` | `object` | `—` | 可用 label、value、disabled 和 children 指定数据字段名。 |
| `placement` | `string` | `自动` | 面板方位和对齐，如 top-start。 |
| `offset` | `number` | `7` | 面板与触发器间距。 |
| `name` | `string` | `—` | 内部原生控件名称。 |
| `aria-label` | `string` | `—` | 控件的无障碍名称。 |
| `tabindex` | `number` | `—` | 控件焦点顺序。 |
| `loading` | `boolean` | `false` | 等待数据时显示加载提示。 |
| `loading-text` | `string` | `加载中…` | 加载提示。 |
| `no-data-text` | `string` | `暂无数据` | 无数据时显示的文字。 |
| `no-match-text` | `string` | `暂无匹配项` | 没有匹配项时的提示。 |
| `popper-class` | `string` | `—` | 面板附加类名。 |
| `value-key` | `string` | `—` | 对象的唯一键，自动补全中指定显示内容字段。 |
| `debounce` | `number` | `300` | 远程查询防抖毫秒数。 |
| `loop-navigation` | `boolean` | `true` | 键盘可在首尾循环。 |
| `validate-event` | `boolean` | `true` | 字段交互触发表单校验。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |
| `data` | `object[]` | `[]` | 没有 options 或子选项时使用的备选数据源。 |
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `placeholder` | `string` | `请输入` | 空值时的占位提示。 |
| `fetch-suggestions` | `(query, done) => void \| Promise<Option[]>` | `—` | 通过回调或返回值提供候选列表。 |
| `trigger-on-focus` | `boolean` | `true` | 聚焦时请求候选项。 |
| `highlight-first-item` | `boolean` | `false` | 高亮第一条结果。 |
| `select-when-unmatched` | `boolean` | `false` | 没有选项时按回车提交输入。 |
| `hide-loading` | `boolean` | `false` | 请求期间隐藏加载状态。 |
| `clearable` | `boolean` | `false` | 显示清除按钮。 |
| `teleported` | `boolean` | `true` | 默认在浏览器顶层展开。设为 false 时在组件内部定位。 |
| `append-to` | `string \| Element` | `—` | 指定浮层容器，可传 CSS 选择器或已挂载的元素。 |
| `popper-options` | `object` | `—` | 支持 placement 以及 offset、flip 两个修饰器的偏移和备选方位。 |
| `fallback-placements` | `string[]` | `—` | 首选方向空间不足时按顺序尝试的方位。 |
| `persistent` | `boolean` | `false` | 关闭后在组件内部保留面板节点。 |
| `popper-style` | `string \| object` | `—` | 设置下拉面板样式，可传 CSS 文本或样式对象。 |
| `autocomplete` | `string` | `off` | 原生输入框的自动补全策略。 |
| `fit-input-width` | `boolean \| number` | `—` | 设为 true 采用触发器宽度，也可指定像素值。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string` | 交互产生新值，v-model 据此回写。 |
| `input` | `string` | 值更新时触发。 |
| `change` | `string` | 选定或确认修改时触发。 |
| `select` | `Option` | 返回选中的对象，包含 label 与 value。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `focus` | `FocusEvent` | 控件获得焦点。 |
| `blur` | `FocusEvent` | 控件失去焦点。 |
| `popup-scroll` | `{ scrollTop, scrollLeft }` | 下拉列表滚动。 |
| `end-reached` | `top \| bottom \| left \| right` | 滚动至边缘时返回方向。 |
| `search-error` | `unknown` | 异步查询失败。 |
| `clear` | `void` | 清空输入。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `focus()` | `void` | 聚焦当前控件。 |
| `blur()` | `void` | 移除焦点并关闭浮层。 |
| `close()` | `void` | 收起面板。 |
| `inputRef` | `HTMLInputElement \| null` | 只读，面板的搜索框或当前输入框。 |
| `activated` | `boolean` | 候选面板是否已展开。 |
| `handleSelect(item)` | `void` | 选中一条候选数据。 |
| `handleKeyEnter(event?)` | `void` | 确认高亮项，未高亮时选第一条可用项。 |
| `highlightedIndex` | `number` | 高亮下标，-1 表示没有高亮。 |
| `highlight(index)` | `void` | 高亮并滚动到候选项。 |
| `loading` | `boolean` | 是否正在获取数据。 |
| `popperRef` | `HTMLElement \| null` | 候选面板元素。 |
| `suggestions` | `Option[]` | 当前可选数据。 |
| `getData(query)` | `void` | 按关键词请求或过滤候选项。 |

| 插槽 | 说明 |
| --- | --- |
| `header` | 下拉选项上方的说明。 |
| `footer` | 下拉选项下方的说明。 |
| `empty` | 空列表内容。 |
| `loading` | 等待返回时的内容。 |
| `prefix` | 输入框装饰。 |
| `suffix` | 输入框装饰。 |
| `prepend` | 输入框装饰。 |
| `append` | 输入框装饰。 |

### `cv-option` · `CvOption`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | `—` | 显示名称，默认使用内部文本。 |
| `value` | `string` | `—` | 选项值，默认使用内部文本。 |
| `disabled` | `boolean` | `false` | 禁止选择。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 选项名称。 |

<a id="cascader"></a>

## 级联选择器 Cascader

[文档示例](../../examples/cascader.html) · [HTML](../../examples/html/cascader.html) · [Vue](../../examples/vue/cascader.vue) · [React](../../examples/react/cascader.jsx)

### `cv-cascader` · `CvCascader`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `Key[] \| Key[][]` | `空` | 单选返回完整键路径，多选返回路径数组。 |
| `value / model-value` | `Key[] \| Key[][]` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `props` | `object` | `—` | 可配置字段映射、multiple、emitPath、checkStrictly、expandTrigger、hoverThreshold、showPrefix、checkOnClickNode、checkOnClickLeaf、lazy 和 lazyLoad。 |
| `placement` | `string` | `自动` | 面板方位和对齐，如 top-start。 |
| `offset` | `number` | `7` | 面板与触发器间距。 |
| `name` | `string` | `—` | 内部原生控件名称。 |
| `aria-label` | `string` | `—` | 控件的无障碍名称。 |
| `tabindex` | `number` | `—` | 控件焦点顺序。 |
| `loading` | `boolean` | `false` | 等待数据时显示加载提示。 |
| `loading-text` | `string` | `加载中…` | 加载提示。 |
| `no-data-text` | `string` | `暂无数据` | 无数据时显示的文字。 |
| `no-match-text` | `string` | `暂无匹配项` | 没有匹配项时的提示。 |
| `popper-class` | `string` | `—` | 面板附加类名。 |
| `value-key` | `string` | `—` | 对象的唯一键，自动补全中指定显示内容字段。 |
| `debounce` | `number` | `300` | 远程查询防抖毫秒数。 |
| `loop-navigation` | `boolean` | `true` | 键盘可在首尾循环。 |
| `validate-event` | `boolean` | `true` | 字段交互触发表单校验。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |
| `data` | `object[]` | `[]` | 没有 options 或子选项时使用的备选数据源。 |
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `clear-icon` | `string` | `close` | 清除图标。 |
| `collapse-tags` | `boolean` | `false` | 限制可见标签数量，其余折叠显示。 |
| `collapse-tags-tooltip` | `boolean` | `false` | 悬停时查看全部标签。 |
| `max-collapse-tags` | `number` | `1` | 折叠后最多保留的标签数。 |
| `suffix-icon` | `string` | `arrow-down` | 下拉图标。 |
| `id` | `string` | `—` | 宿主元素的 ID。 |
| `value-on-clear` | `unknown \| (() => unknown)` | `空字符串` | 清空单选时写入的值，级联路径和多选清空为数组。 |
| `automatic-dropdown` | `boolean` | `false` | 聚焦触发器时打开面板。 |
| `show-last-level` | `boolean` | `false` | 只显示末级名称。 |
| `placeholder` | `string` | `请选择` | 空值时的占位提示。 |
| `multiple` | `boolean` | `false` | 允许多选。 |
| `filterable` | `boolean` | `false` | 显示搜索框，按名称过滤。 |
| `clearable` | `boolean` | `false` | 提供清空操作。 |
| `separator` | `string` | ` / ` | 路径分隔符。 |
| `show-all-levels` | `boolean` | `true` | 显示完整路径。 |
| `filter-method` | `(option, query) => boolean` | `—` | 自定义候选路径筛选。 |
| `teleported` | `boolean` | `true` | 默认在浏览器顶层展开。设为 false 时在组件内部定位。 |
| `append-to` | `string \| Element` | `—` | 指定浮层容器，可传 CSS 选择器或已挂载的元素。 |
| `popper-options` | `object` | `—` | 支持 placement 以及 offset、flip 两个修饰器的偏移和备选方位。 |
| `fallback-placements` | `string[]` | `—` | 首选方向空间不足时按顺序尝试的方位。 |
| `persistent` | `boolean` | `false` | 关闭后在组件内部保留面板节点。 |
| `popper-style` | `string \| object` | `—` | 设置下拉面板样式，可传 CSS 文本或样式对象。 |
| `autocomplete` | `string` | `off` | 原生输入框的自动补全策略。 |
| `effect` | `string` | `light` | dark 使用深色面板。 |
| `empty-values` | `unknown[]` | `[]` | 认作空值的单选值列表，匹配时显示占位文字。 |
| `fit-input-width` | `boolean \| number` | `false` | true 跟随触发器宽度，数字指定面板像素宽度。 |
| `before-filter` | `(query) => boolean \| Promise` | `—` | 筛选前校验。返回 false 或拒绝 Promise 时保留上次结果。 |
| `show-checked-strategy` | `parent \| child` | `child` | 级联多选全部勾选时，parent 用上层路径汇总显示，绑定值仍为已选叶子。 |
| `virtual-scroll` | `boolean` | `false` | 仅渲染当前滚动区域附近的级联节点。 |
| `height` | `number` | `204` | 虚拟滚动时每列可见高度，单位 px。 |
| `item-size` | `number` | `34` | 虚拟滚动时每项高度，单位 px。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `Key[] \| Key[][]` | 交互产生新值，v-model 据此回写。 |
| `input` | `Key[] \| Key[][]` | 值更新时触发。 |
| `change` | `Key[] \| Key[][]` | 选定或确认修改时触发。 |
| `select` | `Option` | 返回选中的对象，包含 label 与 value。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `focus` | `FocusEvent` | 控件获得焦点。 |
| `blur` | `FocusEvent` | 控件失去焦点。 |
| `popup-scroll` | `{ scrollTop, scrollLeft }` | 下拉列表滚动。 |
| `end-reached` | `top \| bottom \| left \| right` | 滚动至边缘时返回方向。 |
| `search-error` | `unknown` | 异步查询失败。 |
| `remove-tag` | `Key` | 多选时取消选中。 |
| `clear` | `新值` | 点击清空图标。 |
| `expand-change` | `Key[]` | 展开下级时返回当前路径。 |
| `close` | `—` | 面板收起时触发。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `focus()` | `void` | 聚焦当前控件。 |
| `blur()` | `void` | 移除焦点并关闭浮层。 |
| `close()` | `void` | 收起面板。 |
| `inputRef` | `HTMLInputElement \| null` | 只读，面板的搜索框或当前输入框。 |
| `selectedLabel` | `string \| string[]` | 选中值对应的标签。 |
| `getCheckedNodes(leafOnly?)` | `TreeNode[]` | 获取选中节点及其 pathValues、pathLabels。 |
| `cascaderPanelRef` | `CascaderInstance` | 支持查询和清除选中的级联实例。 |
| `togglePopperVisible(visible?)` | `void` | 切换下拉面板。 |
| `contentRef` | `HTMLElement \| null` | 面板内容元素。 |
| `presentText` | `string` | 选中文本。 |
| `clearCheckedNodes()` | `void` | 清空当前选择并更新绑定值。 |

| 插槽 | 说明 |
| --- | --- |
| `header` | 下拉选项上方的说明。 |
| `footer` | 下拉选项下方的说明。 |
| `empty` | 空列表内容。 |
| `loading` | 等待返回时的内容。 |
| `prefix` | 触发器前缀。 |
| `tag` | Vue 作用域插槽。显示多选的 labels 和 value。 |
| `suggestion-item` | Vue 作用域插槽。使用 item 和 index 渲染搜索建议。 |

### `cv-option` · `CvOption`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | `—` | 显示名称，默认使用内部文本。 |
| `value` | `string` | `—` | 选项值，默认使用内部文本。 |
| `disabled` | `boolean` | `false` | 禁止选择。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 选项名称。 |

<a id="checkbox"></a>

## 多选框 Checkbox

[文档示例](../../examples/checkbox.html) · [HTML](../../examples/html/checkbox.html) · [Vue](../../examples/vue/checkbox.vue) · [React](../../examples/react/checkbox.jsx)

### `cv-checkbox-group` · `CvCheckboxGroup`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `Key[]` | `[]` | 已勾选的值数组。 |
| `value / model-value` | `Key[]` | `[]` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `button` | `boolean` | `false` | 按钮式选项。 |
| `border` | `boolean` | `false` | 显示选项边框。 |
| `show-check-all` | `boolean` | `false` | 显示全选框。自动计算半选，忽略禁用项并遵守 min、max 限制。 |
| `min` | `number` | `0` | 最少选择数。 |
| `max` | `number` | `不限` | 最多选择数。 |
| `aria-label` | `string` | `—` | 选项组名称。 |
| `validate-event` | `boolean` | `true` | 参与校验。 |
| `props` | `object` | `—` | 映射选项字段。 |
| `type` | `string` | `—` | 设为 button 显示按钮选项。 |
| `fill` | `string` | `—` | 选中背景。 |
| `text-color` | `string` | `—` | 选中文字颜色。 |
| `size` | `small \| default \| large` | `—` | 组件尺寸。 |
| `tag` | `string` | `div` | 分组容器，可用 div、span、section、fieldset 或 article。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `Key[]` | 交互产生新值，v-model 据此回写。 |
| `input` | `Key[]` | 值更新时触发。 |
| `change` | `Key[]` | 选定或确认修改时触发。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 可用 cv-checkbox 声明选项；设置 options 后优先使用数据源。 |

### `cv-checkbox` · `CvCheckbox`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `boolean \| Key[]` | `false` | 独立勾选时为布尔值。配置 value 后可共用数组。 |
| `checked` | `boolean` | `false` | 勾选状态。 |
| `value` | `string \| number` | `—` | 在组或共享绑定中的值。数字用 :value 传入。 |
| `label` | `string` | `—` | 未填写插槽时的文字。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `indeterminate` | `boolean` | `false` | 显示半选横线，也可通过 .indeterminate 读写。它独立于 checked。 |
| `id` | `string` | `—` | 宿主标识。 |
| `aria-label` | `string` | `—` | 无障碍名称。 |
| `validate-event` | `boolean` | `true` | 参与表单交互校验。 |
| `size` | `small \| default \| large` | `—` | 组件尺寸。 |
| `tabindex` | `string` | `—` | 焦点顺序。 |
| `true-value` | `boolean \| string \| number` | `—` | 自定义勾选或取消时的值。 |
| `false-value` | `boolean \| string \| number` | `—` | 自定义勾选或取消时的值。 |
| `true-label` | `boolean \| string \| number` | `—` | 自定义勾选或取消时的值。 |
| `false-label` | `boolean \| string \| number` | `—` | 自定义勾选或取消时的值。 |
| `aria-controls` | `string` | `—` | 关联的元素 ID。 |
| `controls` | `string` | `—` | 半选时关联受控元素的 ID。与 aria-controls 同时提供时优先使用 aria-controls。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `boolean` | 独立项勾选状态变化。 |
| `input` | `boolean` | 独立项勾选状态变化。 |
| `change` | `boolean` | 独立项勾选状态变化。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 选项文本。 |

<a id="color-picker-panel"></a>

## 颜色选择器面板 Color Picker Panel

[文档示例](../../examples/color-picker-panel.html) · [HTML](../../examples/html/color-picker-panel.html) · [Vue](../../examples/vue/color-picker-panel.vue) · [React](../../examples/react/color-picker-panel.jsx)

### `cv-color-picker-panel` · `CvColorPickerPanel`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string` | `#409eff` | 颜色值。使用 color-format 控制写回格式。 |
| `value / model-value` | `string` | `#409eff` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `validate-event` | `boolean` | `true` | 参与表单交互校验。 |
| `show-alpha` | `boolean` | `false` | 显示透明度通道，默认输出 rgba 格式。 |
| `color-format` | `string` | `hex` | 支持 hex、hex3、hex4、hex6、hex8、rgb、prgb、hsl、hsv 和常见颜色名 name。 |
| `border` | `boolean` | `true` | 显示面板边框。 |
| `hue-slider-class` | `string \| object \| array` | `—` | 色相滑块附加类名。 |
| `hue-slider-style` | `string \| object \| array` | `—` | 色相滑块样式。 |
| `predefine` | `string[]` | `内置 6 色` | 面板底部可点击的预设颜色。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string` | 交互产生新值，v-model 据此回写。 |
| `input` | `string` | 值更新时触发。 |
| `change` | `string` | 选定或确认修改时触发。 |
| `active-change` | `string` | 调节颜色时返回当前色值。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `color` | `string` | 当前十六进制颜色。 |
| `inputRef` | `HTMLInputElement` | 颜色文本框。 |
| `update()` | `void` | 按当前颜色重绘面板。 |

| 插槽 | 说明 |
| --- | --- |
| `footer` | 面板底部的自定义内容。 |

<a id="color-picker"></a>

## 颜色选择器 Color Picker

[文档示例](../../examples/color-picker.html) · [HTML](../../examples/html/color-picker.html) · [Vue](../../examples/vue/color-picker.vue) · [React](../../examples/react/color-picker.jsx)

### `cv-color-picker` · `CvColorPicker`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string` | `#409eff` | 颜色值。使用 color-format 控制写回格式。 |
| `value / model-value` | `string` | `#409eff` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `validate-event` | `boolean` | `true` | 启用表单交互校验。 |
| `label` | `string` | `—` | 控件的无障碍名称。 |
| `show-alpha` | `boolean` | `false` | 显示透明度通道，默认输出 rgba 格式。 |
| `color-format` | `string` | `hex` | 支持 hex、hex3、hex4、hex6、hex8、rgb、prgb、hsl、hsv 和常见颜色名 name。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `clearable` | `boolean` | `true` | 显示清空按钮。 |
| `empty-values` | `unknown[]` | `["", null, undefined]` | 视为空值的取值列表。 |
| `value-on-clear` | `unknown \| (() => unknown)` | `空字符串` | 清空时写回的值，支持函数。 |
| `popper-class` | `string \| object \| array` | `—` | 弹层附加类名。 |
| `popper-style` | `string \| object \| array` | `—` | 弹层样式。 |
| `aria-label` | `string` | `—` | 选择按钮的可访问名称。 |
| `tabindex` | `string` | `0` | 键盘访问顺序。 |
| `predefine` | `string[]` | `内置 6 色` | 面板底部可点击的预设颜色。 |
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |
| `teleported` | `boolean` | `true` | 默认在浏览器顶层展开。设为 false 时在组件内部定位。 |
| `append-to` | `string \| Element` | `—` | 指定浮层容器，可传 CSS 选择器或已挂载的元素。 |
| `popper-options` | `object` | `—` | 支持 placement 以及 offset、flip 两个修饰器的偏移和备选方位。 |
| `fallback-placements` | `string[]` | `—` | 首选方向空间不足时按顺序尝试的方位。 |
| `persistent` | `boolean` | `false` | 关闭后在组件内部保留面板节点。 |
| `id` | `string` | `—` | 触发按钮的标识。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string` | 交互产生新值，v-model 据此回写。 |
| `input` | `string` | 值更新时触发。 |
| `change` | `string` | 选定或确认修改时触发。 |
| `active-change` | `string` | 调节颜色时返回当前色值。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `clear` | `unknown` | 清空颜色。 |
| `focus` | `FocusEvent` | 获得焦点。 |
| `blur` | `FocusEvent` | 失去焦点。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `color` | `string` | 当前十六进制颜色。 |
| `focus()` | `void` | 聚焦控件。 |
| `blur()` | `void` | 移除焦点。 |
| `show()` | `void` | 展开颜色面板。 |
| `hide()` | `void` | 收起颜色面板。 |

<a id="date-picker-panel"></a>

## 日期选择器面板 Date Picker Panel

[文档示例](../../examples/date-picker-panel.html) · [HTML](../../examples/html/date-picker-panel.html) · [Vue](../../examples/vue/date-picker-panel.vue) · [React](../../examples/react/date-picker-panel.jsx)

### `cv-date-picker-panel` · `CvDatePickerPanel`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| Date \| number \| 数组` | `空` | 内联选择，支持单日、多个日期和起止区间，区间为起止值数组。 |
| `value / model-value` | `string \| Date \| number \| 数组` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `type` | `date \| dates \| daterange \| month \| months \| monthrange \| year \| years \| yearrange \| quarter \| quarters \| quarterrange \| week \| datetime \| datetimerange` | `date` | 日期输入模式，含 range 时启用区间。 |
| `default-value` | `Date \| string \| 数组` | `—` | 没有选中值时打开面板的初始日期或时间。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `id` | `string` | `—` | 控件标识。 |
| `name` | `string` | `—` | 输入框名称。 |
| `format` | `string` | `—` | 输入框的显示格式，例如 YYYY/MM/DD 或 HH:mm:ss。 |
| `value-format` | `string` | `—` | 绑定值的格式。x 表示毫秒时间戳，X 表示秒时间戳。 |
| `start-placeholder` | `string` | `—` | 区间起点提示。 |
| `end-placeholder` | `string` | `—` | 区间终点提示。 |
| `range-separator` | `string` | `至` | 区间分隔文字。 |
| `aria-label` | `string` | `—` | 无障碍名称。 |
| `tabindex` | `number` | `0` | 输入框的焦点顺序。 |
| `clear-icon` | `string` | `—` | 清空按钮图标。 |
| `validate-event` | `boolean` | `true` | 参与表单校验。 |
| `editable` | `boolean` | `true` | 允许手动输入。 |
| `empty-values` | `unknown[]` | `—` | 视为空的值。 |
| `value-on-clear` | `unknown \| Function` | `—` | 清空时写入的值。 |
| `single-panel` | `boolean` | `false` | 使用单面板依次选择区间起点和终点。 |
| `unlink-panels` | `boolean` | `false` | 允许区间的左右面板独立切换年月。 |
| `date-format` | `string` | `—` | 日期部分显示格式。 |
| `time-format` | `string` | `—` | 时间部分显示格式。 |
| `default-time` | `Date \| Date[]` | `—` | 选择日期时带入的时间。 |
| `shortcuts` | `{ text, value }[]` | `—` | 快捷项，可使用固定日期或返回日期的函数。 |
| `disabled-date` | `(date) => boolean` | `—` | 指定不可选日期。 |
| `cell-class-name` | `(date) => string` | `—` | 生成日期单元格类名。 |
| `show-week-number` | `boolean` | `false` | 显示周数。 |
| `prefix-icon` | `string` | `—` | 更换触发按钮的图标。 |
| `is-range` | `boolean` | `false` | 显示起止两个输入框，选定开始后自动切换到结束。 |
| `placeholder` | `string` | `按模式显示日期或时间提示` | 空值时的占位提示。 |
| `min` | `string` | `—` | 下限，格式与输入模式一致。 |
| `max` | `string` | `—` | 上限，格式与输入模式一致。 |
| `clearable` | `boolean` | `true` | 显示清除按钮。 |
| `readonly` | `boolean` | `false` | 只读，阻止修改。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `label` | `string` | `—` | 控件的无障碍名称。 |
| `border` | `boolean` | `true` | 显示面板边框。 |
| `show-footer` | `boolean` | `false` | 显示面板操作栏。 |
| `show-confirm` | `boolean` | `false` | 显示确认按钮。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| Date` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| Date` | 值更新时触发。 |
| `change` | `string \| Date` | 选定或确认修改时触发。 |
| `select` | `string` | 点击日期后返回选中日期。 |
| `panel-change` | `string` | 切月或回到今天时返回面板日期。 |
| `calendar-change` | `Date[]` | 选择区间时触发。 |
| `clear` | `unknown` | 清空选中值。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `selectDate(key)` | `void` | 使用 prev-month、next-month 切月，prev-year、next-year 切年，today 回到今天。 |
| `selectedDay` | `Date` | 当前选中日期。 |
| `pickDay(date)` | `void` | 传入日期或日期字符串选中某天。 |
| `calculateValidatedDateRange(start, end)` | `[Date, Date][]` | 将同月或相邻月份的日期区间补全为周并分段。 |

| 插槽 | 说明 |
| --- | --- |
| `range-separator` | 自定义区间分隔内容。 |
| `YYYY-MM-DD` | 在指定日期上追加标记。 |
| `prev-month` | 日期面板切换按钮内容。 |
| `next-month` | 日期面板切换按钮内容。 |
| `prev-year` | 日期面板切换按钮内容。 |
| `next-year` | 日期面板切换按钮内容。 |
| `默认` | Vue 作用域插槽。自定义日期格，参数为 date、text、isCurrent 和 type。 |

<a id="date-picker"></a>

## 日期选择器 Date Picker

[文档示例](../../examples/date-picker.html) · [HTML](../../examples/html/date-picker.html) · [Vue](../../examples/vue/date-picker.vue) · [React](../../examples/react/date-picker.jsx)

### `cv-date-picker` · `CvDatePicker`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| Date \| number \| 数组` | `空` | 日期为 YYYY-MM-DD，年月为 YYYY-MM，周为 YYYY-Www，区间为起止值数组。 |
| `value / model-value` | `string \| Date \| number \| 数组` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `type` | `date \| dates \| daterange \| month \| months \| monthrange \| year \| years \| yearrange \| quarter \| quarters \| quarterrange \| week \| datetime \| datetimerange` | `date` | 日期输入模式，含 range 时启用区间。 |
| `default-value` | `Date \| string \| 数组` | `—` | 没有选中值时打开面板的初始日期或时间。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `id` | `string` | `—` | 控件标识。 |
| `name` | `string` | `—` | 输入框名称。 |
| `format` | `string` | `—` | 输入框的显示格式，例如 YYYY/MM/DD 或 HH:mm:ss。 |
| `value-format` | `string` | `—` | 绑定值的格式。x 表示毫秒时间戳，X 表示秒时间戳。 |
| `start-placeholder` | `string` | `—` | 区间起点提示。 |
| `end-placeholder` | `string` | `—` | 区间终点提示。 |
| `range-separator` | `string` | `至` | 区间分隔文字。 |
| `aria-label` | `string` | `—` | 无障碍名称。 |
| `tabindex` | `number` | `0` | 输入框的焦点顺序。 |
| `placement` | `string` | `—` | 面板弹出位置。 |
| `popper-class` | `string` | `—` | 附加到面板的类名。 |
| `popper-style` | `object` | `—` | 面板的内联样式。 |
| `clear-icon` | `string` | `—` | 清空按钮图标。 |
| `validate-event` | `boolean` | `true` | 参与表单校验。 |
| `editable` | `boolean` | `true` | 允许手动输入。 |
| `automatic-dropdown` | `boolean` | `true` | 聚焦时自动展开。 |
| `empty-values` | `unknown[]` | `—` | 视为空的值。 |
| `value-on-clear` | `unknown \| Function` | `—` | 清空时写入的值。 |
| `single-panel` | `boolean` | `false` | 使用单面板依次选择区间起点和终点。 |
| `unlink-panels` | `boolean` | `false` | 允许区间的左右面板独立切换年月。 |
| `date-format` | `string` | `—` | 日期部分显示格式。 |
| `time-format` | `string` | `—` | 时间部分显示格式。 |
| `default-time` | `Date \| Date[]` | `—` | 选择日期时带入的时间。 |
| `shortcuts` | `{ text, value }[]` | `—` | 快捷项，可使用固定日期或返回日期的函数。 |
| `disabled-date` | `(date) => boolean` | `—` | 指定不可选日期。 |
| `cell-class-name` | `(date) => string` | `—` | 生成日期单元格类名。 |
| `show-week-number` | `boolean` | `false` | 显示周数。 |
| `show-footer` | `boolean` | `true` | 启用多选面板的底部操作。 |
| `show-confirm` | `boolean` | `true` | 显示多选确认按钮。 |
| `prefix-icon` | `string` | `—` | 更换触发按钮的图标。 |
| `is-range` | `boolean` | `false` | 显示起止两个输入框，选定开始后自动切换到结束。 |
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |
| `placeholder` | `string` | `按模式显示日期或时间提示` | 空值时的占位提示。 |
| `min` | `string` | `—` | 下限，格式与输入模式一致。 |
| `max` | `string` | `—` | 上限，格式与输入模式一致。 |
| `clearable` | `boolean` | `true` | 显示清除按钮。 |
| `readonly` | `boolean` | `false` | 只读，阻止修改。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `label` | `string` | `—` | 控件的无障碍名称。 |
| `teleported` | `boolean` | `true` | 默认在浏览器顶层展开。设为 false 时在组件内部定位。 |
| `append-to` | `string \| Element` | `—` | 指定浮层容器，可传 CSS 选择器或已挂载的元素。 |
| `popper-options` | `object` | `—` | 支持 placement 以及 offset、flip 两个修饰器的偏移和备选方位。 |
| `fallback-placements` | `string[]` | `—` | 首选方向空间不足时按顺序尝试的方位。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| Date \| number \| 数组` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| Date \| number \| 数组` | 值更新时触发。 |
| `change` | `string \| Date \| number \| 数组` | 选定或确认修改时触发。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `clear` | `unknown` | 清空后触发。 |
| `focus` | `FocusEvent` | 获得焦点。 |
| `blur` | `FocusEvent` | 失去焦点。 |
| `calendar-change` | `Date[]` | 区间选择变化。 |
| `panel-change` | `{ date, mode, view }` | 浏览其他年月时触发。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `focus()` | `void` | 聚焦控件。 |
| `blur()` | `void` | 移除焦点。 |
| `handleOpen()` | `void` | 展开浮层。 |
| `handleClose()` | `void` | 关闭浮层。 |

| 插槽 | 说明 |
| --- | --- |
| `range-separator` | 自定义区间分隔内容。 |
| `YYYY-MM-DD` | 在指定日期上追加标记。 |
| `prev-month` | 日期面板切换按钮内容。 |
| `next-month` | 日期面板切换按钮内容。 |
| `prev-year` | 日期面板切换按钮内容。 |
| `next-year` | 日期面板切换按钮内容。 |
| `默认` | Vue 作用域插槽。自定义日期格，参数为 date、text、isCurrent 和 type。 |

<a id="datetime-picker"></a>

## 日期时间选择器 DateTime Picker

[文档示例](../../examples/datetime-picker.html) · [HTML](../../examples/html/datetime-picker.html) · [Vue](../../examples/vue/datetime-picker.vue) · [React](../../examples/react/datetime-picker.jsx)

### `cv-datetime-picker` · `CvDatetimePicker`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| Date \| number \| 数组` | `空` | 本地时间 YYYY-MM-DDTHH:mm，区间为起止值数组。 |
| `value / model-value` | `string \| Date \| number \| 数组` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `type` | `datetime \| datetimerange` | `datetime` | 日期输入模式，含 range 时启用区间。 |
| `default-value` | `Date \| string \| 数组` | `—` | 没有选中值时打开面板的初始日期或时间。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `id` | `string` | `—` | 控件标识。 |
| `name` | `string` | `—` | 输入框名称。 |
| `format` | `string` | `—` | 输入框的显示格式，例如 YYYY/MM/DD 或 HH:mm:ss。 |
| `value-format` | `string` | `—` | 绑定值的格式。x 表示毫秒时间戳，X 表示秒时间戳。 |
| `start-placeholder` | `string` | `—` | 区间起点提示。 |
| `end-placeholder` | `string` | `—` | 区间终点提示。 |
| `range-separator` | `string` | `至` | 区间分隔文字。 |
| `aria-label` | `string` | `—` | 无障碍名称。 |
| `tabindex` | `number` | `0` | 输入框的焦点顺序。 |
| `placement` | `string` | `—` | 面板弹出位置。 |
| `popper-class` | `string` | `—` | 附加到面板的类名。 |
| `popper-style` | `object` | `—` | 面板的内联样式。 |
| `clear-icon` | `string` | `—` | 清空按钮图标。 |
| `validate-event` | `boolean` | `true` | 参与表单校验。 |
| `show-now` | `boolean` | `true` | 提供选择此刻的快捷操作。 |
| `editable` | `boolean` | `true` | 允许手动输入。 |
| `automatic-dropdown` | `boolean` | `true` | 聚焦时自动展开。 |
| `empty-values` | `unknown[]` | `—` | 视为空的值。 |
| `value-on-clear` | `unknown \| Function` | `—` | 清空时写入的值。 |
| `single-panel` | `boolean` | `false` | 使用单面板依次选择区间起点和终点。 |
| `unlink-panels` | `boolean` | `false` | 允许区间的左右面板独立切换年月。 |
| `date-format` | `string` | `—` | 日期部分显示格式。 |
| `time-format` | `string` | `—` | 时间部分显示格式。 |
| `default-time` | `Date \| Date[]` | `—` | 选择日期时带入的时间。 |
| `shortcuts` | `{ text, value }[]` | `—` | 快捷项，可使用固定日期或返回日期的函数。 |
| `disabled-date` | `(date) => boolean` | `—` | 指定不可选日期。 |
| `cell-class-name` | `(date) => string` | `—` | 生成日期单元格类名。 |
| `show-week-number` | `boolean` | `false` | 显示周数。 |
| `show-footer` | `boolean` | `true` | 启用多选面板的底部操作。 |
| `show-confirm` | `boolean` | `true` | 显示多选确认按钮。 |
| `arrow-control` | `boolean` | `false` | 使用箭头增减时间。 |
| `disabled-hours` | `(role, other) => number[]` | `—` | 返回禁用的小时。 |
| `disabled-minutes` | `(hour, role, other) => number[]` | `—` | 返回禁用的分钟。 |
| `disabled-seconds` | `(hour, minute, role, other) => number[]` | `—` | 返回禁用的秒。 |
| `prefix-icon` | `string` | `—` | 更换触发按钮的图标。 |
| `is-range` | `boolean` | `false` | 显示起止两个输入框，选定开始后自动切换到结束。 |
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |
| `placeholder` | `string` | `按模式显示日期或时间提示` | 空值时的占位提示。 |
| `min` | `string` | `—` | 下限，格式与输入模式一致。 |
| `max` | `string` | `—` | 上限，格式与输入模式一致。 |
| `clearable` | `boolean` | `true` | 显示清除按钮。 |
| `readonly` | `boolean` | `false` | 只读，阻止修改。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `label` | `string` | `—` | 控件的无障碍名称。 |
| `teleported` | `boolean` | `true` | 默认在浏览器顶层展开。设为 false 时在组件内部定位。 |
| `append-to` | `string \| Element` | `—` | 指定浮层容器，可传 CSS 选择器或已挂载的元素。 |
| `popper-options` | `object` | `—` | 支持 placement 以及 offset、flip 两个修饰器的偏移和备选方位。 |
| `fallback-placements` | `string[]` | `—` | 首选方向空间不足时按顺序尝试的方位。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| Date \| number \| 数组` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| Date \| number \| 数组` | 值更新时触发。 |
| `change` | `string \| Date \| number \| 数组` | 选定或确认修改时触发。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `clear` | `unknown` | 清空后触发。 |
| `focus` | `FocusEvent` | 获得焦点。 |
| `blur` | `FocusEvent` | 失去焦点。 |
| `calendar-change` | `Date[]` | 区间选择变化。 |
| `panel-change` | `{ date, mode, view }` | 浏览其他年月时触发。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `focus()` | `void` | 聚焦控件。 |
| `blur()` | `void` | 移除焦点。 |
| `handleOpen()` | `void` | 展开浮层。 |
| `handleClose()` | `void` | 关闭浮层。 |

| 插槽 | 说明 |
| --- | --- |
| `range-separator` | 自定义区间分隔内容。 |
| `YYYY-MM-DD` | 在指定日期上追加标记。 |
| `prev-month` | 日期面板切换按钮内容。 |
| `next-month` | 日期面板切换按钮内容。 |
| `prev-year` | 日期面板切换按钮内容。 |
| `next-year` | 日期面板切换按钮内容。 |
| `默认` | Vue 作用域插槽。自定义日期格，参数为 date、text、isCurrent 和 type。 |

<a id="form"></a>

## 表单 Form

[文档示例](../../examples/form.html) · [HTML](../../examples/html/form.html) · [Vue](../../examples/vue/form.vue) · [React](../../examples/react/form.jsx)

### `cv-form` · `CvForm`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `Record<string, unknown>` | `{}` | 以表单项 prop 为键的对象，监听字段 input、change 与表单 reset。 |
| `model` | `object` | `{}` | 使用 :model 或 .model 批量读写字段值。 |
| `rules` | `Record<string, FormRule \| FormRule[]>` | `{}` | 按 prop 配置 FormRule。可指定类型、范围、正则、触发时机和异步校验函数。 |
| `inline` | `boolean` | `false` | 行内显示表单项，空间不足时自动换行。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `label-width` | `string` | `96px` | 标签列宽度。可用 CSS 长度或像素数。 |
| `label-position` | `right \| left \| top` | `right` | 控制标签左右对齐或置顶，手机宽度自动置顶。 |
| `label-suffix` | `string` | `—` | 在字段标签后追加文本。 |
| `hide-required-asterisk` | `boolean` | `false` | 隐藏必填标记，保留校验规则。 |
| `show-message` | `boolean` | `true` | 展示失败原因。 |
| `require-asterisk-position` | `left \| right` | `left` | 设置必填星号位置。 |
| `inline-message` | `boolean` | `false` | 在输入框旁显示错误。 |
| `status-icon` | `boolean` | `false` | 显示校验结果图标。 |
| `validate-on-rule-change` | `boolean` | `true` | 替换已绑定的校验规则后重新校验。 |
| `scroll-into-view-options` | `boolean \| ScrollIntoViewOptions` | `{ block: 'center' }` | 传给原生 scrollIntoView 的参数。 |
| `scroll-to-error` | `boolean` | `false` | 校验失败后滚动并聚焦第一个无效字段。 |
| `label` | `string` | `—` | 表单区域的无障碍名称。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `validate` | `{ prop, valid, message }` | 单个字段校验完成。Vue 的 @validate 依次接收字段名、结果和错误信息。 |
| `submit` | `object` | 点击 native-type=submit 且校验通过，返回字段对象。 |
| `reset` | `object` | 恢复初始值后的字段对象。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `validate(callback?)` | `Promise<boolean>` | 校验所有字段。回调接收 (valid, fields)，失败时 fields 按字段名分组。省略回调时，成功返回 true，失败的 Promise 以错误字段对象拒绝。 |
| `validateField(props?, callback?)` | `Promise<boolean>` | 校验指定字段，支持字段名或名称数组。回调与 validate 相同。 |
| `setInitialValues(data)` | `void` | 设置指定字段的重置值，当前输入不变。 |
| `resetFields(props?)` | `void` | 恢复初始值并触发 reset，可指定字段。 |
| `clearValidate(props?)` | `void` | 清除错误，保留当前输入。 |
| `scrollToField(prop)` | `void` | 把目标表单项滚到可视区域内。 |
| `getField(prop)` | `FormItem \| undefined` | 按字段名查找表单项。 |
| `fields` | `FormItem[]` | 所有带 prop 的字段实例，只读属性。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 表单项及操作按钮。 |

### `cv-form-item` · `CvFormItem`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `prop` | `string \| string[]` | `—` | 字段路径，例如 contacts.0.email 或对应的路径数组。 |
| `for` | `string` | `—` | 标签关联的控件 ID。 |
| `inline-message` | `boolean` | `false` | 在字段旁显示错误信息。 |
| `validate-status` | `success \| error \| validating` | `—` | 手动设置展示状态。 |
| `name` | `string` | `—` | 未指定 prop 时的字段键。 |
| `label` | `string` | `—` | 字段名称。 |
| `required` | `boolean` | `false` | 必填。 |
| `message` | `string` | `—` | 必填错误提示。 |
| `error` | `string` | `—` | 外部错误提示，也可从实例读取当前错误。 |
| `rules` | `FormRule \| FormRule[]` | `—` | 只对本项生效，和表单规则合并。 |
| `label-position` | `left \| right \| top` | `继承` | 单独调整本项标签。 |
| `label-width` | `string` | `继承` | 本项标签列宽度。 |
| `label-suffix` | `string` | `继承` | 本项标签后缀。 |
| `show-message` | `boolean` | `true` | 显示本项的错误。 |
| `hide-required-asterisk` | `boolean` | `false` | 单独隐藏必填标记。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `size` | `string` | 当前生效的字段尺寸，包含从容器继承的值。 |
| `validateMessage` | `string` | 当前错误信息。 |
| `validateState` | `string` | 当前校验状态。 |
| `setInitialValue(value)` | `void` | 设置当前项下次重置时使用的值。 |
| `validate(trigger?, callback?)` | `Promise<boolean>` | 按 blur、change 或 input 触发时机校验，空字符串检查全部规则。回调接收结果和错误字段。 |
| `clearValidate()` | `void` | 移除字段错误。 |
| `resetField()` | `void` | 单独恢复当前字段的初始值。 |
| `focus(options?)` | `void` | 将焦点移至本项的可用控件。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 当前字段控件。 |
| `label` | 覆盖标签文字。 |
| `error` | 自定义错误内容。 |

<a id="input"></a>

## 输入框 Input

[文档示例](../../examples/input.html) · [HTML](../../examples/html/input.html) · [Vue](../../examples/vue/input.vue) · [React](../../examples/react/input.jsx)

### `cv-input` · `CvInput`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string` | `空` | 输入内容。 |
| `value / model-value` | `string` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `type` | `string` | `text` | textarea 为多行，其他使用原生输入类型，如 password、email。 |
| `placeholder` | `string` | `请输入` | 空值时的占位提示。 |
| `label` | `string` | `—` | 控件的无障碍名称。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `readonly` | `boolean` | `false` | 只读，阻止修改。 |
| `clearable` | `boolean` | `false` | 提供清空操作。 |
| `maxlength` | `number` | `不限` | 最大字符数。 |
| `rows` | `number` | `3` | 多行输入的可见行数。 |
| `show-word-limit` | `boolean` | `false` | 同时设置 maxlength 时显示字数。 |
| `clear-icon` | `string` | `close` | 清除按钮图标。 |
| `show-password` | `boolean` | `false` | 显示密码可见性按钮。 |
| `autocomplete` | `string` | `off` | 原生输入自动填充。 |
| `minlength` | `number` | `—` | 最小长度。 |
| `name` | `string` | `—` | 原生字段名。 |
| `form` | `string` | `—` | 内部控件的 form 属性。 |
| `inputmode` | `string` | `—` | 软键盘模式。 |
| `aria-label` | `string` | `—` | 辅助技术可读取的名称。 |
| `tabindex` | `number` | `—` | 内部控件的焦点顺序。 |
| `autofocus` | `boolean` | `false` | 自动聚焦。 |
| `validate-event` | `boolean` | `true` | 参与表单的交互校验。 |
| `prefix-icon` | `string` | `—` | 前缀图标名称。 |
| `suffix-icon` | `string` | `—` | 后缀图标名称。 |
| `min` | `string` | `—` | 原生输入限制，配合 number 或日期类型。 |
| `max` | `string` | `—` | 原生输入限制，配合 number 或日期类型。 |
| `step` | `string` | `—` | 原生输入限制，配合 number 或日期类型。 |
| `formatter` | `(value:string) => string` | `—` | 展示时格式化，在 JS 中传入。 |
| `parser` | `(value:string) => string` | `—` | 在写回模型前解析用户输入。 |
| `autosize` | `boolean \| { minRows?, maxRows? }` | `false` | 多行输入随内容增高。 |
| `resize` | `none \| both \| horizontal \| vertical` | `vertical` | 多行输入拖动方向。 |
| `input-style` | `string \| object` | `—` | 应用到内部原生控件的 CSS。 |
| `word-limit-position` | `inside \| outside` | `inside` | 字数位置。 |
| `model-modifiers` | `{ trim?: boolean, number?: boolean }` | `—` | 写回前去掉两侧空格或转成数字。 |
| `count-graphemes` | `(text:string) => number` | `—` | 自定义字符计数，用于字数显示与长度限制。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string` | 交互产生新值，v-model 据此回写。 |
| `input` | `string` | 值更新时触发。 |
| `change` | `string` | 选定或确认修改时触发。 |
| `clear` | `string` | 清空后触发。 |
| `blur` | `Event` | 原生输入和焦点交互。 |
| `focus` | `Event` | 原生输入和焦点交互。 |
| `keydown` | `Event` | 原生输入和焦点交互。 |
| `mouseleave` | `Event` | 原生输入和焦点交互。 |
| `mouseenter` | `Event` | 原生输入和焦点交互。 |
| `compositionstart` | `Event` | 原生输入和焦点交互。 |
| `compositionupdate` | `Event` | 原生输入和焦点交互。 |
| `compositionend` | `Event` | 原生输入和焦点交互。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `focus(options?)` | `void` | 聚焦原生输入框。 |
| `blur()` | `void` | 移除焦点。 |
| `select()` | `void` | 选中输入内容。 |
| `resizeTextarea()` | `void` | 重新计算自适应高度。 |
| `ref` | `HTMLInputElement \| HTMLTextAreaElement \| null` | 当前渲染的输入控件。 |
| `input` | `HTMLInputElement \| null` | 单行输入框实例。 |
| `textarea` | `HTMLTextAreaElement \| null` | 多行输入框实例。 |
| `textareaStyle` | `CSSStyleDeclaration \| undefined` | 当前多行输入框的行内样式。 |
| `isComposing` | `boolean` | 当前是否处于输入法组合输入阶段。 |
| `passwordVisible` | `boolean` | 当前是否已切换到明文显示。 |
| `clear()` | `void` | 清空并聚焦。 |

| 插槽 | 说明 |
| --- | --- |
| `password-icon` | 自定义密码切换图标。 |
| `prepend` | 单行输入框前的附加内容。 |
| `prefix` | 前缀图标或文字。 |
| `suffix` | 后缀图标或文字。 |
| `append` | 单行输入框后的附加内容。 |

<a id="input-number"></a>

## 数字输入框 Input Number

[文档示例](../../examples/input-number.html) · [HTML](../../examples/html/input-number.html) · [Vue](../../examples/vue/input-number.vue) · [React](../../examples/react/input-number.jsx)

### `cv-input-number` · `CvInputNumber`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `number` | `0` | 当前数值。 |
| `value / model-value` | `number` | `0` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `min` | `number` | `不限` | 最小值。 |
| `max` | `number` | `不限` | 最大值。 |
| `step` | `number` | `1` | 每次增减量。 |
| `precision` | `number` | `按步长与当前值推算` | 小数位数，0 至 15。 |
| `step-strictly` | `boolean` | `false` | 输入值对齐至步长的整数倍。 |
| `decrease-icon` | `string` | `minus` | 减少按钮图标。 |
| `increase-icon` | `string` | `plus` | 增加按钮图标。 |
| `controls-position` | `string` | `—` | 设为 right 时两个按钮都靠右。 |
| `controls` | `boolean` | `true` | 显示加减按钮。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `label` | `string` | `—` | 控件的无障碍名称。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `id` | `string` | `—` | 宿主标识。 |
| `aria-label` | `string` | `—` | 无障碍名称。 |
| `validate-event` | `boolean` | `true` | 参与表单交互校验。 |
| `readonly` | `boolean` | `false` | 只读。 |
| `placeholder` | `string` | `—` | 空值提示。 |
| `value-on-clear` | `number \| min \| max \| null` | `—` | 清空时写回的值。 |
| `inputmode` | `string` | `decimal` | 输入法键盘模式。 |
| `align` | `string` | `center` | 文本对齐方式。 |
| `disabled-scientific` | `boolean` | `false` | 限制科学计数法输入。 |
| `tabindex` | `number` | `0` | 焦点顺序。 |
| `formatter` | `(number) => string` | `—` | 格式化显示文本。 |
| `parser` | `(string) => number` | `—` | 把文本转换为数字。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `number` | 交互产生新值，v-model 据此回写。 |
| `input` | `number` | 值更新时触发。 |
| `change` | `number` | 选定或确认修改时触发。 |
| `focus` | `FocusEvent` | 获得焦点。 |
| `blur` | `FocusEvent` | 失去焦点。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `focus()` | `void` | 聚焦控件。 |
| `blur()` | `void` | 移除焦点。 |

| 插槽 | 说明 |
| --- | --- |
| `prefix` | 前缀 |
| `suffix` | 后缀 |
| `decrease-icon` | 减少图标。 |
| `increase-icon` | 增加图标。 |

<a id="input-tag"></a>

## 标签输入框 Input Tag

[文档示例](../../examples/input-tag.html) · [HTML](../../examples/html/input-tag.html) · [Vue](../../examples/vue/input-tag.vue) · [React](../../examples/react/input-tag.jsx)

### `cv-input-tag` · `CvInputTag`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string[]` | `[]` | 已添加的标签数组。 |
| `value / model-value` | `string[]` | `[]` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `clearable` | `boolean` | `false` | 提供清空操作。 |
| `trigger` | `string` | `Enter` | 确认按键的 KeyboardEvent.key。 |
| `separator` | `string` | `—` | 额外的单字符分隔符。 |
| `clear-icon` | `string` | `close` | 清除按钮图标。 |
| `placeholder` | `string` | `回车添加` | 空值时的占位提示。 |
| `max` | `number` | `不限` | 最多可添加的标签数。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `id` | `string` | `—` | 宿主标识。 |
| `aria-label` | `string` | `—` | 无障碍名称。 |
| `validate-event` | `boolean` | `true` | 参与表单交互校验。 |
| `readonly` | `boolean` | `false` | 只读。 |
| `autofocus` | `boolean` | `false` | 自动聚焦。 |
| `autocomplete` | `string` | `off` | 自动完成方式。 |
| `tabindex` | `number` | `0` | 焦点顺序。 |
| `maxlength` | `number` | `—` | 最大字符数。 |
| `minlength` | `number` | `—` | 最小字符数。 |
| `tag-type` | `string` | `—` | 标签颜色类型。 |
| `tag-effect` | `string` | `—` | 标签主题。 |
| `effect` | `string` | `—` | 未设置 tag-effect 时的主题。 |
| `draggable` | `boolean` | `false` | 允许拖拽调整顺序。 |
| `delimiter` | `string` | `—` | 确认时按分隔符批量添加。 |
| `collapse-tags` | `boolean` | `false` | 折叠超出显示数量的标签。 |
| `max-collapse-tags` | `number` | `1` | 最多可见标签。 |
| `collapse-tags-tooltip` | `boolean` | `false` | 悬停查看折叠标签。 |
| `save-on-blur` | `boolean` | `false` | 失去焦点时保存输入。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string[]` | 交互产生新值，v-model 据此回写。 |
| `input` | `string[]` | 值更新时触发。 |
| `change` | `string[]` | 选定或确认修改时触发。 |
| `add-tag` | `string` | 按回车添加的文本。 |
| `remove-tag` | `string` | 被移除的文本。 |
| `focus` | `FocusEvent` | 获得焦点。 |
| `blur` | `FocusEvent` | 失去焦点。 |
| `drag-tag` | `{ from, to, value }` | 拖拽完成。 |
| `clear` | `void` | 清除全部标签。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `focus()` | `void` | 聚焦控件。 |
| `blur()` | `void` | 移除焦点。 |

| 插槽 | 说明 |
| --- | --- |
| `prefix` | 前缀 |
| `suffix` | 后缀 |
| `tag` | 首个标签，后续项可使用 tag-1 等。 |

<a id="input-otp"></a>

## 验证码输入框 Input OTP

[文档示例](../../examples/input-otp.html) · [HTML](../../examples/html/input-otp.html) · [Vue](../../examples/vue/input-otp.vue) · [React](../../examples/react/input-otp.jsx)

### `cv-input-otp` · `CvInputOtp`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string` | `空` | 只保留数字，保留前导零。 |
| `value / model-value` | `string` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `readonly` | `boolean` | `false` | 只读，阻止修改。 |
| `separator` | `string` | `—` | 两组数字中间的分隔文字。 |
| `length` | `number` | `6` | 输入框数量，1 至 20。 |
| `mask` | `boolean` | `false` | 以密码形式显示。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `id` | `string` | `—` | 宿主标识。 |
| `aria-label` | `string` | `—` | 无障碍名称。 |
| `validate-event` | `boolean` | `true` | 参与表单交互校验。 |
| `validator` | `(char, index) => boolean` | `—` | 逐位判断是否允许输入。 |
| `inputmode` | `string` | `numeric` | 软键盘模式。 |
| `type` | `outlined \| filled \| underlined` | `outlined` | 输入框外观。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string` | 交互产生新值，v-model 据此回写。 |
| `input` | `string` | 值更新时触发。 |
| `change` | `string` | 选定或确认修改时触发。 |
| `finish` | `string` | 输入达到指定位数时返回完整内容。 |
| `focus` | `FocusEvent` | 获得焦点。 |
| `blur` | `FocusEvent` | 失去焦点。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `inputRefs` | `HTMLInputElement[]` | 各位输入框。 |
| `focus(index?)` | `void` | 聚焦指定位置，默认首位。 |
| `blur()` | `void` | 移除焦点。 |

| 插槽 | 说明 |
| --- | --- |
| `separator` | 两组数字间的分隔内容。 |

<a id="mention"></a>

## 提及 Mention

[文档示例](../../examples/mention.html) · [HTML](../../examples/html/mention.html) · [Vue](../../examples/vue/mention.vue) · [React](../../examples/react/mention.jsx)

### `cv-mention` · `CvMention`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string` | `空` | 输入完整文本。选中后从当前触发符到光标处替换为候选值，保留光标后的内容。 |
| `value / model-value` | `string` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `props` | `object` | `—` | 可用 label、value、disabled 和 children 指定数据字段名。 |
| `placement` | `string` | `自动` | 面板方位和对齐，如 top-start。 |
| `offset` | `number` | `7` | 面板与触发器间距。 |
| `name` | `string` | `—` | 内部原生控件名称。 |
| `aria-label` | `string` | `—` | 控件的无障碍名称。 |
| `tabindex` | `number` | `—` | 控件焦点顺序。 |
| `loading` | `boolean` | `false` | 等待数据时显示加载提示。 |
| `loading-text` | `string` | `加载中…` | 加载提示。 |
| `no-data-text` | `string` | `暂无数据` | 无数据时显示的文字。 |
| `no-match-text` | `string` | `暂无匹配项` | 没有匹配项时的提示。 |
| `popper-class` | `string` | `—` | 面板附加类名。 |
| `value-key` | `string` | `—` | 对象的唯一键，自动补全中指定显示内容字段。 |
| `debounce` | `number` | `300` | 远程查询防抖毫秒数。 |
| `loop-navigation` | `boolean` | `true` | 键盘可在首尾循环。 |
| `validate-event` | `boolean` | `true` | 字段交互触发表单校验。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |
| `data` | `object[]` | `[]` | 没有 options 或子选项时使用的备选数据源。 |
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `placeholder` | `string` | `请输入` | 空值时的占位提示。 |
| `prefix` | `string \| string[]` | `@` | 触发提及的单字符，多个触发符可传数组。 |
| `split` | `string` | `空格` | 选中后添加的分隔符。 |
| `filter-option` | `false \| ((query, item) => boolean)` | `—` | 自定义筛选，传 false 由业务端提供候选项。 |
| `teleported` | `boolean` | `true` | 默认在浏览器顶层展开。设为 false 时在组件内部定位。 |
| `append-to` | `string \| Element` | `—` | 指定浮层容器，可传 CSS 选择器或已挂载的元素。 |
| `popper-options` | `object` | `—` | 支持 placement 以及 offset、flip 两个修饰器的偏移和备选方位。 |
| `fallback-placements` | `string[]` | `—` | 首选方向空间不足时按顺序尝试的方位。 |
| `persistent` | `boolean` | `false` | 关闭后在组件内部保留面板节点。 |
| `popper-style` | `string \| object` | `—` | 设置下拉面板样式，可传 CSS 文本或样式对象。 |
| `autocomplete` | `string` | `off` | 原生输入框的自动补全策略。 |
| `type` | `text \| textarea` | `text` | 单行或多行输入。 |
| `rows` | `number` | `2` | 多行输入框显示行数。 |
| `maxlength` | `number` | `—` | 输入文本的最大长度。 |
| `readonly` | `boolean` | `false` | 只读，不能修改内容。 |
| `clearable` | `boolean` | `false` | 允许清空内容。 |
| `whole` | `boolean` | `false` | 在提及末尾按退格键，整体删除匹配候选项的提及和分隔符。 |
| `check-is-whole` | `(pattern, prefix) => boolean` | `—` | 自定义是否整体删除，优先于 whole。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string` | 交互产生新值，v-model 据此回写。 |
| `input` | `string` | 值更新时触发。 |
| `change` | `string` | 选定或确认修改时触发。 |
| `select` | `Option & { prefix: string }` | 选中的候选项和本次触发符。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `focus` | `FocusEvent` | 控件获得焦点。 |
| `blur` | `FocusEvent` | 控件失去焦点。 |
| `popup-scroll` | `{ scrollTop, scrollLeft }` | 下拉列表滚动。 |
| `end-reached` | `top \| bottom \| left \| right` | 滚动至边缘时返回方向。 |
| `search-error` | `unknown` | 异步查询失败。 |
| `search` | `string` | 提及关键词发生变化。 |
| `clear` | `string` | 清空输入框。 |
| `whole-remove` | `{ pattern, prefix }` | 退格键整体移除提及时返回已删除的关键词和触发符。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `focus()` | `void` | 聚焦当前控件。 |
| `blur()` | `void` | 移除焦点并关闭浮层。 |
| `close()` | `void` | 收起面板。 |
| `inputRef` | `HTMLInputElement \| HTMLTextAreaElement` | 原生输入控件。 |
| `input` | `HTMLInputElement \| HTMLTextAreaElement` | 原生输入控件。 |
| `tooltip` | `HTMLElement \| null` | 提及候选面板。 |
| `dropdownVisible` | `boolean` | 是否展开候选面板。 |
| `mentionPrefix` | `string` | 最近一次触发查询的符号。 |

| 插槽 | 说明 |
| --- | --- |
| `header` | 下拉选项上方的说明。 |
| `footer` | 下拉选项下方的说明。 |
| `empty` | 空列表内容。 |
| `loading` | 等待返回时的内容。 |
| `label` | Vue 作用域插槽。自定义候选项，接收 item 和 index。 |
| `prefix` | 输入区域装饰。 |
| `suffix` | 输入区域装饰。 |
| `prepend` | 输入区域装饰。 |
| `append` | 输入区域装饰。 |

### `cv-option` · `CvOption`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | `—` | 显示名称，默认使用内部文本。 |
| `value` | `string` | `—` | 选项值，默认使用内部文本。 |
| `disabled` | `boolean` | `false` | 禁止选择。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 选项名称。 |

<a id="radio"></a>

## 单选框 Radio

[文档示例](../../examples/radio.html) · [HTML](../../examples/html/radio.html) · [Vue](../../examples/vue/radio.vue) · [React](../../examples/react/radio.jsx)

### `cv-radio-group` · `CvRadioGroup`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| number` | `空` | 唯一选中的值。 |
| `value / model-value` | `string \| number` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `button` | `boolean` | `false` | 按钮式选项。 |
| `border` | `boolean` | `false` | 显示选项边框。 |
| `aria-label` | `string` | `—` | 选项组名称。 |
| `validate-event` | `boolean` | `true` | 参与校验。 |
| `props` | `object` | `—` | 映射选项字段。 |
| `type` | `string` | `—` | 设为 button 显示按钮选项。 |
| `fill` | `string` | `—` | 选中背景。 |
| `text-color` | `string` | `—` | 选中文字颜色。 |
| `size` | `small \| default \| large` | `—` | 组件尺寸。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| number` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| number` | 值更新时触发。 |
| `change` | `string \| number` | 选定或确认修改时触发。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 可用 cv-radio 声明选项；设置 options 后优先使用数据源。 |

### `cv-radio` · `CvRadio`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `boolean \| Key` | `false` | 独立项可绑定布尔值，有 value 时绑定选中的键。 |
| `checked` | `boolean` | `false` | 勾选状态。 |
| `value` | `string \| number` | `—` | 在组或共享绑定中的值。数字用 :value 传入。 |
| `label` | `string` | `—` | 未填写插槽时的文字。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `id` | `string` | `—` | 宿主标识。 |
| `aria-label` | `string` | `—` | 无障碍名称。 |
| `validate-event` | `boolean` | `true` | 参与表单交互校验。 |
| `size` | `small \| default \| large` | `—` | 组件尺寸。 |
| `tabindex` | `string` | `—` | 焦点顺序。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `boolean` | 独立项勾选状态变化。 |
| `input` | `boolean` | 独立项勾选状态变化。 |
| `change` | `boolean` | 独立项勾选状态变化。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 选项文本。 |

<a id="rate"></a>

## 评分 Rate

[文档示例](../../examples/rate.html) · [HTML](../../examples/html/rate.html) · [Vue](../../examples/vue/rate.vue) · [React](../../examples/react/rate.jsx)

### `cv-rate` · `CvRate`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `number` | `0` | 当前分数。 |
| `value / model-value` | `number` | `0` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `max` | `number` | `5` | 星数上限，1 至 20。 |
| `allow-half` | `boolean` | `false` | 支持半星。 |
| `texts` | `string[]` | `—` | 每一档对应的评价文字。 |
| `icon` | `string` | `star` | 评分图标。 |
| `show-score` | `boolean` | `false` | 显示数字得分。 |
| `clearable` | `boolean` | `false` | 再次点击同一分值可清零。 |
| `color` | `string` | `#f7ba2a` | 星标颜色。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `id` | `string` | `—` | 宿主标识。 |
| `label` | `string` | `—` | 评分名称。 |
| `aria-label` | `string` | `—` | 无障碍名称。 |
| `low-threshold` | `number` | `2` | 低分上限。 |
| `high-threshold` | `number` | `4` | 高分下限。 |
| `colors` | `string[] \| object` | `—` | 低、中、高三档颜色。 |
| `icons` | `string[] \| object` | `—` | 各档图标。 |
| `void-color` | `string` | `—` | 未选中颜色。 |
| `disabled-void-color` | `string` | `—` | 禁用时未选中颜色。 |
| `void-icon` | `string` | `—` | 未选中图标。 |
| `disabled-void-icon` | `string` | `—` | 禁用时未选中图标。 |
| `text-color` | `string` | `—` | 文本颜色。 |
| `show-text` | `boolean` | `false` | 展示评分文字。 |
| `score-template` | `string` | `{value}` | 分值模板。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `number` | 交互产生新值，v-model 据此回写。 |
| `input` | `number` | 值更新时触发。 |
| `change` | `number` | 选定或确认修改时触发。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `setCurrentValue(score)` | `void` | 预览评分，不改变已提交分数。 |
| `resetCurrentValue()` | `void` | 取消预览。 |

<a id="select"></a>

## 选择器 Select

[文档示例](../../examples/select.html) · [HTML](../../examples/html/select.html) · [Vue](../../examples/vue/select.vue) · [React](../../examples/react/select.jsx)

### `cv-select` · `CvSelect`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| number \| Key[]` | `空` | 选中项的值，多选时为值数组。 |
| `value / model-value` | `string \| number \| Key[]` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `props` | `object` | `—` | 通过 label、value、disabled 和 options 映射名称、值、禁用状态和分组子选项。 |
| `placement` | `string` | `自动` | 面板方位和对齐，如 top-start。 |
| `offset` | `number` | `7` | 面板与触发器间距。 |
| `name` | `string` | `—` | 内部原生控件名称。 |
| `aria-label` | `string` | `—` | 控件的无障碍名称。 |
| `tabindex` | `number` | `—` | 控件焦点顺序。 |
| `loading` | `boolean` | `false` | 等待数据时显示加载提示。 |
| `loading-text` | `string` | `加载中…` | 加载提示。 |
| `no-data-text` | `string` | `暂无数据` | 无数据时显示的文字。 |
| `no-match-text` | `string` | `暂无匹配项` | 没有匹配项时的提示。 |
| `popper-class` | `string` | `—` | 面板附加类名。 |
| `value-key` | `string` | `—` | 对象的唯一键，自动补全中指定显示内容字段。 |
| `debounce` | `number` | `300` | 远程查询防抖毫秒数。 |
| `loop-navigation` | `boolean` | `true` | 键盘可在首尾循环。 |
| `validate-event` | `boolean` | `true` | 字段交互触发表单校验。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |
| `data` | `object[]` | `[]` | 没有 options 或子选项时使用的备选数据源。 |
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `clear-icon` | `string` | `close` | 清除图标。 |
| `collapse-tags` | `boolean` | `false` | 限制可见标签数量，其余折叠显示。 |
| `collapse-tags-tooltip` | `boolean` | `false` | 悬停时查看全部标签。 |
| `max-collapse-tags` | `number` | `1` | 折叠后最多保留的标签数。 |
| `suffix-icon` | `string` | `arrow-down` | 下拉图标。 |
| `id` | `string` | `—` | 宿主元素的 ID。 |
| `value-on-clear` | `unknown \| (() => unknown)` | `空字符串` | 清空单选时写入的值，级联路径和多选清空为数组。 |
| `automatic-dropdown` | `boolean` | `false` | 聚焦触发器时打开面板。 |
| `multiple-limit` | `number` | `0` | 最多选取几项，0 表示不限。 |
| `allow-create` | `boolean` | `false` | 配合 filterable，允许确认新文本作为选项。 |
| `remote` | `boolean` | `false` | 搜索结果由远程方法给出。 |
| `remote-method` | `(query) => Promise<Option[]> \| void` | `—` | 返回候选列表或由调用方更新 options。忽略过期请求的返回值。 |
| `filter-method` | `(query) => void` | `—` | 自行根据关键词更新候选项。 |
| `reserve-keyword` | `boolean` | `true` | 多选后保留搜索关键字。 |
| `default-first-option` | `boolean` | `false` | 搜索后高亮第一项。 |
| `placeholder` | `string` | `请选择` | 空值时的占位提示。 |
| `multiple` | `boolean` | `false` | 允许多选。 |
| `filterable` | `boolean` | `false` | 显示搜索框，按名称过滤。 |
| `clearable` | `boolean` | `false` | 提供清空操作。 |
| `teleported` | `boolean` | `true` | 默认在浏览器顶层展开。设为 false 时在组件内部定位。 |
| `append-to` | `string \| Element` | `—` | 指定浮层容器，可传 CSS 选择器或已挂载的元素。 |
| `popper-options` | `object` | `—` | 支持 placement 以及 offset、flip 两个修饰器的偏移和备选方位。 |
| `fallback-placements` | `string[]` | `—` | 首选方向空间不足时按顺序尝试的方位。 |
| `persistent` | `boolean` | `false` | 关闭后在组件内部保留面板节点。 |
| `popper-style` | `string \| object` | `—` | 设置下拉面板样式，可传 CSS 文本或样式对象。 |
| `autocomplete` | `string` | `off` | 原生输入框的自动补全策略。 |
| `effect` | `string` | `light` | dark 使用深色面板。 |
| `tag-type` | `string` | `info` | 多选标签的颜色类型。 |
| `tag-effect` | `string` | `light` | 标签样式，可选 light、dark 或 plain。 |
| `empty-values` | `unknown[]` | `[]` | 认作空值的单选值列表，匹配时显示占位文字。 |
| `fit-input-width` | `boolean \| number` | `false` | true 跟随触发器宽度，数字指定面板像素宽度。 |
| `scrollbar-always-on` | `boolean` | `false` | 为列表保留纵向滚动条。 |
| `remote-show-suffix` | `boolean` | `false` | 远程搜索时保留后缀图标。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| number \| Key[]` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| number \| Key[]` | 值更新时触发。 |
| `change` | `string \| number \| Key[]` | 选定或确认修改时触发。 |
| `select` | `Option` | 返回选中的对象，包含 label 与 value。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `focus` | `FocusEvent` | 控件获得焦点。 |
| `blur` | `FocusEvent` | 控件失去焦点。 |
| `popup-scroll` | `{ scrollTop, scrollLeft }` | 下拉列表滚动。 |
| `end-reached` | `top \| bottom \| left \| right` | 滚动至边缘时返回方向。 |
| `search-error` | `unknown` | 异步查询失败。 |
| `remove-tag` | `Key` | 多选时取消选中。 |
| `clear` | `新值` | 点击清空图标。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `focus()` | `void` | 聚焦当前控件。 |
| `blur()` | `void` | 移除焦点并关闭浮层。 |
| `close()` | `void` | 收起面板。 |
| `inputRef` | `HTMLInputElement \| null` | 只读，面板的搜索框或当前输入框。 |
| `selectedLabel` | `string \| string[]` | 选中值对应的标签。 |

| 插槽 | 说明 |
| --- | --- |
| `header` | 下拉选项上方的说明。 |
| `footer` | 下拉选项下方的说明。 |
| `empty` | 空列表内容。 |
| `loading` | 等待返回时的内容。 |
| `prefix` | 触发器前缀。 |
| `label` | 自定义单选结果的显示内容。 |
| `tag` | 替换多选项标签区域。默认标签可按关闭按钮移除。 |

### `cv-option` · `CvOption`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | `—` | 显示名称，默认使用内部文本。 |
| `value` | `string` | `—` | 选项值，默认使用内部文本。 |
| `disabled` | `boolean` | `false` | 禁止选择。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 选项名称。 |

<a id="select-v2"></a>

## 虚拟化选择器 Virtualized Select

[文档示例](../../examples/select-v2.html) · [HTML](../../examples/html/select-v2.html) · [Vue](../../examples/vue/select-v2.vue) · [React](../../examples/react/select-v2.jsx)

### `cv-select-v2` · `CvSelectV2`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| number \| Key[]` | `空` | 选中项的值，多选时为值数组。 |
| `value / model-value` | `string \| number \| Key[]` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `props` | `object` | `—` | 通过 label、value、disabled 和 options 映射名称、值、禁用状态和分组子选项。 |
| `placement` | `string` | `自动` | 面板方位和对齐，如 top-start。 |
| `offset` | `number` | `7` | 面板与触发器间距。 |
| `name` | `string` | `—` | 内部原生控件名称。 |
| `aria-label` | `string` | `—` | 控件的无障碍名称。 |
| `tabindex` | `number` | `—` | 控件焦点顺序。 |
| `loading` | `boolean` | `false` | 等待数据时显示加载提示。 |
| `loading-text` | `string` | `加载中…` | 加载提示。 |
| `no-data-text` | `string` | `暂无数据` | 无数据时显示的文字。 |
| `no-match-text` | `string` | `暂无匹配项` | 没有匹配项时的提示。 |
| `popper-class` | `string` | `—` | 面板附加类名。 |
| `value-key` | `string` | `—` | 对象的唯一键，自动补全中指定显示内容字段。 |
| `debounce` | `number` | `300` | 远程查询防抖毫秒数。 |
| `loop-navigation` | `boolean` | `true` | 键盘可在首尾循环。 |
| `validate-event` | `boolean` | `true` | 字段交互触发表单校验。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |
| `data` | `object[]` | `[]` | 没有 options 或子选项时使用的备选数据源。 |
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `clear-icon` | `string` | `close` | 清除图标。 |
| `collapse-tags` | `boolean` | `false` | 限制可见标签数量，其余折叠显示。 |
| `collapse-tags-tooltip` | `boolean` | `false` | 悬停时查看全部标签。 |
| `max-collapse-tags` | `number` | `1` | 折叠后最多保留的标签数。 |
| `suffix-icon` | `string` | `arrow-down` | 下拉图标。 |
| `id` | `string` | `—` | 宿主元素的 ID。 |
| `value-on-clear` | `unknown \| (() => unknown)` | `空字符串` | 清空单选时写入的值，级联路径和多选清空为数组。 |
| `automatic-dropdown` | `boolean` | `false` | 聚焦触发器时打开面板。 |
| `multiple-limit` | `number` | `0` | 最多选取几项，0 表示不限。 |
| `allow-create` | `boolean` | `false` | 配合 filterable，允许确认新文本作为选项。 |
| `remote` | `boolean` | `false` | 搜索结果由远程方法给出。 |
| `remote-method` | `(query) => Promise<Option[]> \| void` | `—` | 返回候选列表或由调用方更新 options。忽略过期请求的返回值。 |
| `filter-method` | `(query) => void` | `—` | 自行根据关键词更新候选项。 |
| `reserve-keyword` | `boolean` | `true` | 多选后保留搜索关键字。 |
| `default-first-option` | `boolean` | `false` | 搜索后高亮第一项。 |
| `placeholder` | `string` | `请选择` | 空值时的占位提示。 |
| `multiple` | `boolean` | `false` | 允许多选。 |
| `filterable` | `boolean` | `false` | 显示搜索框，按名称过滤。 |
| `clearable` | `boolean` | `false` | 提供清空操作。 |
| `teleported` | `boolean` | `true` | 默认在浏览器顶层展开。设为 false 时在组件内部定位。 |
| `append-to` | `string \| Element` | `—` | 指定浮层容器，可传 CSS 选择器或已挂载的元素。 |
| `popper-options` | `object` | `—` | 支持 placement 以及 offset、flip 两个修饰器的偏移和备选方位。 |
| `fallback-placements` | `string[]` | `—` | 首选方向空间不足时按顺序尝试的方位。 |
| `persistent` | `boolean` | `false` | 关闭后在组件内部保留面板节点。 |
| `popper-style` | `string \| object` | `—` | 设置下拉面板样式，可传 CSS 文本或样式对象。 |
| `autocomplete` | `string` | `off` | 原生输入框的自动补全策略。 |
| `effect` | `string` | `light` | dark 使用深色面板。 |
| `tag-type` | `string` | `info` | 多选标签的颜色类型。 |
| `tag-effect` | `string` | `light` | 标签样式，可选 light、dark 或 plain。 |
| `empty-values` | `unknown[]` | `[]` | 认作空值的单选值列表，匹配时显示占位文字。 |
| `fit-input-width` | `boolean \| number` | `true` | true 跟随触发器宽度，数字指定面板像素宽度。 |
| `scrollbar-always-on` | `boolean` | `false` | 为列表保留纵向滚动条。 |
| `remote-show-suffix` | `boolean` | `false` | 远程搜索时保留后缀图标。 |
| `height` | `number` | `274` | 下拉列表的最大可见高度，单位 px。 |
| `item-height` | `number` | `34` | 固定行高，单位 px。 |
| `estimated-option-height` | `number` | `—` | 启用动态行高，以估计值定位，渲染后按实际高度校正。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| number \| Key[]` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| number \| Key[]` | 值更新时触发。 |
| `change` | `string \| number \| Key[]` | 选定或确认修改时触发。 |
| `select` | `Option` | 返回选中的对象，包含 label 与 value。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `focus` | `FocusEvent` | 控件获得焦点。 |
| `blur` | `FocusEvent` | 控件失去焦点。 |
| `popup-scroll` | `{ scrollTop, scrollLeft }` | 下拉列表滚动。 |
| `end-reached` | `top \| bottom \| left \| right` | 滚动至边缘时返回方向。 |
| `search-error` | `unknown` | 异步查询失败。 |
| `remove-tag` | `Key` | 多选时取消选中。 |
| `clear` | `新值` | 点击清空图标。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `focus()` | `void` | 聚焦当前控件。 |
| `blur()` | `void` | 移除焦点并关闭浮层。 |
| `close()` | `void` | 收起面板。 |
| `inputRef` | `HTMLInputElement \| null` | 只读，面板的搜索框或当前输入框。 |
| `selectedLabel` | `string \| string[]` | 选中值对应的标签。 |

| 插槽 | 说明 |
| --- | --- |
| `header` | 下拉选项上方的说明。 |
| `footer` | 下拉选项下方的说明。 |
| `empty` | 空列表内容。 |
| `loading` | 等待返回时的内容。 |
| `prefix` | 触发器前缀。 |
| `label` | 自定义单选结果的显示内容。 |
| `tag` | 替换多选项标签区域。默认标签可按关闭按钮移除。 |

### `cv-option` · `CvOption`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | `—` | 显示名称，默认使用内部文本。 |
| `value` | `string` | `—` | 选项值，默认使用内部文本。 |
| `disabled` | `boolean` | `false` | 禁止选择。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 选项名称。 |

<a id="slider"></a>

## 滑块 Slider

[文档示例](../../examples/slider.html) · [HTML](../../examples/html/slider.html) · [Vue](../../examples/vue/slider.vue) · [React](../../examples/react/slider.jsx)

### `cv-slider` · `CvSlider`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `number \| [number, number]` | `最小值或完整区间` | 当前数值或上下限数组。 |
| `value / model-value` | `number \| [number, number]` | `最小值或完整区间` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `min` | `number` | `0` | 最小值。 |
| `max` | `number` | `100` | 最大值。 |
| `step` | `number` | `1` | 步长。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `range` | `boolean` | `false` | 分别设置上下限。 |
| `show-input` | `boolean` | `false` | 同时显示数字输入框。 |
| `label` | `string` | `—` | 控件的无障碍名称。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `aria-label` | `string` | `—` | 单滑块名称。 |
| `range-start-label` | `string` | `—` | 下限名称。 |
| `range-end-label` | `string` | `—` | 上限名称。 |
| `vertical` | `boolean` | `false` | 垂直方向。 |
| `height` | `number` | `200` | 垂直高度，单位像素。 |
| `show-stops` | `boolean` | `false` | 显示步长刻度。 |
| `marks` | `Record<number, string \| { label }>` | `—` | 为指定位置添加文字标记。 |
| `show-tooltip` | `boolean` | `true` | 悬停显示滑块提示。 |
| `format-tooltip` | `(number) => string` | `—` | 格式化提示。 |
| `format-value-text` | `(number) => string` | `—` | 读屏数值文本。 |
| `show-input-controls` | `boolean` | `true` | 显示数字输入框的步进按钮。 |
| `validate-event` | `boolean` | `true` | 参与表单校验。 |
| `input-size` | `small \| default \| large` | `—` | show-input 开启时的数字输入框尺寸，默认跟随 size。 |
| `tooltip-class` | `string` | `—` | 数值提示层的附加类名。可使用 ::part(tooltip) 设置跨组件样式。 |
| `placement` | `string` | `top` | 提示框方位支持 top、bottom、left、right，并可追加 -start 或 -end 对齐。 |
| `persistent` | `boolean` | `true` | 隐藏提示后保留节点。关闭 show-tooltip 时始终移除节点。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `number \| [number, number]` | 交互产生新值，v-model 据此回写。 |
| `input` | `number \| [number, number]` | 值更新时触发。 |
| `change` | `number \| [number, number]` | 选定或确认修改时触发。 |

<a id="switch"></a>

## 开关 Switch

[文档示例](../../examples/switch.html) · [HTML](../../examples/html/switch.html) · [Vue](../../examples/vue/switch.vue) · [React](../../examples/react/switch.jsx)

### `cv-switch` · `CvSwitch`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `boolean \| string \| number` | `false` | 开关状态或自定义值。 |
| `value / model-value` | `boolean \| string \| number` | `false` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `active-value` | `boolean \| string \| number` | `true` | 打开时的值。使用 :active-value 保留变量类型。 |
| `inactive-value` | `boolean \| string \| number` | `false` | 关闭时的值。使用 :inactive-value 保留变量类型。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `active-icon` | `string` | `—` | 右侧图标。 |
| `inactive-icon` | `string` | `—` | 左侧图标。 |
| `active-text` | `string` | `—` | 右侧说明。 |
| `inactive-text` | `string` | `—` | 左侧说明。 |
| `checked` | `boolean` | `false` | 未指定值时初始打开。 |
| `loading` | `boolean` | `false` | 加载时禁止切换。 |
| `width` | `number` | `40` | 开关宽度，单位像素。 |
| `inline-prompt` | `boolean` | `false` | 在轨道内部显示文本或图标。 |
| `active-action-icon` | `string` | `—` | 打开时滑块内的图标。 |
| `inactive-action-icon` | `string` | `—` | 关闭时滑块内的图标。 |
| `name` | `string` | `—` | 内部按钮名称。 |
| `id` | `string` | `—` | 开关宿主 ID。 |
| `aria-label` | `string` | `—` | 无障碍名称。 |
| `tabindex` | `number` | `—` | 按钮焦点顺序。 |
| `validate-event` | `boolean` | `true` | 交互后触发表单校验。 |
| `before-change` | `() => boolean \| Promise<boolean>` | `—` | 返回 false 或异步拒绝可取消切换。 |
| `label` | `string` | `—` | 控件的无障碍名称。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `active-color` | `string` | `—` | 开启时的轨道颜色。 |
| `inactive-color` | `string` | `—` | 关闭时的轨道颜色。 |
| `border-color` | `string` | `—` | 轨道边框颜色。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `boolean \| string \| number` | 交互产生新值，v-model 据此回写。 |
| `input` | `boolean \| string \| number` | 值更新时触发。 |
| `change` | `boolean \| string \| number` | 选定或确认修改时触发。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `focus(options?)` | `void` | 聚焦开关按钮。 |

| 插槽 | 说明 |
| --- | --- |
| `active` | 打开时内容。 |
| `inactive` | 关闭时内容。 |
| `active-action` | 打开时的圆点内容。 |
| `inactive-action` | 关闭时的圆点内容。 |

<a id="time-picker"></a>

## 时间选择器 Time Picker

[文档示例](../../examples/time-picker.html) · [HTML](../../examples/html/time-picker.html) · [Vue](../../examples/vue/time-picker.vue) · [React](../../examples/react/time-picker.jsx)

### `cv-time-picker` · `CvTimePicker`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| Date \| number \| 数组` | `空` | 时间 HH:mm，区间为起止值数组。 |
| `value / model-value` | `string \| Date \| number \| 数组` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `default-value` | `Date \| string \| 数组` | `—` | 没有选中值时打开面板的初始日期或时间。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `id` | `string` | `—` | 控件标识。 |
| `name` | `string` | `—` | 输入框名称。 |
| `format` | `string` | `—` | 输入框的显示格式，例如 YYYY/MM/DD 或 HH:mm:ss。 |
| `value-format` | `string` | `—` | 绑定值的格式。x 表示毫秒时间戳，X 表示秒时间戳。 |
| `start-placeholder` | `string` | `—` | 区间起点提示。 |
| `end-placeholder` | `string` | `—` | 区间终点提示。 |
| `range-separator` | `string` | `至` | 区间分隔文字。 |
| `aria-label` | `string` | `—` | 无障碍名称。 |
| `tabindex` | `number` | `0` | 输入框的焦点顺序。 |
| `placement` | `string` | `—` | 面板弹出位置。 |
| `popper-class` | `string` | `—` | 附加到面板的类名。 |
| `popper-style` | `object` | `—` | 面板的内联样式。 |
| `clear-icon` | `string` | `—` | 清空按钮图标。 |
| `validate-event` | `boolean` | `true` | 参与表单校验。 |
| `save-on-blur` | `boolean` | `true` | 失焦时保存面板上选择的时间。 |
| `editable` | `boolean` | `true` | 允许手动输入。 |
| `automatic-dropdown` | `boolean` | `true` | 聚焦时自动展开。 |
| `empty-values` | `unknown[]` | `—` | 视为空的值。 |
| `value-on-clear` | `unknown \| Function` | `—` | 清空时写入的值。 |
| `arrow-control` | `boolean` | `false` | 使用箭头增减时间。 |
| `disabled-hours` | `(role, other) => number[]` | `—` | 返回禁用的小时。 |
| `disabled-minutes` | `(hour, role, other) => number[]` | `—` | 返回禁用的分钟。 |
| `disabled-seconds` | `(hour, minute, role, other) => number[]` | `—` | 返回禁用的秒。 |
| `prefix-icon` | `string` | `—` | 更换触发按钮的图标。 |
| `is-range` | `boolean` | `false` | 显示起止两个输入框，选定开始后自动切换到结束。 |
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |
| `placeholder` | `string` | `按模式显示日期或时间提示` | 空值时的占位提示。 |
| `min` | `string` | `—` | 下限，格式与输入模式一致。 |
| `max` | `string` | `—` | 上限，格式与输入模式一致。 |
| `clearable` | `boolean` | `true` | 显示清除按钮。 |
| `readonly` | `boolean` | `false` | 只读，阻止修改。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `label` | `string` | `—` | 控件的无障碍名称。 |
| `teleported` | `boolean` | `true` | 默认在浏览器顶层展开。设为 false 时在组件内部定位。 |
| `append-to` | `string \| Element` | `—` | 指定浮层容器，可传 CSS 选择器或已挂载的元素。 |
| `popper-options` | `object` | `—` | 支持 placement 以及 offset、flip 两个修饰器的偏移和备选方位。 |
| `fallback-placements` | `string[]` | `—` | 首选方向空间不足时按顺序尝试的方位。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| Date \| number \| 数组` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| Date \| number \| 数组` | 值更新时触发。 |
| `change` | `string \| Date \| number \| 数组` | 选定或确认修改时触发。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `clear` | `unknown` | 清空后触发。 |
| `focus` | `FocusEvent` | 获得焦点。 |
| `blur` | `FocusEvent` | 失去焦点。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `focus()` | `void` | 聚焦控件。 |
| `blur()` | `void` | 移除焦点。 |
| `handleOpen()` | `void` | 展开浮层。 |
| `handleClose()` | `void` | 关闭浮层。 |

| 插槽 | 说明 |
| --- | --- |
| `range-separator` | 自定义区间分隔内容。 |

<a id="time-select"></a>

## 时间选择 Time Select

[文档示例](../../examples/time-select.html) · [HTML](../../examples/html/time-select.html) · [Vue](../../examples/vue/time-select.vue) · [React](../../examples/react/time-select.jsx)

### `cv-time-select` · `CvTimeSelect`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string` | `空` | 选中的 HH:mm 时间。 |
| `value / model-value` | `string` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `format` | `string` | `HH:mm` | 设置 hh:mm A 以十二小时制显示。 |
| `start` | `string` | `09:00` | 起始时间。 |
| `end` | `string` | `18:00` | 结束时间。 |
| `step` | `string` | `00:30` | 相邻时间间隔，格式为 HH:mm。 |
| `min-time` | `string` | `—` | 早于此时间的选项不可选。 |
| `max-time` | `string` | `23:59` | 晚于此时间的选项不可选。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `placeholder` | `string` | `选择时间` | 空值时的占位提示。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |
| `clearable` | `boolean` | `true` | 显示清空按钮。 |
| `empty-values` | `unknown[]` | `["", null, undefined]` | 视为空值的取值列表。 |
| `value-on-clear` | `unknown \| (() => unknown)` | `空字符串` | 清空时写回的值，支持函数。 |
| `popper-class` | `string \| object \| array` | `—` | 弹层附加类名。 |
| `popper-style` | `string \| object \| array` | `—` | 弹层样式。 |
| `include-end-time` | `boolean` | `false` | 步长无法整除区间时仍追加结束时间。 |
| `editable` | `boolean` | `true` | 允许输入文字筛选时间。 |
| `clear-icon` | `string` | `—` | 清空按钮图标。 |
| `prefix-icon` | `string` | `—` | 输入框前缀图标。 |
| `name` | `string` | `—` | 表单控件名称。 |
| `effect` | `string` | `—` | 弹层主题。 |
| `teleported` | `boolean` | `true` | 默认在浏览器顶层展开。设为 false 时在组件内部定位。 |
| `append-to` | `string \| Element` | `—` | 指定浮层容器，可传 CSS 选择器或已挂载的元素。 |
| `popper-options` | `object` | `—` | 支持 placement 以及 offset、flip 两个修饰器的偏移和备选方位。 |
| `fallback-placements` | `string[]` | `—` | 首选方向空间不足时按顺序尝试的方位。 |
| `persistent` | `boolean` | `false` | 关闭后在组件内部保留面板节点。 |
| `id` | `string` | `—` | 触发按钮的标识。 |
| `validate-event` | `boolean` | `true` | 启用表单交互校验。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string` | 交互产生新值，v-model 据此回写。 |
| `input` | `string` | 值更新时触发。 |
| `change` | `string` | 选定或确认修改时触发。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `clear` | `string` | 清空选中的时间。 |
| `focus` | `FocusEvent` | 获得焦点。 |
| `blur` | `FocusEvent` | 失去焦点。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `focus()` | `void` | 聚焦控件。 |
| `blur()` | `void` | 移除焦点。 |

<a id="transfer"></a>

## 穿梭框 Transfer

[文档示例](../../examples/transfer.html) · [HTML](../../examples/html/transfer.html) · [Vue](../../examples/vue/transfer.vue) · [React](../../examples/react/transfer.jsx)

### `cv-transfer` · `CvTransfer`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `Key[]` | `[]` | 右侧已选项目的键。 |
| `value / model-value` | `Key[]` | `[]` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `filterable` | `boolean` | `false` | 分别搜索两侧的数据。 |
| `empty-text` | `string` | `暂无数据` | 列表为空时显示的文字。 |
| `data` | `{ key, label, disabled? }[]` | `[]` | 左右两侧共用的项目数组。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `filter-placeholder` | `string` | `搜索` | 筛选提示。 |
| `filter-method` | `(query, item) => boolean` | `—` | 自定义过滤。 |
| `props` | `object` | `—` | 映射 key、label、disabled。 |
| `target-order` | `original \| push \| unshift` | `original` | 目标列表顺序。 |
| `titles` | `string[]` | `—` | 两侧面板标题。 |
| `button-texts` | `string[]` | `—` | 移动按钮文字。 |
| `render-content` | `(item) => string` | `—` | 自定义行文字。 |
| `validate-event` | `boolean` | `true` | 参与表单校验。 |
| `left-default-checked` | `Key[]` | `—` | 左侧默认勾选。 |
| `right-default-checked` | `Key[]` | `—` | 右侧默认勾选。 |
| `format` | `{ noChecked?: string, hasChecked?: string }` | `—` | 分别设置未勾选和勾选后的统计文字。用 ${checked} 表示已勾选数，${total} 表示筛选后的总数。 |
| `virtual-scroll` | `boolean` | `false` | 只渲染可视区与附近几行。全选仍作用于全部筛选结果。 |
| `item-size` | `number` | `30` | 虚拟滚动时每行的固定像素高度。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `Key[]` | 交互产生新值，v-model 据此回写。 |
| `input` | `Key[]` | 值更新时触发。 |
| `change` | `Key[]` | 选定或确认修改时触发。 |
| `left-check-change` | `{ keys, moved }` | 勾选变化。 |
| `right-check-change` | `{ keys, moved }` | 勾选变化。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `clearQuery(side)` | `void` | 传 left 或 right 清空对应侧筛选词。 |
| `leftPanel` | `{ query: string }` | 左侧面板，读写 query 设置筛选词。 |
| `rightPanel` | `{ query: string }` | 右侧面板，读写 query 设置筛选词。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | Vue 作用域插槽。使用 option 定制每行内容。 |
| `left-footer` | 面板底部或空状态内容。 |
| `right-footer` | 面板底部或空状态内容。 |
| `left-empty` | 面板底部或空状态内容。 |
| `right-empty` | 面板底部或空状态内容。 |

<a id="tree-select"></a>

## 树形选择 Tree Select

[文档示例](../../examples/tree-select.html) · [HTML](../../examples/html/tree-select.html) · [Vue](../../examples/vue/tree-select.vue) · [React](../../examples/react/tree-select.jsx)

### `cv-tree-select` · `CvTreeSelect`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| number \| Key[]` | `空` | 选中项的值，多选时为值数组。 |
| `value / model-value` | `string \| number \| Key[]` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `props` | `{ value?, label?, children?, disabled?, isLeaf?, class? }` | `—` | 指定键、标签、子节点和复选框禁用字段。懒加载用 isLeaf 标识叶子。class 可传字段名或 (data, node) => string \| Record&lt;string, boolean>。 |
| `placement` | `string` | `自动` | 面板方位和对齐，如 top-start。 |
| `offset` | `number` | `7` | 面板与触发器间距。 |
| `name` | `string` | `—` | 内部原生控件名称。 |
| `aria-label` | `string` | `—` | 控件的无障碍名称。 |
| `tabindex` | `number` | `—` | 控件焦点顺序。 |
| `loading` | `boolean` | `false` | 等待数据时显示加载提示。 |
| `loading-text` | `string` | `加载中…` | 加载提示。 |
| `no-data-text` | `string` | `暂无数据` | 无数据时显示的文字。 |
| `no-match-text` | `string` | `暂无匹配项` | 没有匹配项时的提示。 |
| `popper-class` | `string` | `—` | 面板附加类名。 |
| `value-key` | `string` | `—` | 对象的唯一键，自动补全中指定显示内容字段。 |
| `debounce` | `number` | `300` | 远程查询防抖毫秒数。 |
| `loop-navigation` | `boolean` | `true` | 键盘可在首尾循环。 |
| `validate-event` | `boolean` | `true` | 字段交互触发表单校验。 |
| `options` | `(string \| number \| Option)[]` | `[]` | 候选项。对象使用 label、value，可选 disabled 和嵌套的 children。 |
| `data` | `object[]` | `[]` | 没有 options 或子选项时使用的备选数据源。 |
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `clear-icon` | `string` | `close` | 清除图标。 |
| `collapse-tags` | `boolean` | `false` | 限制可见标签数量，其余折叠显示。 |
| `collapse-tags-tooltip` | `boolean` | `false` | 悬停时查看全部标签。 |
| `max-collapse-tags` | `number` | `1` | 折叠后最多保留的标签数。 |
| `suffix-icon` | `string` | `arrow-down` | 下拉图标。 |
| `id` | `string` | `—` | 宿主元素的 ID。 |
| `value-on-clear` | `unknown \| (() => unknown)` | `空字符串` | 清空单选时写入的值，级联路径和多选清空为数组。 |
| `automatic-dropdown` | `boolean` | `false` | 聚焦触发器时打开面板。 |
| `placeholder` | `string` | `请选择` | 空值时的占位提示。 |
| `multiple` | `boolean` | `false` | 开启多选并显示父子复选框。 |
| `show-checkbox` | `boolean` | `false` | 启用勾选多选，子项部分选中时父级显示横线，模型只包含全选节点的键。 |
| `check-strictly` | `boolean` | `false` | 父子勾选相互独立。 |
| `filterable` | `boolean` | `false` | 显示搜索框，按名称过滤。 |
| `clearable` | `boolean` | `false` | 提供清空操作。 |
| `node-key` | `string` | `—` | 树节点键字段。 |
| `default-expand-all` | `boolean` | `false` | 初始展开所有节点。 |
| `default-expanded-keys` | `Key[]` | `—` | 初始展开的节点键。 |
| `filter-node-method` | `Function` | `—` | 自定义树节点过滤。 |
| `lazy` | `boolean` | `false` | 按需加载子节点。 |
| `load` | `(node, resolve, reject) => void` | `—` | 获取子节点。 |
| `teleported` | `boolean` | `true` | 默认在浏览器顶层展开。设为 false 时在组件内部定位。 |
| `append-to` | `string \| Element` | `—` | 指定浮层容器，可传 CSS 选择器或已挂载的元素。 |
| `popper-options` | `object` | `—` | 支持 placement 以及 offset、flip 两个修饰器的偏移和备选方位。 |
| `fallback-placements` | `string[]` | `—` | 首选方向空间不足时按顺序尝试的方位。 |
| `persistent` | `boolean` | `false` | 关闭后在组件内部保留面板节点。 |
| `popper-style` | `string \| object` | `—` | 设置下拉面板样式，可传 CSS 文本或样式对象。 |
| `autocomplete` | `string` | `off` | 原生输入框的自动补全策略。 |
| `effect` | `string` | `light` | dark 使用深色面板。 |
| `empty-values` | `unknown[]` | `[]` | 认作空值的单选值列表，匹配时显示占位文字。 |
| `fit-input-width` | `boolean \| number` | `false` | true 跟随触发器宽度，数字指定面板像素宽度。 |
| `highlight-current` | `boolean` | `false` | 高亮当前节点。关闭高亮后仍可通过 getCurrentNode() 读取当前项。 |
| `scrollbar-always-on` | `boolean` | `false` | 为树列表保留纵向滚动条。 |
| `render-content` | `(h, { node, data, store }) => Node \| string` | `—` | 自定义节点标签，保留展开箭头与勾选框。h 可用标签名、属性和子内容创建 DOM 元素。store 为组件实例。 |
| `cache-data` | `TreeNode[]` | `[]` | 补充懒加载之前的标签。实际数据加载后优先显示真实节点，缓存不进入下拉列表。 |
| `indent` | `number` | `14` | 每层节点缩进，单位 px。 |
| `accordion` | `boolean` | `false` | 展开时收起同级的其他分支。 |
| `check-on-click-node` | `boolean` | `false` | 勾选模式下点击节点名称时同步勾选。 |
| `check-on-click-leaf` | `boolean` | `true` | 勾选模式下允许点击叶子名称切换复选框。 |
| `expand-on-click-node` | `boolean` | `true` | 勾选模式下允许点击父节点名称切换展开状态。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| number \| Key[]` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| number \| Key[]` | 值更新时触发。 |
| `change` | `string \| number \| Key[]` | 选定或确认修改时触发。 |
| `select` | `Option` | 返回选中的对象，包含 label 与 value。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `focus` | `FocusEvent` | 控件获得焦点。 |
| `blur` | `FocusEvent` | 控件失去焦点。 |
| `popup-scroll` | `{ scrollTop, scrollLeft }` | 下拉列表滚动。 |
| `end-reached` | `top \| bottom \| left \| right` | 滚动至边缘时返回方向。 |
| `search-error` | `unknown` | 异步查询失败。 |
| `remove-tag` | `Key` | 多选时取消选中。 |
| `clear` | `新值` | 点击清空图标。 |
| `node-click` | `object` | 树节点交互。 |
| `current-change` | `object` | 树节点交互。 |
| `check` | `object` | 树节点交互。 |
| `check-change` | `object` | 树节点交互。 |
| `node-expand` | `object` | 树节点交互。 |
| `node-collapse` | `object` | 树节点交互。 |
| `load-error` | `unknown` | 加载失败。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `focus()` | `void` | 聚焦当前控件。 |
| `blur()` | `void` | 移除焦点并关闭浮层。 |
| `close()` | `void` | 收起面板。 |
| `inputRef` | `HTMLInputElement \| null` | 只读，面板的搜索框或当前输入框。 |
| `selectedLabel` | `string \| string[]` | 选中值对应的标签。 |
| `getHalfCheckedKeys()` | `Key[]` | 读取半选键。 |
| `getCheckedKeys()` | `Key[]` | 读取勾选键。 |
| `setCheckedKeys(keys)` | `void` | 写入选中键。 |
| `treeRef` | `TreeSelectInstance` | 操作树节点的组件实例。 |
| `selectRef` | `TreeSelectInstance` | 操作选择框的组件实例。 |
| `filter(query)` | `void` | 按节点名称过滤。 |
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

| 插槽 | 说明 |
| --- | --- |
| `header` | 下拉选项上方的说明。 |
| `footer` | 下拉选项下方的说明。 |
| `empty` | 空列表内容。 |
| `loading` | 等待返回时的内容。 |
| `prefix` | 触发器前缀。 |

### `cv-option` · `CvOption`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | `—` | 显示名称，默认使用内部文本。 |
| `value` | `string` | `—` | 选项值，默认使用内部文本。 |
| `disabled` | `boolean` | `false` | 禁止选择。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 选项名称。 |

<a id="upload"></a>

## 上传器 Upload

[文档示例](../../examples/upload.html) · [HTML](../../examples/html/upload.html) · [Vue](../../examples/vue/upload.vue) · [React](../../examples/react/upload.jsx)

### `cv-upload` · `CvUpload`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `File[]` | `[]` | 浏览器 File 对象数组。通过 v-model 或 fileList 控制。 |
| `file-list` | `File[]` | `[]` | 通过 :file-list 或 .fileList 设置文件列表。 |
| `action` | `string` | `—` | 上传地址。未设置时只操作本地列表。 |
| `name` | `string` | `file` | FormData 中的字段名。 |
| `auto-upload` | `boolean` | `false` | 添加后自动向 action 发送 POST 请求。 |
| `drag` | `boolean` | `false` | 启用拖放。 |
| `directory` | `boolean` | `false` | 允许从文件夹选择多个文件。 |
| `crossorigin` | `string` | `—` | 缩略图的跨域请求方式，支持 anonymous 和 use-credentials。 |
| `on-preview` | `(file) => void` | `—` | 点击文件名时调用。 |
| `on-remove` | `(file, files) => void` | `—` | 移除后返回文件及剩余列表。 |
| `on-success` | `(response, file, files) => void` | `—` | 上传成功时返回响应和文件信息。 |
| `on-error` | `(error, file, files) => void` | `—` | 上传失败时返回错误和文件信息。 |
| `on-progress` | `(event, file, files) => void` | `—` | 读取 event.percent 跟踪进度。 |
| `on-change` | `(file, files) => void` | `—` | 选中、上传成功或上传失败时调用。 |
| `on-exceed` | `(files, existing) => void` | `—` | 超过数量上限时返回新文件与原列表。 |
| `method` | `string` | `POST` | 上传请求方法。 |
| `headers` | `HeadersInit` | `—` | 附加请求头。 |
| `data` | `object \| (file) => object \| Promise` | `—` | 随请求发送的额外表单字段。 |
| `with-credentials` | `boolean` | `false` | 跨域请求携带凭据。 |
| `show-file-list` | `boolean` | `true` | 显示已选文件列表。 |
| `list-type` | `text \| picture \| picture-card` | `text` | 图片模式在列表中展示本地缩略图。 |
| `before-upload` | `(file) => boolean \| Blob \| Promise` | `—` | 返回 false 阻止上传，可返回处理后的文件。 |
| `before-remove` | `(file, files) => boolean \| Promise` | `—` | 返回 false 或拒绝 Promise 可阻止移除。 |
| `http-request` | `(options) => Promise \| { abort }` | `—` | 自定义上传请求，可通过 onSuccess、onError、onProgress 回传结果。 |
| `multiple` | `boolean` | `false` | 允许同时选择多个文件。 |
| `accept` | `string` | `—` | 允许的扩展名或 MIME 类型，以逗号分隔。 |
| `limit` | `number` | `不限` | 文件数量上限。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `File[]` | 交互产生新值，v-model 据此回写。 |
| `input` | `File[]` | 值更新时触发。 |
| `change` | `File[]` | 选定或确认修改时触发。 |
| `preview` | `File` | 点击文件名。 |
| `progress` | `{ file, percent }` | 上传进度。 |
| `remove` | `File` | 用户移除的文件。 |
| `exceed` | `File[]` | 超过数量限制时返回本次选择。 |
| `success` | `{ file, response }` | 上传成功，response 为解析后的响应内容。 |
| `error` | `string \| { file, error }` | 类型不支持或上传出错。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `submit()` | `Promise<void>` | 提交未成功且没有正在上传的文件。 |
| `abort(file?)` | `void` | 取消指定文件的上传，省略参数取消所有请求。 |
| `clearFiles(states?)` | `void` | 按 ready、uploading、success、fail 清空文件，省略参数清空全部。 |
| `handleStart(file)` | `void` | 将本地 File 加入列表，遵循格式、数量和自动上传设置。 |
| `handleRemove(file)` | `Promise<void>` | 移除文件并取消该文件的上传。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 上传按钮或拖放区域内容。 |
| `trigger` | 选择文件的触发内容。 |
| `file` | 首个文件，自定义后续项使用 file-1 等。 |
| `tip` | 文件限制等说明。 |
