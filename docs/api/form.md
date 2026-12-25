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
| `end-reached` | `bottom` | 滚动到底部。 |
| `search-error` | `unknown` | 异步查询失败。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `focus()` | `void` | 聚焦当前控件。 |
| `blur()` | `void` | 移除焦点并关闭浮层。 |
| `close()` | `void` | 收起面板。 |
| `inputRef` | `HTMLInputElement \| null` | 只读，面板的搜索框或当前输入框。 |

| 插槽 | 说明 |
| --- | --- |
| `header` | 下拉选项上方的说明。 |
| `footer` | 下拉选项下方的说明。 |
| `empty` | 空列表内容。 |
| `loading` | 等待返回时的内容。 |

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
| `clear-icon` | `string` | `close` | 清除图标。 |
| `collapse-tags` | `boolean` | `false` | 限制可见标签数量，其余折叠显示。 |
| `collapse-tags-tooltip` | `boolean` | `false` | 悬停时查看全部标签。 |
| `max-collapse-tags` | `number` | `1` | 折叠后最多保留的标签数。 |
| `suffix-icon` | `string` | `arrow-down` | 下拉图标。 |
| `id` | `string` | `—` | 宿主元素的 ID。 |
| `value-on-clear` | `string` | `空字符串` | 清空单选的写入值。 |
| `automatic-dropdown` | `boolean` | `false` | 聚焦触发器时打开面板。 |
| `show-last-level` | `boolean` | `false` | 只显示末级名称。 |
| `placeholder` | `string` | `请选择` | 空值时的占位提示。 |
| `multiple` | `boolean` | `false` | 允许多选。 |
| `filterable` | `boolean` | `false` | 显示搜索框，按名称过滤。 |
| `clearable` | `boolean` | `false` | 提供清空操作。 |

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
| `end-reached` | `bottom` | 滚动到底部。 |
| `search-error` | `unknown` | 异步查询失败。 |
| `remove-tag` | `Key` | 多选时取消选中。 |
| `clear` | `新值` | 点击清空图标。 |
| `expand-change` | `Key[]` | 展开下级时返回当前路径。 |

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
| `v-model` | `string` | `#409eff` | 十六进制颜色，开启透明度时也可用八位色值。 |
| `value / model-value` | `string` | `#409eff` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `show-alpha` | `boolean` | `false` | 显示透明度通道并输出八位十六进制颜色。 |
| `border` | `boolean` | `false` | 显示面板边框。 |
| `predefine` | `string[]` | `内置 6 色` | 面板底部可点击的预设颜色。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string` | 交互产生新值，v-model 据此回写。 |
| `input` | `string` | 值更新时触发。 |
| `change` | `string` | 选定或确认修改时触发。 |

<a id="color-picker"></a>

## 颜色选择器 Color Picker

[文档示例](../../examples/color-picker.html) · [HTML](../../examples/html/color-picker.html) · [Vue](../../examples/vue/color-picker.vue) · [React](../../examples/react/color-picker.jsx)

### `cv-color-picker` · `CvColorPicker`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string` | `#409eff` | 十六进制颜色，开启透明度时也可用八位色值。 |
| `value / model-value` | `string` | `#409eff` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `show-alpha` | `boolean` | `false` | 显示透明度通道并输出八位十六进制颜色。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `predefine` | `string[]` | `内置 6 色` | 面板底部可点击的预设颜色。 |
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string` | 交互产生新值，v-model 据此回写。 |
| `input` | `string` | 值更新时触发。 |
| `change` | `string` | 选定或确认修改时触发。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |

<a id="date-picker-panel"></a>

## 日期选择器面板 Date Picker Panel

[文档示例](../../examples/date-picker-panel.html) · [HTML](../../examples/html/date-picker-panel.html) · [Vue](../../examples/vue/date-picker-panel.vue) · [React](../../examples/react/date-picker-panel.jsx)

### `cv-date-picker-panel` · `CvDatePickerPanel`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| Date` | `今天` | 输入日期或 Date 对象，选中后返回 YYYY-MM-DD 字符串。 |
| `value / model-value` | `string \| Date` | `今天` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `min` | `string` | `—` | 最早可选日期。 |
| `max` | `string` | `—` | 最晚可选日期。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `border` | `boolean` | `false` | 显示面板边框。 |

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

<a id="date-picker"></a>

## 日期选择器 Date Picker

[文档示例](../../examples/date-picker.html) · [HTML](../../examples/html/date-picker.html) · [Vue](../../examples/vue/date-picker.vue) · [React](../../examples/react/date-picker.jsx)

### `cv-date-picker` · `CvDatePicker`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| [string, string]` | `空` | 日期为 YYYY-MM-DD，年月为 YYYY-MM，周为 YYYY-Www，区间为起止值数组。 |
| `value / model-value` | `string \| [string, string]` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `type` | `date \| daterange \| month \| monthrange \| year \| yearrange \| week \| datetime \| datetimerange` | `date` | 日期输入模式，含 range 时启用区间。 |
| `default-value` | `string` | `—` | 没有选中值时打开面板的初始日期或时间。 |
| `format` | `string` | `—` | YYYY/MM/DD 或 YYYY/MM/DD HH:mm 以斜线展示日期，不改变模型。 |
| `prefix-icon` | `string` | `—` | 更换触发按钮的图标。 |
| `is-range` | `boolean` | `false` | 显示起止两个输入框，选定开始后自动切换到结束。 |
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |
| `placeholder` | `string` | `按模式显示日期或时间提示` | 空值时的占位提示。 |
| `min` | `string` | `—` | 下限，格式与输入模式一致。 |
| `max` | `string` | `—` | 上限，格式与输入模式一致。 |
| `clearable` | `boolean` | `false` | 提供清空操作。 |
| `readonly` | `boolean` | `false` | 只读，阻止修改。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `label` | `string` | `—` | 控件的无障碍名称。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| [string, string]` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| [string, string]` | 值更新时触发。 |
| `change` | `string \| [string, string]` | 选定或确认修改时触发。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `clear` | `string \| [string, string]` | 点击清除按钮后触发。 |

| 插槽 | 说明 |
| --- | --- |
| `YYYY-MM-DD` | 在指定日期上追加标记。 |

<a id="datetime-picker"></a>

## 日期时间选择器 DateTime Picker

[文档示例](../../examples/datetime-picker.html) · [HTML](../../examples/html/datetime-picker.html) · [Vue](../../examples/vue/datetime-picker.vue) · [React](../../examples/react/datetime-picker.jsx)

### `cv-datetime-picker` · `CvDatetimePicker`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| [string, string]` | `空` | 本地时间 YYYY-MM-DDTHH:mm，区间为起止值数组。 |
| `value / model-value` | `string \| [string, string]` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `type` | `datetime \| datetimerange` | `datetime` | 日期输入模式，含 range 时启用区间。 |
| `default-value` | `string` | `—` | 没有选中值时打开面板的初始日期或时间。 |
| `format` | `string` | `—` | YYYY/MM/DD 或 YYYY/MM/DD HH:mm 以斜线展示日期，不改变模型。 |
| `prefix-icon` | `string` | `—` | 更换触发按钮的图标。 |
| `is-range` | `boolean` | `false` | 显示起止两个输入框，选定开始后自动切换到结束。 |
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |
| `placeholder` | `string` | `按模式显示日期或时间提示` | 空值时的占位提示。 |
| `min` | `string` | `—` | 下限，格式与输入模式一致。 |
| `max` | `string` | `—` | 上限，格式与输入模式一致。 |
| `clearable` | `boolean` | `false` | 提供清空操作。 |
| `readonly` | `boolean` | `false` | 只读，阻止修改。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `label` | `string` | `—` | 控件的无障碍名称。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| [string, string]` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| [string, string]` | 值更新时触发。 |
| `change` | `string \| [string, string]` | 选定或确认修改时触发。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `clear` | `string \| [string, string]` | 点击清除按钮后触发。 |

| 插槽 | 说明 |
| --- | --- |
| `YYYY-MM-DD` | 在指定日期上追加标记。 |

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
| `validate` | `boolean` | 整体校验结束。 |
| `submit` | `object` | 点击 native-type=submit 且校验通过，返回字段对象。 |
| `reset` | `object` | 恢复初始值后的字段对象。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `validate(callback?)` | `Promise<boolean>` | 校验所有字段，可传入 (ok: boolean) => void。 |
| `validateField(props)` | `Promise<boolean>` | 仅验证指定字段，支持字段名或名称数组。 |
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
| `prop` | `string` | `—` | 字段键，需与数据和校验规则一致。 |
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
| `validate()` | `Promise<boolean>` | 校验当前字段。 |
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

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `number` | 交互产生新值，v-model 据此回写。 |
| `input` | `number` | 值更新时触发。 |
| `change` | `number` | 选定或确认修改时触发。 |

| 插槽 | 说明 |
| --- | --- |
| `prefix` | 前缀 |
| `suffix` | 后缀 |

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

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string[]` | 交互产生新值，v-model 据此回写。 |
| `input` | `string[]` | 值更新时触发。 |
| `change` | `string[]` | 选定或确认修改时触发。 |
| `add-tag` | `string` | 按回车添加的文本。 |
| `remove-tag` | `string` | 被移除的文本。 |

| 插槽 | 说明 |
| --- | --- |
| `prefix` | 前缀 |
| `suffix` | 后缀 |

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

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string` | 交互产生新值，v-model 据此回写。 |
| `input` | `string` | 值更新时触发。 |
| `change` | `string` | 选定或确认修改时触发。 |
| `finish` | `string` | 输入达到指定位数时返回完整内容。 |

<a id="mention"></a>

## 提及 Mention

[文档示例](../../examples/mention.html) · [HTML](../../examples/html/mention.html) · [Vue](../../examples/vue/mention.vue) · [React](../../examples/react/mention.jsx)

### `cv-mention` · `CvMention`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string` | `空` | 完整文本，选择候选后替换末尾的 @关键字。 |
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
| `prefix` | `string` | `@` | 触发提及的字符。 |
| `split` | `string` | `空格` | 选中后添加的分隔符。 |
| `filter-option` | `(query, item) => boolean` | `—` | 自定义候选筛选。 |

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
| `end-reached` | `bottom` | 滚动到底部。 |
| `search-error` | `unknown` | 异步查询失败。 |
| `search` | `string` | 提及关键词发生变化。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `focus()` | `void` | 聚焦当前控件。 |
| `blur()` | `void` | 移除焦点并关闭浮层。 |
| `close()` | `void` | 收起面板。 |
| `inputRef` | `HTMLInputElement \| null` | 只读，面板的搜索框或当前输入框。 |

| 插槽 | 说明 |
| --- | --- |
| `header` | 下拉选项上方的说明。 |
| `footer` | 下拉选项下方的说明。 |
| `empty` | 空列表内容。 |
| `loading` | 等待返回时的内容。 |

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

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `number` | 交互产生新值，v-model 据此回写。 |
| `input` | `number` | 值更新时触发。 |
| `change` | `number` | 选定或确认修改时触发。 |

<a id="select"></a>

## 选择器 Select

[文档示例](../../examples/select.html) · [HTML](../../examples/html/select.html) · [Vue](../../examples/vue/select.vue) · [React](../../examples/react/select.jsx)

### `cv-select` · `CvSelect`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| number \| Key[]` | `空` | 选中项的值，多选时为值数组。 |
| `value / model-value` | `string \| number \| Key[]` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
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
| `clear-icon` | `string` | `close` | 清除图标。 |
| `collapse-tags` | `boolean` | `false` | 限制可见标签数量，其余折叠显示。 |
| `collapse-tags-tooltip` | `boolean` | `false` | 悬停时查看全部标签。 |
| `max-collapse-tags` | `number` | `1` | 折叠后最多保留的标签数。 |
| `suffix-icon` | `string` | `arrow-down` | 下拉图标。 |
| `id` | `string` | `—` | 宿主元素的 ID。 |
| `value-on-clear` | `string` | `空字符串` | 清空单选的写入值。 |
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
| `end-reached` | `bottom` | 滚动到底部。 |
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
| `clear-icon` | `string` | `close` | 清除图标。 |
| `collapse-tags` | `boolean` | `false` | 限制可见标签数量，其余折叠显示。 |
| `collapse-tags-tooltip` | `boolean` | `false` | 悬停时查看全部标签。 |
| `max-collapse-tags` | `number` | `1` | 折叠后最多保留的标签数。 |
| `suffix-icon` | `string` | `arrow-down` | 下拉图标。 |
| `id` | `string` | `—` | 宿主元素的 ID。 |
| `value-on-clear` | `string` | `空字符串` | 清空单选的写入值。 |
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
| `end-reached` | `bottom` | 滚动到底部。 |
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
| `v-model` | `string \| [string, string]` | `空` | 时间 HH:mm，区间为起止值数组。 |
| `value / model-value` | `string \| [string, string]` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
| `default-value` | `string` | `—` | 没有选中值时打开面板的初始日期或时间。 |
| `prefix-icon` | `string` | `—` | 更换触发按钮的图标。 |
| `is-range` | `boolean` | `false` | 显示起止两个输入框，选定开始后自动切换到结束。 |
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |
| `placeholder` | `string` | `按模式显示日期或时间提示` | 空值时的占位提示。 |
| `min` | `string` | `—` | 下限，格式与输入模式一致。 |
| `max` | `string` | `—` | 上限，格式与输入模式一致。 |
| `clearable` | `boolean` | `false` | 提供清空操作。 |
| `readonly` | `boolean` | `false` | 只读，阻止修改。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `label` | `string` | `—` | 控件的无障碍名称。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string \| [string, string]` | 交互产生新值，v-model 据此回写。 |
| `input` | `string \| [string, string]` | 值更新时触发。 |
| `change` | `string \| [string, string]` | 选定或确认修改时触发。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `clear` | `string \| [string, string]` | 点击清除按钮后触发。 |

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
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |
| `clearable` | `boolean` | `false` | 提供清空操作。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string` | 交互产生新值，v-model 据此回写。 |
| `input` | `string` | 值更新时触发。 |
| `change` | `string` | 选定或确认修改时触发。 |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `clear` | `string` | 清空选中的时间。 |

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

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `Key[]` | 交互产生新值，v-model 据此回写。 |
| `input` | `Key[]` | 值更新时触发。 |
| `change` | `Key[]` | 选定或确认修改时触发。 |

<a id="tree-select"></a>

## 树形选择 Tree Select

[文档示例](../../examples/tree-select.html) · [HTML](../../examples/html/tree-select.html) · [Vue](../../examples/vue/tree-select.vue) · [React](../../examples/react/tree-select.jsx)

### `cv-tree-select` · `CvTreeSelect`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `string \| number \| Key[]` | `空` | 选中项的值，多选时为值数组。 |
| `value / model-value` | `string \| number \| Key[]` | `空` | 初始值或单向绑定，可用 .value 或 .modelValue 读写。 |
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
| `clear-icon` | `string` | `close` | 清除图标。 |
| `collapse-tags` | `boolean` | `false` | 限制可见标签数量，其余折叠显示。 |
| `collapse-tags-tooltip` | `boolean` | `false` | 悬停时查看全部标签。 |
| `max-collapse-tags` | `number` | `1` | 折叠后最多保留的标签数。 |
| `suffix-icon` | `string` | `arrow-down` | 下拉图标。 |
| `id` | `string` | `—` | 宿主元素的 ID。 |
| `value-on-clear` | `string` | `空字符串` | 清空单选的写入值。 |
| `automatic-dropdown` | `boolean` | `false` | 聚焦触发器时打开面板。 |
| `placeholder` | `string` | `请选择` | 空值时的占位提示。 |
| `multiple` | `boolean` | `false` | 开启多选并显示父子复选框。 |
| `show-checkbox` | `boolean` | `false` | 启用勾选多选，子项部分选中时父级显示横线，模型只包含全选节点的键。 |
| `check-strictly` | `boolean` | `false` | 父子勾选相互独立。 |
| `filterable` | `boolean` | `false` | 显示搜索框，按名称过滤。 |
| `clearable` | `boolean` | `false` | 提供清空操作。 |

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
| `end-reached` | `bottom` | 滚动到底部。 |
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
| `getHalfCheckedKeys()` | `Key[]` | 读取半选键。 |
| `getCheckedKeys()` | `Key[]` | 读取勾选键。 |
| `setCheckedKeys(keys)` | `void` | 写入选中键。 |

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
| `multiple` | `boolean` | `false` | 允许同时选择多个文件。 |
| `accept` | `string` | `—` | 允许的扩展名或 MIME 类型，以逗号分隔。 |
| `limit` | `number` | `不限` | 文件数量上限。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `File[]` | 交互产生新值，v-model 据此回写。 |
| `input` | `File[]` | 值更新时触发。 |
| `change` | `File[]` | 选定或确认修改时触发。 |
| `remove` | `File` | 用户移除的文件。 |
| `exceed` | `File[]` | 超过数量限制时返回本次选择。 |
| `success` | `{ file, response }` | 上传成功，response 是原生 Response。 |
| `error` | `string \| { file, error }` | 类型不支持或上传出错。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `submit()` | `Promise<void>` | 提交未成功且没有正在上传的文件。 |
| `abort()` | `void` | 取消正在进行的请求。 |
| `clearFiles()` | `void` | 取消请求并清空列表。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 上传按钮或拖放区域内容。 |
| `tip` | 文件限制等说明。 |
