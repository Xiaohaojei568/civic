# CSDN UI 组件 API

> 由 `pnpm run docs` 从 `docs/data/api` 和组件目录生成。请修改源数据后重新生成。

[返回开发手册](../developer.md) · [快速上手](http://localhost:5173/examples/start.html)

共 7 组，82 个主题。点击主题查阅参数、默认值、事件、方法、插槽和子组件。最后三列链接到独立示例源码。

HTML 和 Vue 用 `v-model` 双向绑定。React 默认模型使用 `value` 和 `onValueChange`。普通自定义事件的值在 `event.detail` 中。

## 基础组件（12）

| 主题 | 主标签 | 框架导出 | HTML | Vue | React |
| --- | --- | --- | --- | --- | --- |
| [按钮 Button](basic.md#button) | `csdn-button` | `CsdnButton` | [HTML](../examples/html/button.html) | [Vue](../examples/vue/button.vue) | [React](../examples/react/button.jsx) |
| [边框 Border](basic.md#border) | `csdn-border` | `CsdnBorder` | [HTML](../examples/html/border.html) | [Vue](../examples/vue/border.vue) | [React](../examples/react/border.jsx) |
| [色彩 Color](basic.md#color) | `csdn-color` | `CsdnColor` | [HTML](../examples/html/color.html) | [Vue](../examples/vue/color.vue) | [React](../examples/react/color.jsx) |
| [布局容器 Container](basic.md#container) | `csdn-container` | `CsdnContainer` | [HTML](../examples/html/container.html) | [Vue](../examples/vue/container.vue) | [React](../examples/react/container.jsx) |
| [图标 Icon](basic.md#icon) | `csdn-icon` | `CsdnIcon` | [HTML](../examples/html/icon.html) | [Vue](../examples/vue/icon.vue) | [React](../examples/react/icon.jsx) |
| [布局 Layout](basic.md#layout) | `csdn-row` | `CsdnRow` | [HTML](../examples/html/layout.html) | [Vue](../examples/vue/layout.vue) | [React](../examples/react/layout.jsx) |
| [链接 Link](basic.md#link) | `csdn-link` | `CsdnLink` | [HTML](../examples/html/link.html) | [Vue](../examples/vue/link.vue) | [React](../examples/react/link.jsx) |
| [文本 Text](basic.md#text) | `csdn-text` | `CsdnText` | [HTML](../examples/html/text.html) | [Vue](../examples/vue/text.vue) | [React](../examples/react/text.jsx) |
| [滚动条 Scrollbar](basic.md#scrollbar) | `csdn-scrollbar` | `CsdnScrollbar` | [HTML](../examples/html/scrollbar.html) | [Vue](../examples/vue/scrollbar.vue) | [React](../examples/react/scrollbar.jsx) |
| [间距 Space](basic.md#space) | `csdn-space` | `CsdnSpace` | [HTML](../examples/html/space.html) | [Vue](../examples/vue/space.vue) | [React](../examples/react/space.jsx) |
| [分隔面板 Splitter](basic.md#splitter) | `csdn-splitter` | `CsdnSplitter` | [HTML](../examples/html/splitter.html) | [Vue](../examples/vue/splitter.vue) | [React](../examples/react/splitter.jsx) |
| [排版 Typography](basic.md#typography) | `csdn-typography` | `CsdnTypography` | [HTML](../examples/html/typography.html) | [Vue](../examples/vue/typography.vue) | [React](../examples/react/typography.jsx) |

## 全局配置（1）

| 主题 | 主标签 | 框架导出 | HTML | Vue | React |
| --- | --- | --- | --- | --- | --- |
| [全局配置 Config Provider](config.md#config-provider) | `csdn-config-provider` | `CsdnConfigProvider` | [HTML](../examples/html/config-provider.html) | [Vue](../examples/vue/config-provider.vue) | [React](../examples/react/config-provider.jsx) |

## 表单组件（25）

| 主题 | 主标签 | 框架导出 | HTML | Vue | React |
| --- | --- | --- | --- | --- | --- |
| [自动补全 Autocomplete](form.md#autocomplete) | `csdn-autocomplete` | `CsdnAutocomplete` | [HTML](../examples/html/autocomplete.html) | [Vue](../examples/vue/autocomplete.vue) | [React](../examples/react/autocomplete.jsx) |
| [级联选择器 Cascader](form.md#cascader) | `csdn-cascader` | `CsdnCascader` | [HTML](../examples/html/cascader.html) | [Vue](../examples/vue/cascader.vue) | [React](../examples/react/cascader.jsx) |
| [多选框 Checkbox](form.md#checkbox) | `csdn-checkbox-group` | `CsdnCheckboxGroup` | [HTML](../examples/html/checkbox.html) | [Vue](../examples/vue/checkbox.vue) | [React](../examples/react/checkbox.jsx) |
| [颜色选择器面板 Color Picker Panel](form.md#color-picker-panel) | `csdn-color-picker-panel` | `CsdnColorPickerPanel` | [HTML](../examples/html/color-picker-panel.html) | [Vue](../examples/vue/color-picker-panel.vue) | [React](../examples/react/color-picker-panel.jsx) |
| [颜色选择器 Color Picker](form.md#color-picker) | `csdn-color-picker` | `CsdnColorPicker` | [HTML](../examples/html/color-picker.html) | [Vue](../examples/vue/color-picker.vue) | [React](../examples/react/color-picker.jsx) |
| [日期选择器面板 Date Picker Panel](form.md#date-picker-panel) | `csdn-date-picker-panel` | `CsdnDatePickerPanel` | [HTML](../examples/html/date-picker-panel.html) | [Vue](../examples/vue/date-picker-panel.vue) | [React](../examples/react/date-picker-panel.jsx) |
| [日期选择器 Date Picker](form.md#date-picker) | `csdn-date-picker` | `CsdnDatePicker` | [HTML](../examples/html/date-picker.html) | [Vue](../examples/vue/date-picker.vue) | [React](../examples/react/date-picker.jsx) |
| [日期时间选择器 DateTime Picker](form.md#datetime-picker) | `csdn-datetime-picker` | `CsdnDatetimePicker` | [HTML](../examples/html/datetime-picker.html) | [Vue](../examples/vue/datetime-picker.vue) | [React](../examples/react/datetime-picker.jsx) |
| [表单 Form](form.md#form) | `csdn-form` | `CsdnForm` | [HTML](../examples/html/form.html) | [Vue](../examples/vue/form.vue) | [React](../examples/react/form.jsx) |
| [输入框 Input](form.md#input) | `csdn-input` | `CsdnInput` | [HTML](../examples/html/input.html) | [Vue](../examples/vue/input.vue) | [React](../examples/react/input.jsx) |
| [数字输入框 Input Number](form.md#input-number) | `csdn-input-number` | `CsdnInputNumber` | [HTML](../examples/html/input-number.html) | [Vue](../examples/vue/input-number.vue) | [React](../examples/react/input-number.jsx) |
| [标签输入框 Input Tag](form.md#input-tag) | `csdn-input-tag` | `CsdnInputTag` | [HTML](../examples/html/input-tag.html) | [Vue](../examples/vue/input-tag.vue) | [React](../examples/react/input-tag.jsx) |
| [验证码输入框 Input OTP](form.md#input-otp) | `csdn-input-otp` | `CsdnInputOtp` | [HTML](../examples/html/input-otp.html) | [Vue](../examples/vue/input-otp.vue) | [React](../examples/react/input-otp.jsx) |
| [提及 Mention](form.md#mention) | `csdn-mention` | `CsdnMention` | [HTML](../examples/html/mention.html) | [Vue](../examples/vue/mention.vue) | [React](../examples/react/mention.jsx) |
| [单选框 Radio](form.md#radio) | `csdn-radio-group` | `CsdnRadioGroup` | [HTML](../examples/html/radio.html) | [Vue](../examples/vue/radio.vue) | [React](../examples/react/radio.jsx) |
| [评分 Rate](form.md#rate) | `csdn-rate` | `CsdnRate` | [HTML](../examples/html/rate.html) | [Vue](../examples/vue/rate.vue) | [React](../examples/react/rate.jsx) |
| [选择器 Select](form.md#select) | `csdn-select` | `CsdnSelect` | [HTML](../examples/html/select.html) | [Vue](../examples/vue/select.vue) | [React](../examples/react/select.jsx) |
| [虚拟化选择器 Virtualized Select](form.md#select-v2) | `csdn-select-v2` | `CsdnSelectV2` | [HTML](../examples/html/select-v2.html) | [Vue](../examples/vue/select-v2.vue) | [React](../examples/react/select-v2.jsx) |
| [滑块 Slider](form.md#slider) | `csdn-slider` | `CsdnSlider` | [HTML](../examples/html/slider.html) | [Vue](../examples/vue/slider.vue) | [React](../examples/react/slider.jsx) |
| [开关 Switch](form.md#switch) | `csdn-switch` | `CsdnSwitch` | [HTML](../examples/html/switch.html) | [Vue](../examples/vue/switch.vue) | [React](../examples/react/switch.jsx) |
| [时间选择器 Time Picker](form.md#time-picker) | `csdn-time-picker` | `CsdnTimePicker` | [HTML](../examples/html/time-picker.html) | [Vue](../examples/vue/time-picker.vue) | [React](../examples/react/time-picker.jsx) |
| [时间选择 Time Select](form.md#time-select) | `csdn-time-select` | `CsdnTimeSelect` | [HTML](../examples/html/time-select.html) | [Vue](../examples/vue/time-select.vue) | [React](../examples/react/time-select.jsx) |
| [穿梭框 Transfer](form.md#transfer) | `csdn-transfer` | `CsdnTransfer` | [HTML](../examples/html/transfer.html) | [Vue](../examples/vue/transfer.vue) | [React](../examples/react/transfer.jsx) |
| [树形选择 Tree Select](form.md#tree-select) | `csdn-tree-select` | `CsdnTreeSelect` | [HTML](../examples/html/tree-select.html) | [Vue](../examples/vue/tree-select.vue) | [React](../examples/react/tree-select.jsx) |
| [上传器 Upload](form.md#upload) | `csdn-upload` | `CsdnUpload` | [HTML](../examples/html/upload.html) | [Vue](../examples/vue/upload.vue) | [React](../examples/react/upload.jsx) |

## 数据展示（23）

| 主题 | 主标签 | 框架导出 | HTML | Vue | React |
| --- | --- | --- | --- | --- | --- |
| [头像 Avatar](data.md#avatar) | `csdn-avatar` | `CsdnAvatar` | [HTML](../examples/html/avatar.html) | [Vue](../examples/vue/avatar.vue) | [React](../examples/react/avatar.jsx) |
| [徽章 Badge](data.md#badge) | `csdn-badge` | `CsdnBadge` | [HTML](../examples/html/badge.html) | [Vue](../examples/vue/badge.vue) | [React](../examples/react/badge.jsx) |
| [日历 Calendar](data.md#calendar) | `csdn-calendar` | `CsdnCalendar` | [HTML](../examples/html/calendar.html) | [Vue](../examples/vue/calendar.vue) | [React](../examples/react/calendar.jsx) |
| [卡片 Card](data.md#card) | `csdn-card` | `CsdnCard` | [HTML](../examples/html/card.html) | [Vue](../examples/vue/card.vue) | [React](../examples/react/card.jsx) |
| [走马灯 Carousel](data.md#carousel) | `csdn-carousel` | `CsdnCarousel` | [HTML](../examples/html/carousel.html) | [Vue](../examples/vue/carousel.vue) | [React](../examples/react/carousel.jsx) |
| [折叠面板 Collapse](data.md#collapse) | `csdn-collapse` | `CsdnCollapse` | [HTML](../examples/html/collapse.html) | [Vue](../examples/vue/collapse.vue) | [React](../examples/react/collapse.jsx) |
| [描述列表 Descriptions](data.md#descriptions) | `csdn-descriptions` | `CsdnDescriptions` | [HTML](../examples/html/descriptions.html) | [Vue](../examples/vue/descriptions.vue) | [React](../examples/react/descriptions.jsx) |
| [空状态 Empty](data.md#empty) | `csdn-empty` | `CsdnEmpty` | [HTML](../examples/html/empty.html) | [Vue](../examples/vue/empty.vue) | [React](../examples/react/empty.jsx) |
| [图片 Image](data.md#image) | `csdn-image` | `CsdnImage` | [HTML](../examples/html/image.html) | [Vue](../examples/vue/image.vue) | [React](../examples/react/image.jsx) |
| [无限滚动 Infinite Scroll](data.md#infinite-scroll) | `csdn-infinite-scroll` | `CsdnInfiniteScroll` | [HTML](../examples/html/infinite-scroll.html) | [Vue](../examples/vue/infinite-scroll.vue) | [React](../examples/react/infinite-scroll.jsx) |
| [分页 Pagination](data.md#pagination) | `csdn-pagination` | `CsdnPagination` | [HTML](../examples/html/pagination.html) | [Vue](../examples/vue/pagination.vue) | [React](../examples/react/pagination.jsx) |
| [进度条 Progress](data.md#progress) | `csdn-progress` | `CsdnProgress` | [HTML](../examples/html/progress.html) | [Vue](../examples/vue/progress.vue) | [React](../examples/react/progress.jsx) |
| [结果 Result](data.md#result) | `csdn-result` | `CsdnResult` | [HTML](../examples/html/result.html) | [Vue](../examples/vue/result.vue) | [React](../examples/react/result.jsx) |
| [骨架屏 Skeleton](data.md#skeleton) | `csdn-skeleton` | `CsdnSkeleton` | [HTML](../examples/html/skeleton.html) | [Vue](../examples/vue/skeleton.vue) | [React](../examples/react/skeleton.jsx) |
| [表格 Table](data.md#table) | `csdn-table` | `CsdnTable` | [HTML](../examples/html/table.html) | [Vue](../examples/vue/table.vue) | [React](../examples/react/table.jsx) |
| [虚拟化表格 Virtualized Table](data.md#table-v2) | `csdn-table-v2` | `CsdnTableV2` | [HTML](../examples/html/table-v2.html) | [Vue](../examples/vue/table-v2.vue) | [React](../examples/react/table-v2.jsx) |
| [标签 Tag](data.md#tag) | `csdn-tag` | `CsdnTag` | [HTML](../examples/html/tag.html) | [Vue](../examples/vue/tag.vue) | [React](../examples/react/tag.jsx) |
| [时间线 Timeline](data.md#timeline) | `csdn-timeline` | `CsdnTimeline` | [HTML](../examples/html/timeline.html) | [Vue](../examples/vue/timeline.vue) | [React](../examples/react/timeline.jsx) |
| [漫游式引导 Tour](data.md#tour) | `csdn-tour` | `CsdnTour` | [HTML](../examples/html/tour.html) | [Vue](../examples/vue/tour.vue) | [React](../examples/react/tour.jsx) |
| [树形控件 Tree](data.md#tree) | `csdn-tree` | `CsdnTree` | [HTML](../examples/html/tree.html) | [Vue](../examples/vue/tree.vue) | [React](../examples/react/tree.jsx) |
| [虚拟化树形控件 Virtualized Tree](data.md#tree-v2) | `csdn-tree-v2` | `CsdnTreeV2` | [HTML](../examples/html/tree-v2.html) | [Vue](../examples/vue/tree-v2.vue) | [React](../examples/react/tree-v2.jsx) |
| [统计 Statistic](data.md#statistic) | `csdn-statistic` | `CsdnStatistic` | [HTML](../examples/html/statistic.html) | [Vue](../examples/vue/statistic.vue) | [React](../examples/react/statistic.jsx) |
| [分段控制器 Segmented](data.md#segmented) | `csdn-segmented` | `CsdnSegmented` | [HTML](../examples/html/segmented.html) | [Vue](../examples/vue/segmented.vue) | [React](../examples/react/segmented.jsx) |

## 导航组件（9）

| 主题 | 主标签 | 框架导出 | HTML | Vue | React |
| --- | --- | --- | --- | --- | --- |
| [固钉 Affix](navigation.md#affix) | `csdn-affix` | `CsdnAffix` | [HTML](../examples/html/affix.html) | [Vue](../examples/vue/affix.vue) | [React](../examples/react/affix.jsx) |
| [锚点 Anchor](navigation.md#anchor) | `csdn-anchor` | `CsdnAnchor` | [HTML](../examples/html/anchor.html) | [Vue](../examples/vue/anchor.vue) | [React](../examples/react/anchor.jsx) |
| [回到顶部 Backtop](navigation.md#backtop) | `csdn-backtop` | `CsdnBacktop` | [HTML](../examples/html/backtop.html) | [Vue](../examples/vue/backtop.vue) | [React](../examples/react/backtop.jsx) |
| [面包屑 Breadcrumb](navigation.md#breadcrumb) | `csdn-breadcrumb` | `CsdnBreadcrumb` | [HTML](../examples/html/breadcrumb.html) | [Vue](../examples/vue/breadcrumb.vue) | [React](../examples/react/breadcrumb.jsx) |
| [下拉菜单 Dropdown](navigation.md#dropdown) | `csdn-dropdown` | `CsdnDropdown` | [HTML](../examples/html/dropdown.html) | [Vue](../examples/vue/dropdown.vue) | [React](../examples/react/dropdown.jsx) |
| [菜单 Menu](navigation.md#menu) | `csdn-menu` | `CsdnMenu` | [HTML](../examples/html/menu.html) | [Vue](../examples/vue/menu.vue) | [React](../examples/react/menu.jsx) |
| [页头 Page Header](navigation.md#page-header) | `csdn-page-header` | `CsdnPageHeader` | [HTML](../examples/html/page-header.html) | [Vue](../examples/vue/page-header.vue) | [React](../examples/react/page-header.jsx) |
| [步骤条 Steps](navigation.md#steps) | `csdn-steps` | `CsdnSteps` | [HTML](../examples/html/steps.html) | [Vue](../examples/vue/steps.vue) | [React](../examples/react/steps.jsx) |
| [标签页 Tabs](navigation.md#tabs) | `csdn-tabs` | `CsdnTabs` | [HTML](../examples/html/tabs.html) | [Vue](../examples/vue/tabs.vue) | [React](../examples/react/tabs.jsx) |

## 反馈组件（10）

| 主题 | 主标签 | 框架导出 | HTML | Vue | React |
| --- | --- | --- | --- | --- | --- |
| [提示 Alert](feedback.md#alert) | `csdn-alert` | `CsdnAlert` | [HTML](../examples/html/alert.html) | [Vue](../examples/vue/alert.vue) | [React](../examples/react/alert.jsx) |
| [对话框 Dialog](feedback.md#dialog) | `csdn-dialog` | `CsdnDialog` | [HTML](../examples/html/dialog.html) | [Vue](../examples/vue/dialog.vue) | [React](../examples/react/dialog.jsx) |
| [抽屉 Drawer](feedback.md#drawer) | `csdn-drawer` | `CsdnDrawer` | [HTML](../examples/html/drawer.html) | [Vue](../examples/vue/drawer.vue) | [React](../examples/react/drawer.jsx) |
| [加载 Loading](feedback.md#loading) | `csdn-loading` | `CsdnLoading` | [HTML](../examples/html/loading.html) | [Vue](../examples/vue/loading.vue) | [React](../examples/react/loading.jsx) |
| [消息提示 Message](feedback.md#message) | `csdn-message` | `CsdnMessage` | [HTML](../examples/html/message.html) | [Vue](../examples/vue/message.vue) | [React](../examples/react/message.jsx) |
| [消息弹出框 Message Box](feedback.md#message-box) | `csdn-message-box` | `CsdnMessageBox` | [HTML](../examples/html/message-box.html) | [Vue](../examples/vue/message-box.vue) | [React](../examples/react/message-box.jsx) |
| [通知 Notification](feedback.md#notification) | `csdn-notification` | `CsdnNotification` | [HTML](../examples/html/notification.html) | [Vue](../examples/vue/notification.vue) | [React](../examples/react/notification.jsx) |
| [气泡确认框 Popconfirm](feedback.md#popconfirm) | `csdn-popconfirm` | `CsdnPopconfirm` | [HTML](../examples/html/popconfirm.html) | [Vue](../examples/vue/popconfirm.vue) | [React](../examples/react/popconfirm.jsx) |
| [弹出框 Popover](feedback.md#popover) | `csdn-popover` | `CsdnPopover` | [HTML](../examples/html/popover.html) | [Vue](../examples/vue/popover.vue) | [React](../examples/react/popover.jsx) |
| [文字提示 Tooltip](feedback.md#tooltip) | `csdn-tooltip` | `CsdnTooltip` | [HTML](../examples/html/tooltip.html) | [Vue](../examples/vue/tooltip.vue) | [React](../examples/react/tooltip.jsx) |

## 其他组件（2）

| 主题 | 主标签 | 框架导出 | HTML | Vue | React |
| --- | --- | --- | --- | --- | --- |
| [分割线 Divider](others.md#divider) | `csdn-divider` | `CsdnDivider` | [HTML](../examples/html/divider.html) | [Vue](../examples/vue/divider.vue) | [React](../examples/react/divider.jsx) |
| [水印 Watermark](others.md#watermark) | `csdn-watermark` | `CsdnWatermark` | [HTML](../examples/html/watermark.html) | [Vue](../examples/vue/watermark.vue) | [React](../examples/react/watermark.jsx) |

## 组件示例

[按使用场景浏览 CSDN UI 示例](../EXAMPLES.md)
