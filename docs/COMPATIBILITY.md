# Element Plus 接口差异清单

按 Element Plus 2.14.10 中文组件页的公开表格与 Civic UI 的 API 注册表对照。共 82 页，收录 2174 个标识符，其中 1069 个未在对应标签的同类 API 下找到同名项。

每个组件名链接到对应官网。末列列出需核实的属性、事件、方法、插槽以及子组件。驼峰和短横线按同名处理，默认插槽和 v-model 按对应名称匹配。省略已废弃项目、嵌套选项表和从其他页面继承的接口。指令按属性比对。

**同名不代表行为一致**。参数类型、默认值、交互、可访问性、Vue 上下文和渲染结果需要单独验证。未同名项可能已有其他写法，例如框架指令与 Web Component 标签。请以 [本地示例](EXAMPLES.md) 和各组件 API 为准。

运行 `pnpm run docs` 从 `scripts/element-plus-api.json` 及当前 API 注册表重新生成。`pnpm run docs:check` 可检查清单是否过期。浏览器回归入口为 `/tests/catalog.html`、`/tests/frameworks.html` 和 `/tests/feedback.html`。

| 官网组件 | 基线条目 | 同名 | 待核对 |
| --- | ---: | ---: | --- |
| [Button 按钮](https://element-plus.org/zh-CN/component/button.html) | 31 | 31 | 0 |
| [Border 边框](https://element-plus.org/zh-CN/component/border.html) | — | — | 无独立 API 表 |
| [Color 色彩](https://element-plus.org/zh-CN/component/color.html) | — | — | 无独立 API 表 |
| [Container 布局容器](https://element-plus.org/zh-CN/component/container.html) | 9 | 9 | 0 |
| [Icon 图标](https://element-plus.org/zh-CN/component/icon.html) | 3 | 3 | 0 |
| [Layout 布局](https://element-plus.org/zh-CN/component/layout.html) | 16 | 16 | 0 |
| [Link 链接](https://element-plus.org/zh-CN/component/link.html) | 8 | 8 | 0 |
| [Text 文本](https://element-plus.org/zh-CN/component/text.html) | 7 | 7 | 0 |
| [Scrollbar 滚动条](https://element-plus.org/zh-CN/component/scrollbar.html) | 27 | 25 | [查看 2 项](#scrollbar) |
| [Space 间距](https://element-plus.org/zh-CN/component/space.html) | 11 | 7 | [查看 4 项](#space) |
| [Splitter 分隔面板](https://element-plus.org/zh-CN/component/splitter.html) | 15 | 7 | [查看 8 项](#splitter) |
| [Typography 排版](https://element-plus.org/zh-CN/component/typography.html) | — | — | 无独立 API 表 |
| [Config Provider 全局配置](https://element-plus.org/zh-CN/component/config-provider.html) | 13 | 2 | [查看 11 项](#config-provider) |
| [Autocomplete 自动补全](https://element-plus.org/zh-CN/component/autocomplete.html) | 49 | 27 | [查看 22 项](#autocomplete) |
| [Cascader 级联选择器](https://element-plus.org/zh-CN/component/cascader.html) | 69 | 30 | [查看 39 项](#cascader) |
| [Checkbox 多选框](https://element-plus.org/zh-CN/component/checkbox.html) | 41 | 15 | [查看 26 项](#checkbox) |
| [Color Picker Panel 颜色选择器面板](https://element-plus.org/zh-CN/component/color-picker-panel.html) | 13 | 5 | [查看 8 项](#color-picker-panel) |
| [Color Picker 颜色选择器](https://element-plus.org/zh-CN/component/color-picker.html) | 28 | 6 | [查看 22 项](#color-picker) |
| [Date Picker Panel 日期选择器面板](https://element-plus.org/zh-CN/component/date-picker-panel.html) | 27 | 4 | [查看 23 项](#date-picker-panel) |
| [Date Picker 日期选择器](https://element-plus.org/zh-CN/component/date-picker.html) | 54 | 12 | [查看 42 项](#date-picker) |
| [DateTime Picker 日期时间选择器](https://element-plus.org/zh-CN/component/datetime-picker.html) | 57 | 12 | [查看 45 项](#datetime-picker) |
| [Form 表单](https://element-plus.org/zh-CN/component/form.html) | 47 | 47 | 0 |
| [Input 输入框](https://element-plus.org/zh-CN/component/input.html) | 61 | 61 | 0 |
| [Input Number 数字输入框](https://element-plus.org/zh-CN/component/input-number.html) | 32 | 13 | [查看 19 项](#input-number) |
| [Input Tag 标签输入框](https://element-plus.org/zh-CN/component/input-tag.html) | 39 | 14 | [查看 25 项](#input-tag) |
| [Input OTP 验证码输入框](https://element-plus.org/zh-CN/component/input-otp.html) | 21 | 9 | [查看 12 项](#input-otp) |
| [Mention 提及](https://element-plus.org/zh-CN/component/mention.html) | 25 | 15 | [查看 10 项](#mention) |
| [Radio 单选框](https://element-plus.org/zh-CN/component/radio.html) | 28 | 11 | [查看 17 项](#radio) |
| [Rate 评分](https://element-plus.org/zh-CN/component/rate.html) | 24 | 9 | [查看 15 项](#rate) |
| [Select 选择器](https://element-plus.org/zh-CN/component/select.html) | 78 | 57 | [查看 21 项](#select) |
| [Virtualized Select 虚拟化选择器](https://element-plus.org/zh-CN/component/select-v2.html) | 73 | 52 | [查看 21 项](#select-v2) |
| [Slider 滑块](https://element-plus.org/zh-CN/component/slider.html) | 26 | 10 | [查看 16 项](#slider) |
| [Switch 开关](https://element-plus.org/zh-CN/component/switch.html) | 26 | 26 | 0 |
| [Time Picker 时间选择器](https://element-plus.org/zh-CN/component/time-picker.html) | 42 | 11 | [查看 31 项](#time-picker) |
| [Time Select 时间选择](https://element-plus.org/zh-CN/component/time-select.html) | 27 | 12 | [查看 15 项](#time-select) |
| [Transfer 穿梭框](https://element-plus.org/zh-CN/component/transfer.html) | 28 | 4 | [查看 24 项](#transfer) |
| [Tree Select 树形选择](https://element-plus.org/zh-CN/component/tree-select.html) | 4 | 1 | [查看 3 项](#tree-select) |
| [Upload 上传器](https://element-plus.org/zh-CN/component/upload.html) | 36 | 14 | [查看 22 项](#upload) |
| [Avatar 头像](https://element-plus.org/zh-CN/component/avatar.html) | 20 | 7 | [查看 13 项](#avatar) |
| [Badge 徽章](https://element-plus.org/zh-CN/component/badge.html) | 12 | 6 | [查看 6 项](#badge) |
| [Calendar 日历](https://element-plus.org/zh-CN/component/calendar.html) | 10 | 2 | [查看 8 项](#calendar) |
| [Card 卡片](https://element-plus.org/zh-CN/component/card.html) | 10 | 6 | [查看 4 项](#card) |
| [Carousel 走马灯](https://element-plus.org/zh-CN/component/carousel.html) | 22 | 11 | [查看 11 项](#carousel) |
| [Collapse 折叠面板](https://element-plus.org/zh-CN/component/collapse.html) | 16 | 8 | [查看 8 项](#collapse) |
| [Descriptions 描述列表](https://element-plus.org/zh-CN/component/descriptions.html) | 22 | 7 | [查看 15 项](#descriptions) |
| [Empty 空状态](https://element-plus.org/zh-CN/component/empty.html) | 6 | 2 | [查看 4 项](#empty) |
| [Image 图片](https://element-plus.org/zh-CN/component/image.html) | 51 | 7 | [查看 44 项](#image) |
| [Infinite Scroll 无限滚动](https://element-plus.org/zh-CN/component/infinite-scroll.html) | 5 | 0 | [查看 5 项](#infinite-scroll) |
| [Pagination 分页](https://element-plus.org/zh-CN/component/pagination.html) | 27 | 13 | [查看 14 项](#pagination) |
| [Progress 进度条](https://element-plus.org/zh-CN/component/progress.html) | 15 | 15 | 0 |
| [Result 结果](https://element-plus.org/zh-CN/component/result.html) | 7 | 5 | [查看 2 项](#result) |
| [Skeleton 骨架屏](https://element-plus.org/zh-CN/component/skeleton.html) | 8 | 5 | [查看 3 项](#skeleton) |
| [Table 表格](https://element-plus.org/zh-CN/component/table.html) | 116 | 18 | [查看 98 项](#table) |
| [Virtualized Table 虚拟化表格](https://element-plus.org/zh-CN/component/table-v2.html) | 48 | 5 | [查看 43 项](#table-v2) |
| [Tag 标签](https://element-plus.org/zh-CN/component/tag.html) | 16 | 7 | [查看 9 项](#tag) |
| [Timeline 时间线](https://element-plus.org/zh-CN/component/timeline.html) | 14 | 6 | [查看 8 项](#timeline) |
| [Tour 漫游式引导](https://element-plus.org/zh-CN/component/tour.html) | 36 | 8 | [查看 28 项](#tour) |
| [Tree 树形控件](https://element-plus.org/zh-CN/component/tree.html) | 59 | 16 | [查看 43 项](#tree) |
| [Virtualized Tree 虚拟化树形控件](https://element-plus.org/zh-CN/component/tree-v2.html) | 45 | 15 | [查看 30 项](#tree-v2) |
| [Statistic 统计](https://element-plus.org/zh-CN/component/statistic.html) | 25 | 7 | [查看 18 项](#statistic) |
| [Segmented 分段控制器](https://element-plus.org/zh-CN/component/segmented.html) | 13 | 7 | [查看 6 项](#segmented) |
| [Affix 固钉](https://element-plus.org/zh-CN/component/affix.html) | 11 | 3 | [查看 8 项](#affix) |
| [Anchor 锚点](https://element-plus.org/zh-CN/component/anchor.html) | 16 | 5 | [查看 11 项](#anchor) |
| [Backtop 回到顶部](https://element-plus.org/zh-CN/component/backtop.html) | 6 | 6 | 0 |
| [Breadcrumb 面包屑](https://element-plus.org/zh-CN/component/breadcrumb.html) | 6 | 3 | [查看 3 项](#breadcrumb) |
| [Dropdown 下拉菜单](https://element-plus.org/zh-CN/component/dropdown.html) | 38 | 9 | [查看 29 项](#dropdown) |
| [Menu 菜单](https://element-plus.org/zh-CN/component/menu.html) | 49 | 5 | [查看 44 项](#menu) |
| [Page Header 页头](https://element-plus.org/zh-CN/component/page-header.html) | 10 | 6 | [查看 4 项](#page-header) |
| [Steps 步骤条](https://element-plus.org/zh-CN/component/steps.html) | 16 | 5 | [查看 11 项](#steps) |
| [Tabs 标签页](https://element-plus.org/zh-CN/component/tabs.html) | 33 | 10 | [查看 23 项](#tabs) |
| [Alert 提示](https://element-plus.org/zh-CN/component/alert.html) | 12 | 12 | 0 |
| [Dialog 对话框](https://element-plus.org/zh-CN/component/dialog.html) | 40 | 37 | [查看 3 项](#dialog) |
| [Drawer 抽屉](https://element-plus.org/zh-CN/component/drawer.html) | 37 | 35 | [查看 2 项](#drawer) |
| [Loading 加载](https://element-plus.org/zh-CN/component/loading.html) | 19 | 19 | 0 |
| [Message 消息提示](https://element-plus.org/zh-CN/component/message.html) | 15 | 15 | 0 |
| [Message Box 消息弹出框](https://element-plus.org/zh-CN/component/message-box.html) | 42 | 42 | 0 |
| [Notification 通知](https://element-plus.org/zh-CN/component/notification.html) | 18 | 18 | 0 |
| [Popconfirm 气泡确认框](https://element-plus.org/zh-CN/component/popconfirm.html) | 20 | 19 | [查看 1 项](#popconfirm) |
| [Popover 弹出框](https://element-plus.org/zh-CN/component/popover.html) | 34 | 30 | [查看 4 项](#popover) |
| [Tooltip 文字提示](https://element-plus.org/zh-CN/component/tooltip.html) | 40 | 37 | [查看 3 项](#tooltip) |
| [Divider 分割线](https://element-plus.org/zh-CN/component/divider.html) | 4 | 4 | 0 |
| [Watermark 水印](https://element-plus.org/zh-CN/component/watermark.html) | 10 | 10 | 0 |

## 未同名项目

### scrollbar

- **scrollbar 属性**　`always`、`min-size`

### space

- **space 属性**　`class`、`prefix-cls`、`style`、`spacer`

### splitter

- **splitter 属性**　`lazy`
- **splitter 事件**　`collapse`
- **splitterpanel 属性**　`max`、`resizable`、`collapsible`
- **splitterpanel 插槽**　`start-collapsible`、`end-collapsible`
- **splitterpanel 方法**　`splitterPanelRef`

### config-provider

- **config-provider 属性**　`locale`、`zIndex`、`namespace`、`button`、`link`、`dialog`、`message`、`experimental-features`、`empty-values`、`value-on-clear`、`table`

### autocomplete

- **autocomplete 属性**　`clearable`、`popper-style`、`popper-options`、`show-after`、`teleported`、`append-to`、`fit-input-width`
- **autocomplete 事件**　`clear`
- **autocomplete 插槽**　`default`、`prefix`、`suffix`、`prepend`、`append`
- **autocomplete 方法**　`activated`、`handleSelect`、`handleKeyEnter`、`highlightedIndex`、`highlight`、`loading`、`popperRef`、`suggestions`、`getData`

### cascader

- **cascader 属性**　`show-all-levels`、`max-collapse-tags-tooltip-height`、`separator`、`filter-method`、`before-filter`、`popper-style`、`teleported`、`effect`、`tag-type`、`tag-effect`、`empty-values`、`persistent`、`fallback-placements`、`show-checked-strategy`、`virtual-scroll`、`fit-input-width`、`item-size`、`height`
- **cascader 插槽**　`default`、`suggestion-item`、`tag`
- **cascader 方法**　`getCheckedNodes`、`cascaderPanelRef`、`togglePopperVisible`、`contentRef`、`presentText`
- **cascaderpanel 属性**　`model-value`、`options`、`props`、`virtual-scroll`、`item-size`、`height`
- **cascaderpanel 事件**　`change`、`expand-change`、`close`
- **cascaderpanel 插槽**　`default`、`empty`
- **cascaderpanel 方法**　`getCheckedNodes`、`clearCheckedNodes`

### checkbox

- **checkbox 属性**　`true-value`、`false-value`、`border`、`size`、`name`、`validate-event`、`tabindex`、`id`、`aria-controls`、`aria-label`
- **checkboxgroup 属性**　`size`、`aria-label`、`text-color`、`fill`、`tag`、`validate-event`、`props`、`type`
- **checkboxbutton 属性**　`value`、`label`、`true-value`、`false-value`、`disabled`、`name`、`checked`
- **checkboxbutton 插槽**　`default`

### color-picker-panel

- **color-picker-panel 属性**　`color-format`、`validate-event`、`hue-slider-class`、`hue-slider-style`
- **color-picker-panel 插槽**　`footer`
- **color-picker-panel 方法**　`color`、`inputRef`、`update`

### color-picker

- **color-picker 属性**　`clearable`、`color-format`、`popper-class`、`popper-style`、`validate-event`、`tabindex`、`aria-label`、`empty-values`、`value-on-clear`、`id`、`teleported`、`persistent`、`append-to`
- **color-picker 事件**　`active-change`、`focus`、`blur`、`clear`
- **color-picker 方法**　`color`、`show`、`hide`、`focus`、`blur`

### date-picker-panel

- **date-picker-panel 属性**　`clearable`、`editable`、`type`、`default-value`、`default-time`、`value-format`、`date-format`、`time-format`、`unlink-panels`、`single-panel`、`disabled-date`、`shortcuts`、`cell-class-name`、`show-footer`、`show-confirm`、`show-week-number`
- **date-picker-panel 事件**　`calendar-change`、`clear`
- **date-picker-panel 插槽**　`default`、`prev-month`、`next-month`、`prev-year`、`next-year`

### date-picker

- **date-picker 属性**　`size`、`editable`、`start-placeholder`、`end-placeholder`、`popper-class`、`popper-style`、`popper-options`、`range-separator`、`default-time`、`value-format`、`id`、`name`、`unlink-panels`、`single-panel`、`clear-icon`、`validate-event`、`disabled-date`、`shortcuts`、`cell-class-name`、`teleported`、`empty-values`、`value-on-clear`、`fallback-placements`、`placement`、`show-footer`、`show-confirm`、`show-week-number`、`automatic-dropdown`
- **date-picker 事件**　`blur`、`focus`、`calendar-change`、`panel-change`
- **date-picker 插槽**　`default`、`range-separator`、`prev-month`、`next-month`、`prev-year`、`next-year`
- **date-picker 方法**　`focus`、`blur`、`handleOpen`、`handleClose`

### datetime-picker

- **datetime-picker 属性**　`editable`、`size`、`start-placeholder`、`end-placeholder`、`arrow-control`、`popper-class`、`popper-style`、`popper-options`、`fallback-placements`、`placement`、`range-separator`、`default-time`、`value-format`、`date-format`、`time-format`、`id`、`name`、`unlink-panels`、`single-panel`、`clear-icon`、`shortcuts`、`disabled-date`、`disabled-hours`、`disabled-minutes`、`disabled-seconds`、`cell-class-name`、`teleported`、`empty-values`、`value-on-clear`、`show-now`、`show-footer`、`show-confirm`、`show-week-number`
- **datetime-picker 事件**　`blur`、`focus`、`calendar-change`、`panel-change`
- **datetime-picker 插槽**　`default`、`range-separator`、`prev-month`、`next-month`、`prev-year`、`next-year`
- **datetime-picker 方法**　`focus`、`blur`

### input-number

- **input-number 属性**　`readonly`、`name`、`aria-label`、`placeholder`、`id`、`value-on-clear`、`validate-event`、`inputmode`、`align`、`disabled-scientific`、`tabindex`、`formatter`、`parser`
- **input-number 插槽**　`decrease-icon`、`increase-icon`
- **input-number 事件**　`blur`、`focus`
- **input-number 方法**　`focus`、`blur`

### input-tag

- **input-tag 属性**　`tag-type`、`tag-effect`、`effect`、`draggable`、`delimiter`、`collapse-tags`、`collapse-tags-tooltip`、`save-on-blur`、`validate-event`、`readonly`、`autofocus`、`id`、`tabindex`、`max-collapse-tags`、`maxlength`、`minlength`、`autocomplete`、`aria-label`
- **input-tag 事件**　`drag-tag`、`focus`、`blur`、`clear`
- **input-tag 插槽**　`tag`
- **input-tag 方法**　`focus`、`blur`

### input-otp

- **input-otp 属性**　`validator`、`inputmode`、`type`、`validate-event`、`id`、`aria-label`
- **input-otp 事件**　`focus`、`blur`
- **input-otp 插槽**　`separator`
- **input-otp 方法**　`inputRefs`、`focus`、`blur`

### mention

- **mention 属性**　`show-arrow`、`whole`、`check-is-whole`、`popper-style`、`popper-options`
- **mention 事件**　`whole-remove`
- **mention 插槽**　`label`
- **mention 方法**　`input`、`tooltip`、`dropdownVisible`

### radio

- **radio 属性**　`border`、`size`、`name`
- **radiogroup 属性**　`size`、`validate-event`、`text-color`、`fill`、`aria-label`、`name`、`id`、`props`、`type`
- **radiobutton 属性**　`value`、`label`、`disabled`、`name`
- **radiobutton 插槽**　`default`

### rate

- **rate 属性**　`low-threshold`、`high-threshold`、`colors`、`void-color`、`disabled-void-color`、`icons`、`void-icon`、`disabled-void-icon`、`show-text`、`text-color`、`score-template`、`id`、`aria-label`
- **rate 方法**　`setCurrentValue`、`resetCurrentValue`

### select

- **select 属性**　`tag-tooltip`、`effect`、`autocomplete`、`remote-show-suffix`、`popper-style`、`teleported`、`append-to`、`persistent`、`fit-input-width`、`tag-type`、`tag-effect`、`show-arrow`、`fallback-placements`、`popper-options`、`empty-values`
- **select 插槽**　`default`、`tag`、`label`
- **option-group 属性**　`label`、`disabled`
- **option-group 插槽**　`default`

### select-v2

- **select-v2 属性**　`effect`、`autocomplete`、`popper-style`、`teleported`、`append-to`、`persistent`、`popper-options`、`fit-input-width`、`height`、`item-height`、`estimated-option-height`、`scrollbar-always-on`、`show-arrow`、`fallback-placements`、`tag-tooltip`、`tag-type`、`tag-effect`、`empty-values`
- **select-v2 插槽**　`default`、`tag`、`label`

### slider

- **slider 属性**　`show-input-controls`、`input-size`、`show-stops`、`show-tooltip`、`format-tooltip`、`vertical`、`height`、`aria-label`、`range-start-label`、`range-end-label`、`format-value-text`、`tooltip-class`、`placement`、`marks`、`validate-event`、`persistent`

### time-picker

- **time-picker 属性**　`editable`、`size`、`start-placeholder`、`end-placeholder`、`arrow-control`、`popper-class`、`popper-style`、`popper-options`、`fallback-placements`、`placement`、`range-separator`、`format`、`value-format`、`id`、`name`、`aria-label`、`clear-icon`、`disabled-hours`、`disabled-minutes`、`disabled-seconds`、`teleported`、`tabindex`、`empty-values`、`value-on-clear`、`save-on-blur`
- **time-picker 事件**　`blur`、`focus`
- **time-picker 方法**　`focus`、`blur`、`handleOpen`、`handleClose`

### time-select

- **time-select 属性**　`editable`、`include-end-time`、`size`、`name`、`effect`、`prefix-icon`、`clear-icon`、`empty-values`、`value-on-clear`、`popper-class`、`popper-style`
- **time-select 事件**　`blur`、`focus`
- **time-select 方法**　`focus`、`blur`

### transfer

- **transfer 属性**　`filter-placeholder`、`filter-method`、`target-order`、`titles`、`button-texts`、`render-content`、`format`、`props`、`left-default-checked`、`right-default-checked`、`validate-event`、`virtual-scroll`、`item-size`
- **transfer 事件**　`left-check-change`、`right-check-change`
- **transfer 插槽**　`default`、`left-footer`、`right-footer`、`left-empty`、`right-empty`
- **transfer 方法**　`clearQuery`、`leftPanel`、`rightPanel`
- **transfer-panel 方法**　`query`

### tree-select

- **tree-select 属性**　`cache-data`
- **tree-select 方法**　`treeRef`、`selectRef`

### upload

- **upload 属性**　`headers`、`method`、`data`、`with-credentials`、`show-file-list`、`crossorigin`、`on-preview`、`on-remove`、`on-success`、`on-error`、`on-progress`、`on-change`、`on-exceed`、`before-upload`、`before-remove`、`list-type`、`http-request`、`directory`
- **upload 插槽**　`trigger`、`file`
- **upload 方法**　`handleStart`、`handleRemove`

### avatar

- **avatar 属性**　`icon`、`src-set`
- **avatargroup 属性**　`size`、`shape`、`collapse-avatars`、`collapse-avatars-tooltip`、`max-collapse-avatars`、`effect`、`placement`、`popper-class`、`popper-style`、`collapse-class`、`collapse-style`

### badge

- **badge 属性**　`hidden`、`show-zero`、`offset`、`badge-style`、`badge-class`
- **badge 插槽**　`content`

### calendar

- **calendar 属性**　`range`、`controller-type`、`formatter`
- **calendar 插槽**　`date-cell`、`header`
- **calendar 方法**　`selectedDay`、`pickDay`、`calculateValidatedDateRange`

### card

- **card 属性**　`body-style`、`header-class`、`body-class`、`footer-class`

### carousel

- **carousel 属性**　`initial-index`、`trigger`、`indicator-position`、`arrow`、`type`、`card-scale`、`direction`、`pause-on-hover`、`motion-blur`
- **carousel 方法**　`activeIndex`
- **carousel-item 属性**　`label`

### collapse

- **collapse 属性**　`expand-icon-position`、`before-collapse`
- **collapse 方法**　`activeNames`、`setActiveNames`
- **collapse-item 属性**　`icon`
- **collapse-item 插槽**　`title`、`icon`
- **collapse-item 方法**　`isActive`

### descriptions

- **descriptions 属性**　`border`、`extra`、`label-width`
- **descriptions 插槽**　`title`、`extra`
- **descriptionsitem 属性**　`span`、`rowspan`、`width`、`min-width`、`label-width`、`align`、`label-align`、`class-name`、`label-class-name`
- **descriptionsitem 插槽**　`label`

### empty

- **empty 属性**　`image`、`image-size`
- **empty 插槽**　`image`、`description`

### image

- **image 属性**　`hide-on-click-modal`、`loading`、`scroll-container`、`referrerpolicy`、`crossorigin`、`z-index`、`initial-index`、`close-on-press-escape`、`preview-teleported`、`infinite`、`zoom-rate`、`scale`、`min-scale`、`max-scale`、`show-progress`
- **image 事件**　`switch`、`close`、`show`
- **image 插槽**　`placeholder`、`error`、`viewer`
- **image 方法**　`showPreview`
- **image-viewer 属性**　`url-list`、`z-index`、`initial-index`、`infinite`、`hide-on-click-modal`、`teleported`、`zoom-rate`、`scale`、`min-scale`、`max-scale`、`close-on-press-escape`、`show-progress`
- **image-viewer 事件**　`close`、`error`、`switch`、`rotate`
- **image-viewer 插槽**　`default`、`progress`、`toolbar`、`viewer-placeholder`、`viewer-error`
- **image-viewer 方法**　`setActiveItem`

### infinite-scroll

- **infinite-scroll 属性**　`v-infinite-scroll`、`infinite-scroll-disabled`、`infinite-scroll-delay`、`infinite-scroll-distance`、`infinite-scroll-immediate`

### pagination

- **pagination 属性**　`background`、`default-page-size`、`default-current-page`、`append-size-to`、`popper-class`、`popper-style`、`prev-text`、`prev-icon`、`next-text`、`next-icon`、`teleported`
- **pagination 事件**　`prev-click`、`next-click`
- **pagination 插槽**　`default`

### result

- **result 插槽**　`title`、`sub-title`

### skeleton

- **skeleton 属性**　`count`、`throttle`
- **skeletonitem 属性**　`variant`

### table

- **table 属性**　`max-height`、`size`、`fit`、`show-header`、`current-row-key`、`row-class-name`、`row-style`、`cell-class-name`、`cell-style`、`header-row-class-name`、`header-row-style`、`header-cell-class-name`、`header-cell-style`、`row-key`、`default-expand-all`、`expand-row-keys`、`default-sort`、`tooltip-effect`、`tooltip-options`、`append-filter-panel-to`、`show-summary`、`sum-text`、`summary-method`、`span-method`、`select-on-indeterminate`、`indent`、`lazy`、`load`、`tree-props`、`table-layout`、`scrollbar-always-on`、`flexible`、`scrollbar-tabindex`、`allow-drag-last-column`、`tooltip-formatter`、`preserve-expanded-content`、`native-scrollbar`、`row-expandable`
- **table 事件**　`select`、`select-all`、`cell-mouse-enter`、`cell-mouse-leave`、`cell-click`、`cell-dblclick`、`cell-contextmenu`、`row-contextmenu`、`row-dblclick`、`header-click`、`header-contextmenu`、`filter-change`、`current-change`、`header-dragend`、`expand-change`、`scroll`
- **table 插槽**　`default`、`append`、`empty`
- **table 方法**　`getHalfSelectionRows`、`toggleRowSelection`、`toggleAllSelection`、`toggleRowExpansion`、`setCurrentRow`、`clearSort`、`clearFilter`、`doLayout`、`scrollTo`、`setScrollTop`、`setScrollLeft`、`columns`、`updateKeyChildren`
- **table-column 属性**　`index`、`column-key`、`min-width`、`fixed`、`render-header`、`sort-method`、`sort-by`、`sort-orders`、`resizable`、`formatter`、`show-overflow-tooltip`、`align`、`header-align`、`class-name`、`label-class-name`、`selectable`、`reserve-selection`、`filters`、`filter-placement`、`filter-class-name`、`filter-multiple`、`filter-method`、`filtered-value`、`tooltip-formatter`
- **table-column 插槽**　`default`、`header`、`filter-icon`、`expand`

### table-v2

- **tablev2 属性**　`cache`、`estimated-row-height`、`header-class`、`header-props`、`header-cell-props`、`header-height`、`footer-height`、`row-class`、`row-key`、`row-props`、`row-event-handlers`、`cell-props`、`data-getter`、`fixed-data`、`expand-column-key`、`expanded-row-keys`、`default-expanded-row-keys`、`class`、`fixed`、`width`、`max-height`、`indent-size`、`h-scrollbar-size`、`v-scrollbar-size`、`scrollbar-always-on`、`sort-by`、`sort-state`
- **tablev2 插槽**　`cell`、`header`、`header-cell`、`row`、`footer`、`empty`、`overlay`
- **tablev2 事件**　`column-sort`、`expanded-rows-change`、`end-reached`、`scroll`、`rows-rendered`、`row-expand`
- **tablev2 方法**　`scrollTo`、`scrollToLeft`、`scrollToTop`

### tag

- **tag 属性**　`disable-transitions`、`hit`、`color`
- **tag 事件**　`click`
- **checktag 属性**　`checked`、`disabled`、`type`
- **checktag 事件**　`change`
- **checktag 插槽**　`default`

### timeline

- **timeline 属性**　`mode`
- **timeline-item 属性**　`hide-timestamp`、`center`、`placement`、`size`、`icon`、`hollow`
- **timeline-item 插槽**　`dot`

### tour

- **tour 属性**　`append-to`、`show-arrow`、`placement`、`content-style`、`gap`、`type`、`current`、`scroll-into-view-options`、`z-index`、`show-close`、`close-icon`、`close-on-press-escape`、`target-area-clickable`
- **tour 插槽**　`default`、`indicators`
- **tourstep 属性**　`show-arrow`、`description`、`placement`、`content-style`、`mask`、`type`、`next-button-props`、`prev-button-props`、`scroll-into-view-options`、`show-close`、`close-icon`
- **tourstep 插槽**　`header`
- **tourstep 事件**　`close`

### tree

- **tree 属性**　`empty-text`、`props`、`render-after-expand`、`load`、`render-content`、`highlight-current`、`check-on-click-node`、`check-on-click-leaf`、`auto-expand-parent`、`current-node-key`、`filter-node-method`、`accordion`、`indent`、`icon`、`lazy`、`draggable`、`allow-drag`、`allow-drop`
- **tree 方法**　`updateKeyChildren`、`getCheckedNodes`、`setCheckedNodes`、`setChecked`、`getHalfCheckedNodes`、`getCurrentKey`、`getCurrentNode`、`setCurrentKey`、`setCurrentNode`、`getNode`、`remove`、`append`、`insertBefore`、`insertAfter`
- **tree 事件**　`node-contextmenu`、`check`、`current-change`、`node-drag-start`、`node-drag-enter`、`node-drag-leave`、`node-drag-over`、`node-drag-end`、`node-drop`
- **tree 插槽**　`default`、`empty`

### tree-v2

- **treev2 属性**　`empty-text`、`props`、`highlight-current`、`check-on-click-node`、`check-on-click-leaf`、`current-node-key`、`filter-method`、`indent`、`icon`、`item-size`、`scrollbar-always-on`
- **treev2 方法**　`getCheckedNodes`、`setChecked`、`setExpandedKeys`、`getHalfCheckedNodes`、`getCurrentKey`、`getCurrentNode`、`setCurrentKey`、`getNode`、`expandNode`、`collapseNode`、`setData`、`scrollTo`、`scrollToNode`
- **treev2 事件**　`node-drop`、`node-contextmenu`、`check`、`current-change`
- **treev2 插槽**　`default`、`empty`

### statistic

- **statistic 属性**　`decimal-separator`、`formatter`、`group-separator`、`value-style`
- **statistic 插槽**　`title`
- **statistic 方法**　`displayValue`
- **countdown 属性**　`value`、`format`、`prefix`、`suffix`、`title`、`value-style`
- **countdown 事件**　`change`、`finish`
- **countdown 插槽**　`prefix`、`suffix`、`title`
- **countdown 方法**　`displayValue`

### segmented

- **segmented 属性**　`props`、`validate-event`、`name`、`id`、`aria-label`
- **segmented 插槽**　`default`

### affix

- **affix 属性**　`target`、`z-index`、`teleported`、`append-to`
- **affix 事件**　`change`、`scroll`
- **affix 方法**　`update`、`updateRoot`

### anchor

- **anchor 属性**　`container`、`offset`、`bound`、`duration`、`marker`、`type`、`select-scroll-top`
- **anchor 事件**　`click`
- **anchor 方法**　`scrollTo`
- **anchor 插槽**　`default`
- **anchorlink 插槽**　`sub-link`

### breadcrumb

- **breadcrumb 插槽**　`default`
- **breadcrumbitem 属性**　`to`、`replace`

### dropdown

- **dropdown 属性**　`type`、`button-props`、`max-height`、`split-button`、`placement`、`effect`、`trigger-keys`、`virtual-triggering`、`virtual-ref`、`show-arrow`、`show-timeout`、`hide-timeout`、`role`、`tabindex`、`popper-class`、`popper-style`、`popper-options`、`teleported`、`append-to`、`persistent`
- **dropdown 插槽**　`default`、`dropdown`
- **dropdown 事件**　`click`
- **dropdown 方法**　`handleOpen`、`handleClose`
- **dropdown-menu 插槽**　`default`
- **dropdown-item 属性**　`divided`、`icon`
- **dropdown-item 插槽**　`icon`

### menu

- **menu 属性**　`collapse`、`ellipsis`、`ellipsis-icon`、`popper-offset`、`default-active`、`default-openeds`、`unique-opened`、`menu-trigger`、`router`、`collapse-transition`、`popper-effect`、`close-on-click-outside`、`popper-class`、`popper-style`、`show-timeout`、`hide-timeout`、`persistent`
- **menu 事件**　`open`、`close`
- **menu 插槽**　`default`
- **menu 方法**　`open`、`close`、`handleResize`、`updateActiveIndex`
- **submenu 属性**　`index`、`popper-class`、`popper-style`、`show-timeout`、`hide-timeout`、`disabled`、`teleported`、`popper-offset`、`expand-close-icon`、`expand-open-icon`、`collapse-close-icon`、`collapse-open-icon`
- **submenu 插槽**　`default`、`title`
- **menu-item 属性**　`route`
- **menu-item 事件**　`click`
- **menu-item 插槽**　`title`
- **menu-item-group 属性**　`title`
- **menu-item-group 插槽**　`default`、`title`

### page-header

- **page-header 插槽**　`icon`、`title`、`content`、`breadcrumb`

### steps

- **steps 属性**　`space`、`process-status`、`finish-status`、`align-center`、`simple`
- **steps 事件**　`change`
- **steps 插槽**　`default`
- **step 属性**　`status`
- **step 插槽**　`icon`、`title`、`description`

### tabs

- **tabs 属性**　`default-value`、`addable`、`editable`、`tab-position`、`stretch`、`before-leave`、`tabindex`
- **tabs 事件**　`tab-change`、`tab-add`、`edit`
- **tabs 插槽**　`add-icon`、`addIcon`
- **tabs 方法**　`currentName`、`tabNavRef`
- **tab-nav 方法**　`scrollToActiveTab`、`removeFocus`、`tabListRef`、`tabBarRef`
- **tab-bar 方法**　`ref`、`update`
- **tab-pane 属性**　`closable`、`lazy`
- **tab-pane 插槽**　`label`

### dialog

- **dialog 属性**　`append-to-body`、`append-to`、`transition`

### drawer

- **drawer 属性**　`append-to-body`、`append-to`

### popconfirm

- **popconfirm 属性**　`tooltip`

### popover

- **popover 属性**　`transition`、`popper-options`、`append-to`、`tooltip`

### tooltip

- **tooltip 属性**　`append-to`、`transition`、`popper-options`
