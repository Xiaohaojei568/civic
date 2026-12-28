# CSDN UI 组件示例

[快速上手](http://localhost:5173/examples/start.html) · [组件 API](api/README.md) · [开发手册](developer.md)

共 7 个分类、82 个组件、533 个交互示例。每个组件提供 HTML、Vue 和 React 源码。

运行 `pnpm dev` 后点击示例名称，可在本地预览并切换框架。链接使用默认端口 5173，实际端口以终端输出为准。

[基础组件](#basic) · [全局配置](#config) · [表单组件](#form) · [数据展示](#data) · [导航组件](#navigation) · [反馈组件](#feedback) · [其他组件](#others)

<a id="basic"></a>

## 基础组件

### 按钮 Button

[API](api/basic.md#button) · [HTML](./examples/html/button.html) · [Vue](./examples/vue/button.vue) · [React](./examples/react/button.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [基础用法](http://localhost:5173/examples/button.html#example-1) | 按钮的文字写在标签中。省略 `type` 显示默认外观。页面里的主要操作可用 `primary`，需要用户谨慎操作的按钮可用 `danger`。 |
| [朴素与虚线](http://localhost:5173/examples/button.html#example-2) | 设置 `plain` 后保留主题色的边框和浅色背景。设置 `dashed` 则把边框改成虚线，适合新增条目一类的次要操作。 |
| [圆角与圆形](http://localhost:5173/examples/button.html#example-3) | `round` 会让两端变圆，仍能容纳文字。仅显示一个图标时可用 `circle`，并用 `aria-label` 说明点击后的操作。 |
| [文字与链接](http://localhost:5173/examples/button.html#example-4) | `text` 移除常规边框，可加 `bg` 保留浅色底。`link` 适合放在行内的操作。需要跳到另一个网址时请使用链接组件。 |
| [尺寸](http://localhost:5173/examples/button.html#example-5) | 通过 `size` 设置高度和内边距。小号 `small` 常用于表格操作，常规按钮可省略 `default`，大号 `large` 适合主要操作。 |
| [图标按钮](http://localhost:5173/examples/button.html#example-6) | 给 `icon` 传入图标库中的名字即可在文字前显示图标。下方分别使用 `search` 和 `download`，不需要单独添加图片标签。 |
| [加载中](http://localhost:5173/examples/button.html#example-7) | 请求发出后把 `loading` 设为真，按钮显示旋转图标并阻止重复点击。请求完成或失败后记得恢复，文末的动态示例可以试着切换。 |
| [禁用状态](http://localhost:5173/examples/button.html#example-8) | 当表单未填完整或当前用户没有操作权限时，设置 `disabled`。禁用按钮仍保留原先的文字和类型，点击不会执行操作。 |
| [自定义颜色](http://localhost:5173/examples/button.html#example-9) | 使用 `color` 传入十六进制颜色。下面两个按钮共用同一个颜色值，右侧额外设置了 `plain`，可直接比较背景和边框。 |
| [原生按钮类型](http://localhost:5173/examples/button.html#example-10) | `type` 只控制外观。内部按钮默认是 `button`，放到表单中需要提交或重置时，将 `native-type` 设为 `submit` 或 `reset`。 |
| [按钮组](http://localhost:5173/examples/button.html#example-11) | 把关联操作放到同一个按钮组里，并在组上统一设置 `type`。相邻按钮会合并边缘，适合上一页和下一页这样的成对操作。 |
| [自定义标签](http://localhost:5173/examples/button.html#example-12) | 将 `tag` 改为 a 并设置 `href`，用链接的原生键盘行为跳到参数表。 |

### 边框 Border

[API](api/basic.md#border) · [HTML](./examples/html/border.html) · [Vue](./examples/vue/border.vue) · [React](./examples/react/border.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [实线](http://localhost:5173/examples/border.html#example-1) | 把需要分隔的内容放在边框组件里。省略 `type` 时显示实线，适合划分表单或说明区域。 |
| [虚线](http://localhost:5173/examples/border.html#example-2) | 将 `type` 设为 `dashed`，用 `color` 指定边框颜色。虚线适合提示用户还有内容可以添加。 |
| [点线与圆角](http://localhost:5173/examples/border.html#example-3) | 使用 `dotted` 绘制点线。`width` 控制线宽，`radius` 控制圆角，两者都可以带 CSS 单位。 |
| [阴影层级](http://localhost:5173/examples/border.html#example-4) | 给边框宿主设置不同的 `box-shadow`。浅阴影用于卡片，较深的阴影适合浮层。 |

### 色彩 Color

[API](api/basic.md#color) · [HTML](./examples/html/color.html) · [Vue](./examples/vue/color.vue) · [React](./examples/react/color.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [主色](http://localhost:5173/examples/color.html#example-1) | `type="primary"` 使用主题主色。可以把主要操作和当前选中项统一到这个颜色。 |
| [成功](http://localhost:5173/examples/color.html#example-2) | `success` 常用于保存成功、审核通过等已完成的状态。色块中的文字可以换成具体的操作结果。 |
| [警告](http://localhost:5173/examples/color.html#example-3) | `warning` 提醒用户在继续前核对信息，例如库存不足或尚有内容未保存。 |
| [危险](http://localhost:5173/examples/color.html#example-4) | 使用 `danger` 突出删除、移除等风险操作。搭配明确的动词，让用户也能从文字判断含义。 |
| [信息](http://localhost:5173/examples/color.html#example-5) | 用 `info` 标明中性的补充信息，例如待处理或未开始。可与主色并排比较，选择合适的层次。 |
| [中性色阶](http://localhost:5173/examples/color.html#example-6) | 标题、正文、次要信息依次减弱对比度。点击色块可触发 `select` 事件。 |

### 布局容器 Container

[API](api/basic.md#container) · [HTML](./examples/html/container.html) · [Vue](./examples/vue/container.vue) · [React](./examples/react/container.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [上下布局](http://localhost:5173/examples/container.html#example-1) | 将 `direction` 设为 `vertical`，按页头、主体、页脚的顺序排列。上下区域各自的 `height` 可以独立设置。 |
| [左右布局](http://localhost:5173/examples/container.html#example-2) | 把 `direction` 改为 `horizontal`，用侧栏的 `width` 留出导航空间。主体区域占据剩余宽度。 |
| [后台工作台](http://localhost:5173/examples/container.html#example-3) | 将横向容器放在页头下方。固定侧栏宽度，主区域由剩余空间撑开。 |
| [侧栏贯穿整个页面](http://localhost:5173/examples/container.html#example-4) | 先放置侧栏，再将页头、正文和页脚包进右侧的纵向容器。对比侧栏与页头谁占据左上角。 |

### 图标 Icon

[API](api/basic.md#icon) · [HTML](./examples/html/icon.html) · [Vue](./examples/vue/icon.vue) · [React](./examples/react/icon.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [描边](http://localhost:5173/examples/icon.html#example-1) | `name` 对应图标库中的名称。这里选用 `search`，将 `size` 设为 `26` 就能得到 26 像素的搜索图标。 |
| [双色](http://localhost:5173/examples/icon.html#example-2) | 设置 `variant="duotone"`，再用 `color` 和 `accent` 分别调整主色和辅助色。可用于突出图标中的局部细节。 |
| [旋转](http://localhost:5173/examples/icon.html#example-3) | 给加载图标增加 `spin` 开启旋转。单独用图标表示状态时，用 `label` 补充可读的含义。 |
| [常用操作图标](http://localhost:5173/examples/icon.html#example-4) | 按钮里的 `icon` 和独立图标共用名称。搜索、新建、下载分别使用下方三种图形。 |
| [图标搭配文字](http://localhost:5173/examples/icon.html#example-5) | 在状态说明前使用独立图标，通过 `size` 调整图标与文字的视觉比例。 |

### 布局 Layout

[API](api/basic.md#layout) · [HTML](./examples/html/layout.html) · [Vue](./examples/vue/layout.vue) · [React](./examples/react/layout.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [等分两列](http://localhost:5173/examples/layout.html#example-1) | 一行共 24 格。给两个列组件分别设置 `span=12`，每列各占一半。行的 `gutter` 控制列间距。 |
| [非等分](http://localhost:5173/examples/layout.html#example-2) | 把两列的 `span` 分别改为 8 和 16，就可以得到约 1 比 2 的侧栏和正文布局。 |
| [居中](http://localhost:5173/examples/layout.html#example-3) | 当一行没有占满 24 格时，可以通过 `justify="center"` 让列居中。这里的 14 格内容两边各留 5 格。 |
| [列偏移](http://localhost:5173/examples/layout.html#example-4) | 左侧留出 4 格空白，再放入两列各占 8 格的内容。`offset` 也以 24 格为基准。 |
| [响应式布局](http://localhost:5173/examples/layout.html#example-5) | 改变窗口宽度。窄屏每行只有一列，达到 768 像素后排两列，达到 992 像素后排三列。 |

### 链接 Link

[API](api/basic.md#link) · [HTML](./examples/html/link.html) · [Vue](./examples/vue/link.vue) · [React](./examples/react/link.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [始终显示下划线](http://localhost:5173/examples/link.html#example-1) | 将 `href` 指向本页的 `#api`，点击可跳到接口表。`underline="always"` 让链接在鼠标移开时仍有下划线。 |
| [图标链接](http://localhost:5173/examples/link.html#example-2) | 通过 `icon` 为文字添加图标。本例使用 `edit`，实际跳转位置由 `href` 决定。 |
| [禁用](http://localhost:5173/examples/link.html#example-3) | 当目标暂时不可访问时设置 `disabled`，保留链接文案并阻止用户通过点击跳转。 |
| [链接颜色](http://localhost:5173/examples/link.html#example-4) | 给同一目标设置不同的语义色，链接继承容器的字号，并在悬停时显示下划线。 |

### 文本 Text

[API](api/basic.md#text) · [HTML](./examples/html/text.html) · [Vue](./examples/vue/text.vue) · [React](./examples/react/text.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [小号](http://localhost:5173/examples/text.html#example-1) | 用 `size="small"` 降低补充信息的视觉权重。例如在表单控件下方说明输入格式。 |
| [大号主色](http://localhost:5173/examples/text.html#example-2) | 用 `size="large"` 放大文字，再用 `type="primary"` 强调关键词。两个属性可独立设置。 |
| [自定义颜色](http://localhost:5173/examples/text.html#example-3) | 如果状态需要指定的品牌色，可直接用 `color` 传入色值。这里的通过状态使用绿色。 |
| [单行和多行省略](http://localhost:5173/examples/text.html#example-4) | 限制可用宽度。`truncated` 省略单行末尾的文字，`line-clamp` 控制可见行数。 |
| [混合排版](http://localhost:5173/examples/text.html#example-5) | 把说明、状态和链接放进同一个行内布局，保留每段文字各自的强调方式。 |

### 滚动条 Scrollbar

[API](api/basic.md#scrollbar) · [HTML](./examples/html/scrollbar.html) · [Vue](./examples/vue/scrollbar.vue) · [React](./examples/react/scrollbar.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [固定高度](http://localhost:5173/examples/scrollbar.html#example-1) | 设置 `height` 后，滚动区域保持指定高度。把鼠标放在记录列表中滚动，查看后面的内容。 |
| [最大高度](http://localhost:5173/examples/scrollbar.html#example-2) | `max-height` 限制滚动区域的上限。内容较少时按实际高度显示，超过 160 像素时再滚动。 |
| [横向滚动](http://localhost:5173/examples/scrollbar.html#example-3) | 让内容宽于滚动容器，使用触控板或拖动底部滚动条查看右侧的月份。 |
| [手动控制滚动](http://localhost:5173/examples/scrollbar.html#example-4) | 通过组件引用调用 `setScrollTop`。滚动位置只影响下面的列表，外层文档保持不动。 |
| [监听滚动末尾](http://localhost:5173/examples/scrollbar.html#example-5) | 将无限滚动组件作为列表的滚动区域，设置 `distance` 在到达底部前发出加载事件。 |

### 间距 Space

[API](api/basic.md#space) · [HTML](./examples/html/space.html) · [Vue](./examples/vue/space.vue) · [React](./examples/react/space.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [紧凑](http://localhost:5173/examples/space.html#example-1) | 把多个标签放到同一个间距组件里。`size` 传入数字时按像素计算，这里每个标签间隔 4 像素。 |
| [宽松](http://localhost:5173/examples/space.html#example-2) | 将 `size` 提高到 20，可以在不修改各标签外边距的情况下给它们留出更多空间。 |
| [垂直](http://localhost:5173/examples/space.html#example-3) | 把 `direction` 改为 `vertical`，相同的标签会按从上到下的顺序排列。 |
| [自动换行](http://localhost:5173/examples/space.html#example-4) | 把可用宽度限制在 220 像素。`wrap` 会将放不下的按钮移到下一行并保留间隔。 |
| [分隔线](http://localhost:5173/examples/space.html#example-5) | 用竖向分隔线区分相邻的操作，让分隔线和文字垂直居中。 |
| [字符分隔符](http://localhost:5173/examples/space.html#example-6) | 将斜线作为独立子项，左右两侧的距离统一交给 `size` 控制。 |
| [图标分隔符](http://localhost:5173/examples/space.html#example-7) | 在两个步骤之间插入图标，仍能用同一份间距设置控制两边留白。 |
| [对齐方式](http://localhost:5173/examples/space.html#example-8) | 当子项高度不一致时，将 `alignment` 设为 flex-start 使顶部对齐。 |
| [填满容器](http://localhost:5173/examples/space.html#example-9) | 垂直排列时把交叉轴设为 stretch，让两条提示占满可用宽度。 |

### 分隔面板 Splitter

[API](api/basic.md#splitter) · [HTML](./examples/html/splitter.html) · [Vue](./examples/vue/splitter.vue) · [React](./examples/react/splitter.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [左右分隔](http://localhost:5173/examples/splitter.html#example-1) | 将两块内容放进相邻的面板。拖动中间的竖线调整目录宽度，绑定数组保存分隔位置。 |
| [上下分隔](http://localhost:5173/examples/splitter.html#example-2) | 设置 `direction="vertical"` 后，上下拖动分隔线调整两块区域的高度。记得先设置容器 `height`。 |
| [面板初始大小](http://localhost:5173/examples/splitter.html#example-3) | 左侧使用百分比宽度并设置最小值，拖动分隔条可以验证两侧的下限。 |
| [锁定分隔条](http://localhost:5173/examples/splitter.html#example-4) | 给分隔器加上 `disabled` 后保留初始比例，鼠标和键盘都不能再调整大小。 |

### 排版 Typography

[API](api/basic.md#typography) · [HTML](./examples/html/typography.html) · [Vue](./examples/vue/typography.vue) · [React](./examples/react/typography.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [标题](http://localhost:5173/examples/typography.html#example-1) | 用 `size` 设置字号，用 `weight` 设置字重。这里用 24 像素和 700 的字重突出标题。 |
| [正文](http://localhost:5173/examples/typography.html#example-2) | 为正文设置 `line-height`，这里的 1.8 表示行高约为字号的 1.8 倍，适合多行段落。 |
| [注解](http://localhost:5173/examples/typography.html#example-3) | 通过 `size` 把更新时间等次要信息设置为 12 像素，和上方的正文区分开。 |
| [字体族](http://localhost:5173/examples/typography.html#example-4) | 正文使用系统字体，编号切换到等宽字体，方便比较每一位数字的位置。 |

<a id="config"></a>

## 全局配置

### 全局配置 Config Provider

[API](api/config.md#config-provider) · [HTML](./examples/html/config-provider.html) · [Vue](./examples/vue/config-provider.vue) · [React](./examples/react/config-provider.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [小号](http://localhost:5173/examples/config-provider.html#example-1) | 把按钮放进配置容器，给容器设置 `size="small"`。内部组件可以继承尺寸，容器外的组件保持原样。 |
| [自定义主题](http://localhost:5173/examples/config-provider.html#example-2) | 用 `color` 改变当前区域的主题色，并通过 `size` 放大按钮。适合在同一个页面中展示不同主题。 |
| [全局禁用](http://localhost:5173/examples/config-provider.html#example-3) | 在容器上设置 `disabled`，范围内支持禁用的组件会一起锁定。试着点击下方的提交按钮。 |
| [局部主题与链接](http://localhost:5173/examples/config-provider.html#example-4) | 在一个局部容器内修改主色，观察主色链接和按钮如何共同使用这组颜色。 |
| [中英文与局部覆盖](http://localhost:5173/examples/config-provider.html#example-5) | 外层设置 `locale="en"`，日期和分页自动显示英文。内层改用 `zh-CN`，对比两个选择器的默认提示。语言切换不会改动你已选择的日期。 |

<a id="form"></a>

## 表单组件

### 自动补全 Autocomplete

[API](api/form.md#autocomplete) · [HTML](./examples/html/autocomplete.html) · [Vue](./examples/vue/autocomplete.vue) · [React](./examples/react/autocomplete.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [候选补全](http://localhost:5173/examples/autocomplete.html#example-1) | 把候选名单传入 `options`。在输入框中输入“林”，再点林晓，完整姓名就会写回。也可以直接输入不在名单里的文字。 |
| [大号输入](http://localhost:5173/examples/autocomplete.html#example-2) | 用 `size="large"` 增加输入区域的高度。试着输入“研”，观察候选列表如何缩小到研发。 |
| [禁用](http://localhost:5173/examples/autocomplete.html#example-3) | 已有姓名需要保留时，设置 `disabled`，输入框不再允许编辑或选择其他候选项。 |
| [异步建议](http://localhost:5173/examples/autocomplete.html#example-4) | 输入城市中的一个字，`fetch-suggestions` 会在延时后通过回调提供匹配项。点击候选项写回输入框。 |
| [候选列表的头部和底部](http://localhost:5173/examples/autocomplete.html#example-5) | 聚焦后输入“设计”。列表会实时筛选，头尾说明不会混入可选数据。 |
| [对象作为候选项](http://localhost:5173/examples/autocomplete.html#example-6) | 用 `label` 显示姓名，`value` 保存成员编号。选择后输入框显示姓名，select 事件能拿到完整选项。 |

### 级联选择器 Cascader

[API](api/form.md#cascader) · [HTML](./examples/html/cascader.html) · [Vue](./examples/vue/cascader.vue) · [React](./examples/react/cascader.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [单条路径](http://localhost:5173/examples/cascader.html#example-1) | 在 `options` 中用 `children` 表示下一层。点击产品研发，再选设计，绑定值为 `[1, 11]`，依次对应部门和小组。 |
| [路径多选](http://localhost:5173/examples/cascader.html#example-2) | 开启 `multiple` 后每个选项都保留一条完整路径。初始的两条路径分别指向前端和内容，再次选择同一项就能移除它。 |
| [搜索](http://localhost:5173/examples/cascader.html#example-3) | 设置 `filterable`，打开面板输入“前端”可直接定位到对应路径，无需逐级展开。选择后仍能得到完整路径。 |
| [只显示最后一级](http://localhost:5173/examples/cascader.html#example-4) | 选中前端团队后，输入框只显示末级名称。下方绑定值仍然包含部门和团队的完整路径。 |
| [自定义清除图标](http://localhost:5173/examples/cascader.html#example-5) | 使用 `clear-icon` 指定图标，点击图标可以清除当前路径并重新选择。 |
| [给级联面板加说明](http://localhost:5173/examples/cascader.html#example-6) | 把选择规则放进 `header` 插槽，展开各级菜单时这条说明始终可见。 |

### 多选框 Checkbox

[API](api/form.md#checkbox) · [HTML](./examples/html/checkbox.html) · [Vue](./examples/vue/checkbox.vue) · [React](./examples/react/checkbox.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [基础用法](http://localhost:5173/examples/checkbox.html#example-1) | 单个复选框绑定一个布尔值。点击“接收邮件提醒”后，值从 `false` 变成 `true`，再点一次取消勾选。 |
| [多选框组](http://localhost:5173/examples/checkbox.html#example-2) | 需要多个选项时，把可选项传给组的 `options`，用数组保存结果。当前选中了设计和测试，勾选研发后数组会增加一项。 |
| [半选与全选](http://localhost:5173/examples/checkbox.html#example-3) | 设置 `show-check-all` 让组件根据子项自动计算全选框的状态。现在只选择了设计，横线表示半选。点击全选会勾选三项，再点一次清空。也可以逐个取消，观察横线何时出现。 |
| [显式半选](http://localhost:5173/examples/checkbox.html#example-4) | 自己维护子项时，给单个复选框设置 `indeterminate` 来显示横线。此时勾选属性 `checked` 仍为 `false`。点击后横线消失，值变为 `true`。 |
| [限制选择数量](http://localhost:5173/examples/checkbox.html#example-5) | 用 `min` 和 `max` 把可选数量限制在 1 到 2 个。只选研发时不能再取消，勾选测试后，第三个选项变为不可选。 |
| [禁用](http://localhost:5173/examples/checkbox.html#example-6) | 把初始值设为 `true`，再添加 `disabled`，就能展示一个已选中且无法修改的复选框。 |
| [按钮样式](http://localhost:5173/examples/checkbox.html#example-7) | 设置 `button` 后，每个按钮都可以单独切换，选中的项目组成一个数组。 |
| [带边框的选项](http://localhost:5173/examples/checkbox.html#example-8) | 设置 `border` 让选项边界更明显。直接点击文字或边框内的留白也可以切换。 |
| [用子组件声明选项](http://localhost:5173/examples/checkbox.html#example-9) | 把每一项写成独立标签，`value` 保存内部编号，文本负责显示。最后一项单独禁用。 |

### 颜色选择器面板 Color Picker Panel

[API](api/form.md#color-picker-panel) · [HTML](./examples/html/color-picker-panel.html) · [Vue](./examples/vue/color-picker-panel.vue) · [React](./examples/react/color-picker-panel.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [品牌色板](http://localhost:5173/examples/color-picker-panel.html#example-1) | 用 `predefine` 放入常用颜色，点击色块或拖动 RGB 滑块调整颜色。面板始终展开，便于连续比较色值。 |
| [禁用](http://localhost:5173/examples/color-picker-panel.html#example-2) | 设置 `disabled` 后仍能查看当前颜色和各通道的数值，点击色块或拖动滑块不会改动颜色。 |
| [调整透明度](http://localhost:5173/examples/color-picker-panel.html#example-3) | 拖动 A 通道调节透明度。绑定值采用八位十六进制格式，最后两位表示透明度。 |
| [面板边框](http://localhost:5173/examples/color-picker-panel.html#example-4) | 独立使用色板时加上 `border`，给滑块和预设色块保留一致的内边距。 |

### 颜色选择器 Color Picker

[API](api/form.md#color-picker) · [HTML](./examples/html/color-picker.html) · [Vue](./examples/vue/color-picker.vue) · [React](./examples/react/color-picker.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [自定义色板](http://localhost:5173/examples/color-picker.html#example-1) | 点击色块展开面板，点选 `predefine` 中的常用颜色或在色板上拖动预览。点击确定保存颜色，按 Esc 放弃本次调整。 |
| [禁用](http://localhost:5173/examples/color-picker.html#example-2) | 给选择器设置 `disabled`，只展示已选颜色。适合展示由主题统一决定、当前用户无权修改的配色。 |
| [调整透明度](http://localhost:5173/examples/color-picker.html#example-3) | 拖动 A 通道调节透明度。绑定值采用八位十六进制格式，最后两位表示透明度。 |
| [触发器尺寸](http://localhost:5173/examples/color-picker.html#example-4) | 将 `size` 设为 large、default 或 small，对比三种颜色选择按钮的高度。 |

### 日期选择器面板 Date Picker Panel

[API](api/form.md#date-picker-panel) · [HTML](./examples/html/date-picker-panel.html) · [Vue](./examples/vue/date-picker-panel.vue) · [React](./examples/react/date-picker-panel.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [指定范围](http://localhost:5173/examples/date-picker-panel.html#example-1) | 直接在页面中显示日历。使用 `min` 和 `max` 限制可选区间，试着选择 5 月 10 日至 18 日之间的日期。 |
| [禁用面板](http://localhost:5173/examples/date-picker-panel.html#example-2) | 设置 `disabled` 会保留当前选中日期的标记，同时禁止选取新的日期，适合预览已确认的安排。 |
| [带边框的日期面板](http://localhost:5173/examples/date-picker-panel.html#example-3) | 当日历直接嵌入页面时加上 `border`，通过边界区分日期和相邻的表单项。 |
| [标记特殊日期](http://localhost:5173/examples/date-picker-panel.html#example-4) | 以日期为插槽名称，为 6 月 18 日添加小标记。仍然可以像普通日期一样选择它。 |

### 日期选择器 Date Picker

[API](api/form.md#date-picker) · [HTML](./examples/html/date-picker.html) · [Vue](./examples/vue/date-picker.vue) · [React](./examples/react/date-picker.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [选择一天](http://localhost:5173/examples/date-picker.html#example-1) | 用一个字符串保存日期。点击输入框打开日历，先点顶部的年份或月份切换视图，再点具体日期。选中后面板自动收起，结果格式为 `YYYY-MM-DD`。 |
| [清空日期](http://localhost:5173/examples/date-picker.html#example-2) | 设置 `clearable` 后，有值时右侧会出现清空按钮。点一下会把日期恢复为空字符串，再打开日历就可以重新选择。 |
| [限定日期](http://localhost:5173/examples/date-picker.html#example-3) | 使用 `min` 和 `max` 指定允许的最早和最晚日期，两个边界都可以选。这里仅允许 2026 年 5 月 10 日到 18 日，其他日期会变灰。 |
| [日期区间](http://localhost:5173/examples/date-picker.html#example-4) | 将 `type` 设为 `daterange`，用两个字符串组成的数组保存开始和结束日期。点击左框选择 12 日，再选 16 日，结果为 `["2026-05-12", "2026-05-16"]`。单独修改结束日期时可直接点击右框。 |
| [选择年份](http://localhost:5173/examples/date-picker.html#example-5) | 只关心年份时使用 `type="year"`。通过左右箭头翻页，再点击目标年份，得到四位年份字符串，例如 `2026`。 |
| [选择月份](http://localhost:5173/examples/date-picker.html#example-6) | 将 `type` 设为 `month`。点击标题可以换年，选择 8 月后得到 `2026-08`，适合按月查询账单。 |
| [月份区间](http://localhost:5173/examples/date-picker.html#example-7) | 使用 `type="monthrange"`，起止值都采用 `YYYY-MM`。下方预选了 4 月到 6 月，修改右边的月份即可延长统计周期。 |
| [选择周](http://localhost:5173/examples/date-picker.html#example-8) | 设置 `type="week"` 后，同一行的七天代表同一周，周一为第一天。点击 2026 年 5 月 18 日，返回的 ISO 周编号是 `2026-W21`。 |
| [年份区间](http://localhost:5173/examples/date-picker.html#example-9) | 通过 `type="yearrange"` 选择起止年份。下方初始值为 `["2025", "2027"]`，适合按年度查询。 |
| [只读](http://localhost:5173/examples/date-picker.html#example-10) | 设置 `readonly` 后，用户仍然可以聚焦输入框并复制文本，无法打开日历或修改日期。 |
| [禁用](http://localhost:5173/examples/date-picker.html#example-11) | 设置 `disabled` 后，输入框变灰并退出键盘焦点顺序。需要用户先完成其他操作才能选择日期时，可以动态切换这个属性。 |
| [更换前缀图标](http://localhost:5173/examples/date-picker.html#example-12) | 把 `prefix-icon` 指定为图标库名称，单击左侧的图标同样可打开选择面板。 |
| [指定初始日期](http://localhost:5173/examples/date-picker.html#example-13) | 用一个 YYYY-MM-DD 字符串设置初始值。打开面板时会定位到这一月，清空后可以重新选择。 |
| [默认面板月份](http://localhost:5173/examples/date-picker.html#example-14) | 初始绑定为空，打开后先展示 2028 年 5 月。只有选择具体日期才会对外写入值。 |
| [显示格式与绑定值](http://localhost:5173/examples/date-picker.html#example-15) | 面板选中后按年、月、日用斜线显示。下方变量保留带连字符的标准日期字符串。 |
| [自定义日期单元格](http://localhost:5173/examples/date-picker.html#example-16) | 通过日期插槽在目标日追加标记。打开日历查看 6 月 18 日的标记，并点击它选中日期。 |

### 日期时间选择器 DateTime Picker

[API](api/form.md#datetime-picker) · [HTML](./examples/html/datetime-picker.html) · [Vue](./examples/vue/datetime-picker.vue) · [React](./examples/react/datetime-picker.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [日期与时间](http://localhost:5173/examples/datetime-picker.html#example-1) | 先点日历中的日期，再分别选择小时和分钟，最后点击确定。绑定值以 `T` 分隔日期和时间，例如 `2026-05-12T14:20`。点击取消会放弃面板内的修改。 |
| [起止时间](http://localhost:5173/examples/datetime-picker.html#example-2) | 把 `type` 设为 `datetimerange`，用数组保存开始和结束时刻。选好开始日期和时间后点确定，再设置结束时刻并确认。 |
| [限定工作时段](http://localhost:5173/examples/datetime-picker.html#example-3) | 给 `min` 和 `max` 传入包含日期的完整时间。下方只允许在 5 月 12 日 09:00 至 17:00 预约，超出范围的时间无法选择。 |
| [更换前缀图标](http://localhost:5173/examples/datetime-picker.html#example-4) | 把 `prefix-icon` 指定为图标库名称，单击左侧的图标同样可打开选择面板。 |
| [预填工作日的起止时间](http://localhost:5173/examples/datetime-picker.html#example-5) | 将当天的上班与下班时间作为区间初值。编辑任意一端并确认后，查看下方数组如何变化。 |
| [格式化日期和时间](http://localhost:5173/examples/datetime-picker.html#example-6) | 日期部分使用斜线，小时和分钟使用 24 小时制。绑定的数据仍以 T 连接日期和时间部分。 |

### 表单 Form

[API](api/form.md#form) · [HTML](./examples/html/form.html) · [Vue](./examples/vue/form.vue) · [React](./examples/react/form.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [典型表单](http://localhost:5173/examples/form.html#example-1) | 用 `v-model` 将整张表绑定到一个对象。每个 `prop` 对应对象中的一个字段，选择器保存单个值，多选框组保存数组。填写活动名称、选择场地后点击创建活动，查看提交的数据。重置会恢复初始配置。 |
| [行内表单](http://localhost:5173/examples/form.html#example-2) | 开启 `inline` 将字段与操作排在同一行。输入姓名或选择部门后点击查询，查看传给列表的筛选条件。在较窄的容器中，表单项会换行。 |
| [对齐方式](http://localhost:5173/examples/form.html#example-3) | 切换上方的选项，观察 `label-position` 如何改变整张表的标签位置。最后一项单独指定了 `label-position="top"`，始终保持标签在上。用 `label-width` 对齐长度不同的标题。 |
| [表单校验](http://localhost:5173/examples/form.html#example-4) | 把每项的 `prop` 对应到 `rules` 中的同名字段。点击提交，空表单会显示两条提示。填写一个字再移开焦点，可查看长度提示。<br>在 Vue、React 示例中，`submitForm` 由页面定义。它通过表单引用调用 `validate((valid, fields) => …)`，校验失败时可以从 `fields.email` 读取邮箱错误。HTML 示例使用提交按钮自动校验，通过后触发 `submit`。 |
| [自定义校验规则](http://localhost:5173/examples/form.html#example-5) | `validator` 接收字段值和完整表单数据。第二次输入必须与第一次一致。试着输入不同的口令，确认错误后再改为相同内容。这里只用演示口令，页面不会展示或发送口令。 |
| [添加 / 删除表单项](http://localhost:5173/examples/form.html#example-6) | 每个邮箱使用独立且稳定的 `prop`。点击添加邮箱，再移除中间一项，其他输入保持原值。提交时只校验当前保留的字段。点击重置恢复这些字段的初始值。 |
| [数字类型验证](http://localhost:5173/examples/form.html#example-7) | 用数字输入框保留数值类型，规则中的 `type="integer"` 会检查整数，`min` 和 `max` 此时比较数值大小。尝试提交 0、2.5 或 51，再改为 12 验证一次。 |
| [尺寸控制](http://localhost:5173/examples/form.html#example-8) | 修改表单的 `size`，输入框、选择器和按钮会一起变化。最后一个输入框单独设置为 `small`，可直接比较继承尺寸与局部设置的优先级。 |
| [无障碍](http://localhost:5173/examples/form.html#example-9) | 点击“收件人”标签可以聚焦对应的输入框。两个关联字段同时放入一个表单项时，用 `label` 分别声明读屏名称。依次按 Tab 键检查焦点顺序，提交空表单会把焦点定位到必填项。 |
| [禁用表单](http://localhost:5173/examples/form.html#example-10) | 用外部开关控制整张表的 `disabled`。取消锁定后可以修改姓名、选择部门，重新锁定时保留刚刚填写的内容。 |
| [单独校验与清除错误](http://localhost:5173/examples/form.html#example-11) | 点击检查邮箱，只执行 `validateField("email")`，姓名字段不会报错。再点全部验证查看两项的结果。`clearValidate()` 只清除提示，输入内容不会丢失。 |

### 输入框 Input

[API](api/form.md#input) · [HTML](./examples/html/input.html) · [Vue](./examples/vue/input.vue) · [React](./examples/react/input.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [基础用法](http://localhost:5173/examples/input.html#example-1) | 用字符串保存输入内容。值为空时显示 `placeholder`，输入姓名后可以在旁边看到当前值。 |
| [可清空](http://localhost:5173/examples/input.html#example-2) | 给输入框添加 `clearable`。有内容时点击右侧的清空图标，绑定字符串随即变空。 |
| [密码](http://localhost:5173/examples/input.html#example-3) | 用 `type="password"` 隐藏输入内容，再加上 `show-password` 就能点击图标查看或隐藏原文。 |
| [多行文本](http://localhost:5173/examples/input.html#example-4) | 将 `type` 改为 `textarea`，用 `rows` 指定初始行数。`maxlength` 限制长度，`show-word-limit` 显示已输入的字符数。 |
| [只读](http://localhost:5173/examples/input.html#example-5) | 需要允许用户选中并复制内容时设置 `readonly`。试着选择文字，键入新字符不会改动已有的值。 |
| [禁用](http://localhost:5173/examples/input.html#example-6) | 设置 `disabled` 后禁止输入。需要先选择其他选项才能填写的字段，可以根据条件绑定这个属性。 |
| [格式化金额](http://localhost:5173/examples/input.html#example-7) | 用 `formatter` 把金额按千位分组，再用 `parser` 去掉逗号。下方显示未格式化的原始值。 |
| [自动调整高度](http://localhost:5173/examples/input.html#example-8) | 给 `autosize` 传入最少和最多行数。输入换行时文本域会自动增高，到达五行后改为内部滚动。 |
| [按可见字符计数](http://localhost:5173/examples/input.html#example-9) | 通过 `count-graphemes` 使用 Intl.Segmenter 统计用户看到的字符。试着输入表情，观察字数上限。 |
| [指定清空图标](http://localhost:5173/examples/input.html#example-10) | 同时设置 `clearable` 与 `clear-icon`。输入新内容后，点右侧图标可再次清空。 |
| [前后图标](http://localhost:5173/examples/input.html#example-11) | 用 `prefix` 插槽在输入框左侧显示搜索图标，清空操作仍由右侧的按钮完成。 |
| [组合输入框](http://localhost:5173/examples/input.html#example-12) | 把协议和域名后缀放入前后插槽。只有中间可编辑的部分会写入绑定变量。 |
| [不同尺寸](http://localhost:5173/examples/input.html#example-13) | 将相同的输入框分别设置为大号、默认和小号，比较表单里控件的高度。 |
| [限制输入长度](http://localhost:5173/examples/input.html#example-14) | 标题最多 12 个字符，右侧计数会随输入更新。粘贴超长文本时浏览器会限制长度。 |

### 数字输入框 Input Number

[API](api/form.md#input-number) · [HTML](./examples/html/input-number.html) · [Vue](./examples/vue/input-number.vue) · [React](./examples/react/input-number.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [步长与精度](http://localhost:5173/examples/input-number.html#example-1) | `step` 决定每次增减的数值，`precision` 控制保留几位小数。点击加号，1.25 会变为 1.50。 |
| [隐藏控制按钮](http://localhost:5173/examples/input-number.html#example-2) | 将 `controls` 设为 `false` 隐藏左右的减号和加号。直接编辑数字后移开焦点即可提交。 |
| [范围限制](http://localhost:5173/examples/input-number.html#example-3) | `min` 和 `max` 限制数值范围。从 4 增加到 5 后，加号会禁用，点击减号可以继续调整。 |
| [禁用](http://localhost:5173/examples/input-number.html#example-4) | 将 `disabled` 设为真，输入框和两侧的增减按钮会同时锁定，当前数值保持不变。 |
| [严格步进](http://localhost:5173/examples/input-number.html#example-5) | 手动输入 13 并移开焦点，数值会对齐到最接近的 5 的倍数，再应用上下限。 |
| [尺寸对比](http://localhost:5173/examples/input-number.html#example-6) | 比较工具栏、普通表单和密集表格中适用的数字输入框高度。 |
| [控制按钮放在右侧](http://localhost:5173/examples/input-number.html#example-7) | 将 `controls-position` 设为 right，把两个操作按钮放在右边，左侧为数字留出空间。 |
| [自定义加减图标](http://localhost:5173/examples/input-number.html#example-8) | 向前和返回图标分别表示下一页和上一页，首尾通过最小值与最大值限制。 |
| [数值单位](http://localhost:5173/examples/input-number.html#example-9) | 在后缀插槽里显示重量单位。绑定值仍为数字，可以直接参与求和计算。 |

### 标签输入框 Input Tag

[API](api/form.md#input-tag) · [HTML](./examples/html/input-tag.html) · [Vue](./examples/vue/input-tag.vue) · [React](./examples/react/input-tag.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [最多三项](http://localhost:5173/examples/input-tag.html#example-1) | `max` 限制标签数量。输入“阅读”并按回车即可达到三项，删除一个旧标签后可以再添加。 |
| [空状态](http://localhost:5173/examples/input-tag.html#example-2) | 把初始值设为空数组，用 `placeholder` 提示输入方式。每次输入文字后按回车，数组就会增加一个标签。 |
| [禁用](http://localhost:5173/examples/input-tag.html#example-3) | 给标签输入框设置 `disabled`，已有标签可以查看，添加和删除操作都会被禁用。 |
| [空格创建标签](http://localhost:5173/examples/input-tag.html#example-4) | 把 `trigger` 设为空格，输入关键词后按空格确认，继续输入下一个关键词。 |
| [清空全部标签](http://localhost:5173/examples/input-tag.html#example-5) | 点单个标签末尾的按钮可以逐个删除，点最右侧的清空按钮会将数组置空。 |
| [更换清空图标](http://localhost:5173/examples/input-tag.html#example-6) | 提供 `clear-icon` 后，全量清空和单项移除可以使用不同的图标。 |
| [逗号分隔](http://localhost:5173/examples/input-tag.html#example-7) | 按英文逗号或回车完成一项。分隔符只负责提交，不会写入标签文本。 |
| [输入框大小](http://localhost:5173/examples/input-tag.html#example-8) | 使用 `size` 调整标签输入区的高度，标签过多时组件仍会换行。 |
| [前缀和后缀](http://localhost:5173/examples/input-tag.html#example-9) | 在左侧给出分类，在右侧显示数量限制。插槽内的提示不会作为标签保存。 |

### 验证码输入框 Input OTP

[API](api/form.md#input-otp) · [HTML](./examples/html/input-otp.html) · [Vue](./examples/vue/input-otp.vue) · [React](./examples/react/input-otp.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [四位验证码](http://localhost:5173/examples/input-otp.html#example-1) | 通过 `length` 指定输入格数。继续输入两位数字，四个格子会合并为一个字符串，开头的零也能保留。 |
| [隐藏内容](http://localhost:5173/examples/input-otp.html#example-2) | 设置 `mask` 后，每个格子里的内容会以密码形式显示。该属性只影响显示，业务代码仍能读取原字符串。 |
| [禁用](http://localhost:5173/examples/input-otp.html#example-3) | 设置 `disabled` 可以同时锁定全部输入格。比如正在校验时，避免用户再次修改已提交的内容。 |
| [验证码分隔符](http://localhost:5173/examples/input-otp.html#example-4) | 在相邻输入框间加入分隔符，粘贴时只保留数字，分隔符不计入验证码长度。 |
| [验证码尺寸](http://localhost:5173/examples/input-otp.html#example-5) | 同为四位验证码时，用 `size` 比较三个尺寸的单格宽度和高度。 |
| [只读模式](http://localhost:5173/examples/input-otp.html#example-6) | 只读时仍然可以聚焦和选择数字，但输入、删除和粘贴都不会修改它。 |

### 提及 Mention

[API](api/form.md#mention) · [HTML](./examples/html/mention.html) · [Vue](./examples/vue/mention.vue) · [React](./examples/react/mention.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [输入 @ 提及成员](http://localhost:5173/examples/mention.html#example-1) | 在文字末尾输入 `@` 再输入“林”，从 `options` 对应的名单选中林晓。选中后名字会插入原文中。 |
| [禁用](http://localhost:5173/examples/mention.html#example-2) | 设置 `disabled` 后保留已输入的提及文本，无法继续输入或从候选列表中选择其他人。 |
| [按昵称提及](http://localhost:5173/examples/mention.html#example-3) | 输入 @ 后跟昵称的一部分，可以筛选成员对象。选中后将昵称插入到原文末尾。 |
| [表单内提及](http://localhost:5173/examples/mention.html#example-4) | 把提及输入框放到表单项中。输入 @ 选择负责人后可以使用重置按钮清除内容。 |
| [更换触发字符](http://localhost:5173/examples/mention.html#example-5) | 输入井号和主题名的一部分，选定建议后，组件会用完整主题替换末尾的关键字。 |

### 单选框 Radio

[API](api/form.md#radio) · [HTML](./examples/html/radio.html) · [Vue](./examples/vue/radio.vue) · [React](./examples/react/radio.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [有禁用项](http://localhost:5173/examples/radio.html#example-1) | 将字符串和选项对象一起传给 `options`。南京设置了 `disabled`，其他城市仍可正常选择，当前值只保留一个城市。 |
| [选择分组](http://localhost:5173/examples/radio.html#example-2) | 把同一问题的答案放进一组。初始选中研发，点击设计会自动取消研发，值也随之替换。 |
| [全部禁用](http://localhost:5173/examples/radio.html#example-3) | 将 `disabled` 放在整个单选组上，即可同时禁用所有选项并保留已经选中的结果。 |
| [按钮样式](http://localhost:5173/examples/radio.html#example-4) | 设置 `button` 把互斥选项排成一组按钮，选中新的部门时原有选项自动取消。 |
| [带边框的选项](http://localhost:5173/examples/radio.html#example-5) | 设置 `border` 让选项边界更明显。直接点击文字或边框内的留白也可以切换。 |
| [用子组件声明选项](http://localhost:5173/examples/radio.html#example-6) | 把每一项写成独立标签，`value` 保存内部编号，文本负责显示。最后一项单独禁用。 |

### 评分 Rate

[API](api/form.md#rate) · [HTML](./examples/html/rate.html) · [Vue](./examples/vue/rate.vue) · [React](./examples/react/rate.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [半星与分数](http://localhost:5173/examples/rate.html#example-1) | 开启 `allow-half` 后，点击星星左半边可选半分。`show-score` 会把当前分数显示在星星旁。 |
| [自定义颜色](http://localhost:5173/examples/rate.html#example-2) | 使用 `color` 更改已选星星的颜色。将 `max` 设为 4 可以把评分上限改成四星。 |
| [只读评分](http://localhost:5173/examples/rate.html#example-3) | 用 `disabled` 禁止修改，配合初始值展示用户已经提交的评分。这里显示四颗星。 |
| [允许清空](http://localhost:5173/examples/rate.html#example-4) | 再次单击当前选中的星星会将分数清零，适合允许用户撤回评价的场景。 |
| [星标尺寸](http://localhost:5173/examples/rate.html#example-5) | 在相同分数下比较三种尺寸。窄列表可以用小星标，评价弹窗适合大尺寸。 |
| [评分文字](http://localhost:5173/examples/rate.html#example-6) | 将评价文字按从低到高的顺序放入 `texts`，移动鼠标可以预览每个分数的含义。 |
| [使用其他图标](http://localhost:5173/examples/rate.html#example-7) | 通过 `icon` 选择图标库中的图形，配合自定义颜色制作收藏热度评分。 |

### 选择器 Select

[API](api/form.md#select) · [HTML](./examples/html/select.html) · [Vue](./examples/vue/select.vue) · [React](./examples/react/select.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [基础用法](http://localhost:5173/examples/select.html#example-1) | 将城市列表传给 `options`，单选时用一个值保存结果。打开菜单选择上海，输入框会显示城市名。南京的 `disabled` 为真，因此无法选中。 |
| [搜索与清空](http://localhost:5173/examples/select.html#example-2) | 使用 `filterable` 在下拉面板中搜索。输入“成”缩小范围，选中成都后，点击 `clearable` 提供的清空按钮即可重新选择。 |
| [多选](http://localhost:5173/examples/select.html#example-3) | 开启 `multiple` 后，把初始值改为数组。当前已选上海和成都，点击杭州会新增一项，再点上海就能移除它。 |
| [禁用](http://localhost:5173/examples/select.html#example-4) | 给整个选择器设置 `disabled` 可以保留已选城市并锁定菜单。如果只限制某个城市，在该选项上设置 `disabled` 即可。 |
| [创建选项](http://localhost:5173/examples/select.html#example-5) | 打开面板后输入列表中没有的技能，按 Enter 添加。`multiple-limit` 将选择数量限制为三项。 |
| [远程搜索](http://localhost:5173/examples/select.html#example-6) | 在搜索框中输入地区名。`remote-method` 用本地延时模拟请求，停顿 200 毫秒后才查询，旧查询的返回值会被丢弃。 |
| [加载文字](http://localhost:5173/examples/select.html#example-7) | 打开下拉面板，查看加载期间列表显示的 `loading-text`。 |
| [清空时恢复默认值](http://localhost:5173/examples/select.html#example-8) | 选中具体项目后，点击清除图标，用 `value-on-clear` 把单选恢复为全部项目。 |
| [选择器尺寸](http://localhost:5173/examples/select.html#example-9) | 用相同选项比较三种尺寸。即使尺寸不同，选中项保存的值也保持一致。 |
| [下拉菜单头部](http://localhost:5173/examples/select.html#example-10) | 展开查看 `header` 插槽中的选择说明。标题独立于候选项，键盘导航会跳过它。 |
| [下拉菜单底部](http://localhost:5173/examples/select.html#example-11) | 在 `footer` 插槽中解释选项来源，筛选无结果时仍能看到这段说明。 |
| [折叠已选项](http://localhost:5173/examples/select.html#example-12) | 已选多项时只显示首项和剩余数量。展开可继续勾选，绑定数组始终包含完整结果。 |
| [筛选并多选](http://localhost:5173/examples/select.html#example-13) | 搜索缩小候选范围，已勾选的数据仍保留在数组中。清空关键字即可查看全部选项。 |

### 虚拟化选择器 Virtualized Select

[API](api/form.md#select-v2) · [HTML](./examples/html/select-v2.html) · [Vue](./examples/vue/select-v2.vue) · [React](./examples/react/select-v2.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [基础用法](http://localhost:5173/examples/select-v2.html#example-1) | 将城市列表传给 `options`，单选时用一个值保存结果。打开菜单选择上海，输入框会显示城市名。南京的 `disabled` 为真，因此无法选中。 |
| [搜索与清空](http://localhost:5173/examples/select-v2.html#example-2) | 使用 `filterable` 在下拉面板中搜索。输入“成”缩小范围，选中成都后，点击 `clearable` 提供的清空按钮即可重新选择。 |
| [多选](http://localhost:5173/examples/select-v2.html#example-3) | 开启 `multiple` 后，把初始值改为数组。当前已选上海和成都，点击杭州会新增一项，再点上海就能移除它。 |
| [禁用](http://localhost:5173/examples/select-v2.html#example-4) | 给整个选择器设置 `disabled` 可以保留已选城市并锁定菜单。如果只限制某个城市，在该选项上设置 `disabled` 即可。 |
| [创建选项](http://localhost:5173/examples/select-v2.html#example-5) | 打开面板后输入列表中没有的技能，按 Enter 添加。`multiple-limit` 将选择数量限制为三项。 |
| [远程搜索](http://localhost:5173/examples/select-v2.html#example-6) | 在搜索框中输入地区名。`remote-method` 用本地延时模拟请求，停顿 200 毫秒后才查询，旧查询的返回值会被丢弃。 |
| [加载文字](http://localhost:5173/examples/select-v2.html#example-7) | 打开下拉面板，查看加载期间列表显示的 `loading-text`。 |
| [清空时恢复默认值](http://localhost:5173/examples/select-v2.html#example-8) | 选中具体项目后，点击清除图标，用 `value-on-clear` 把单选恢复为全部项目。 |
| [选择器尺寸](http://localhost:5173/examples/select-v2.html#example-9) | 用相同选项比较三种尺寸。即使尺寸不同，选中项保存的值也保持一致。 |
| [下拉菜单头部](http://localhost:5173/examples/select-v2.html#example-10) | 展开查看 `header` 插槽中的选择说明。标题独立于候选项，键盘导航会跳过它。 |
| [下拉菜单底部](http://localhost:5173/examples/select-v2.html#example-11) | 在 `footer` 插槽中解释选项来源，筛选无结果时仍能看到这段说明。 |
| [折叠已选项](http://localhost:5173/examples/select-v2.html#example-12) | 已选多项时只显示首项和剩余数量。展开可继续勾选，绑定数组始终包含完整结果。 |
| [筛选并多选](http://localhost:5173/examples/select-v2.html#example-13) | 搜索缩小候选范围，已勾选的数据仍保留在数组中。清空关键字即可查看全部选项。 |
| [自定义宽度](http://localhost:5173/examples/select-v2.html#example-14) | 用 CSS 指定选择器宽度。容器不足 320 像素时自动收窄，避免挤出页面。 |

### 滑块 Slider

[API](api/form.md#slider) · [HTML](./examples/html/slider.html) · [Vue](./examples/vue/slider.vue) · [React](./examples/react/slider.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [分段步长](http://localhost:5173/examples/slider.html#example-1) | 设置 `step` 为 10，每次拖动只能停在 10 的整数倍上。可用于按固定比例调整进度。 |
| [范围选择](http://localhost:5173/examples/slider.html#example-2) | 用 `range` 开启双端选择，初始数组中的 25 和 80 分别对应下限和上限。分别拖动两端查看结果。 |
| [同步输入](http://localhost:5173/examples/slider.html#example-3) | 设置 `show-input`，可以在拖动滑块和输入数值之间切换，两种方式操作同一个值。 |
| [禁用](http://localhost:5173/examples/slider.html#example-4) | 设置 `disabled` 禁止拖动。适合仅展示当前配置，或在其他条件满足前临时锁定。 |
| [限制滑动区间](http://localhost:5173/examples/slider.html#example-5) | 通过 `min` 和 `max` 将温度限定在 16 至 30 度，开启输入框可直接键入目标温度。 |
| [滑轨粗细](http://localhost:5173/examples/slider.html#example-6) | 给滑块指定不同尺寸，在相同取值下对比轨道的粗细和可操作区域。 |

### 开关 Switch

[API](api/form.md#switch) · [HTML](./examples/html/switch.html) · [Vue](./examples/vue/switch.vue) · [React](./examples/react/switch.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [文字标记](http://localhost:5173/examples/switch.html#example-1) | 用 `active-text` 和 `inactive-text` 说明开关两端的含义。点击开关，绑定的布尔值在真和假之间切换。 |
| [加载中](http://localhost:5173/examples/switch.html#example-2) | 异步保存时可以设置 `loading`。加载期间开关不会响应重复点击，完成后再解除该状态。 |
| [禁用](http://localhost:5173/examples/switch.html#example-3) | 设置 `disabled` 可以锁定当前状态。这里初始值为 `false`，因此开关会保持关闭。 |
| [自定义值](http://localhost:5173/examples/switch.html#example-4) | 用 `active-value` 和 `inactive-value` 指定实际保存的值。下方点击后会在字符串“是”和“否”之间切换。 |
| [切换前检查](http://localhost:5173/examples/switch.html#example-5) | `before-change` 返回异步结果。等待期间显示加载状态，只有允许变更时才会写入新值。 |
| [滑块内图标](http://localhost:5173/examples/switch.html#example-6) | 用 `active-action-icon` 和 `inactive-action-icon` 替换圆点内容。开启 `inline-prompt` 后文字显示在轨道内。 |
| [切换开关尺寸](http://localhost:5173/examples/switch.html#example-7) | 三种开关的行为一致，`size` 只改变轨道和滑块的显示尺寸。 |
| [用图标标注状态](http://localhost:5173/examples/switch.html#example-8) | 使用两侧的图标表示收起和展示，保留 `label` 供读屏软件辨认开关用途。 |

### 时间选择器 Time Picker

[API](api/form.md#time-picker) · [HTML](./examples/html/time-picker.html) · [Vue](./examples/vue/time-picker.vue) · [React](./examples/react/time-picker.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [单个时间](http://localhost:5173/examples/time-picker.html#example-1) | 点击时间框，分别选择小时和分钟，再点击确定写回 `HH:mm` 字符串。设置 `clearable` 后也可以清空。 |
| [工作时段](http://localhost:5173/examples/time-picker.html#example-2) | 通过 `min` 和 `max` 把可选时间限制为 09:00 到 18:00。选择 18 点时只有第 00 分可选。 |
| [起止时间](http://localhost:5173/examples/time-picker.html#example-3) | 设置 `is-range` 并绑定包含两个时间的数组。先确认起点，再确认终点，结束时间不能早于开始时间。 |
| [禁用](http://localhost:5173/examples/time-picker.html#example-4) | 给时间框添加 `disabled` 后保留原时间，用户无法打开选择面板或手动修改文字。 |
| [更换前缀图标](http://localhost:5173/examples/time-picker.html#example-5) | 把 `prefix-icon` 指定为图标库名称，单击左侧的图标同样可打开选择面板。 |

### 时间选择 Time Select

[API](api/form.md#time-select) · [HTML](./examples/html/time-select.html) · [Vue](./examples/vue/time-select.vue) · [React](./examples/react/time-select.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [每十五分钟](http://localhost:5173/examples/time-select.html#example-1) | 将 `step` 设为 `00:15`，下拉列表就会按 15 分钟生成候选时刻。通过 `start` 和 `end` 还可以调整列表的首尾时间。 |
| [限制时间](http://localhost:5173/examples/time-select.html#example-2) | `min-time` 和 `max-time` 控制哪些时刻可以选中。列表仍保留工作时间以外的选项，但这些选项显示为禁用。 |
| [禁用](http://localhost:5173/examples/time-select.html#example-3) | 设置 `disabled` 锁定整个时间列表。页面保留已选的 15:00，无法打开其他候选项。 |
| [固定时间范围](http://localhost:5173/examples/time-select.html#example-4) | 先选择开始时间，再展开结束时间列表。开始时间之前的选项将禁用，两个控件分别保存起止值。 |
| [十二小时制](http://localhost:5173/examples/time-select.html#example-5) | 用 `format` 显示上午和下午，用 `value-format` 保存 24 小时制的时间。 |

### 穿梭框 Transfer

[API](api/form.md#transfer) · [HTML](./examples/html/transfer.html) · [Vue](./examples/vue/transfer.vue) · [React](./examples/react/transfer.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [按成员分配](http://localhost:5173/examples/transfer.html#example-1) | 右侧表示已分配的成员。先在左侧勾选成员，再点击向右的按钮完成分配。只勾选时不会修改结果数组。 |
| [禁用项](http://localhost:5173/examples/transfer.html#example-2) | 在 `options` 中给南京添加 `disabled`。试着点击左侧全选，禁用的城市会保留在原列表中。 |
| [过滤两侧的列表](http://localhost:5173/examples/transfer.html#example-3) | 输入名称筛选候选项，全选只会勾选当前可见项。点击箭头将勾选的成员移动到另一侧。 |
| [空列表说明](http://localhost:5173/examples/transfer.html#example-4) | 通过 `empty-text` 修改空列表提示，移动全部数据后观察另一侧的提示。 |

### 树形选择 Tree Select

[API](api/form.md#tree-select) · [HTML](./examples/html/tree-select.html) · [Vue](./examples/vue/tree-select.vue) · [React](./examples/react/tree-select.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [单选](http://localhost:5173/examples/tree-select.html#example-1) | 给 `data` 传入带有 `children` 的节点数组。初始值 `11` 指向设计，输入框显示完整路径。展开市场运营并选择推广，实际保存的是 `22`。 |
| [搜索节点](http://localhost:5173/examples/tree-select.html#example-2) | 增加 `filterable` 后，打开面板输入“前端”即可从完整路径中查找节点。选择结果后仍然保存节点 ID。 |
| [多选与半选](http://localhost:5173/examples/tree-select.html#example-3) | 开启 `multiple` 和 `show-checkbox`，用数组保存选中的节点 ID。打开下拉框，产品研发前的横线表示只选中了部分子项。点击箭头展开，再勾选前端。设计和前端都选中后，父级会变成勾号，结果包含 `1`、`11`、`12`。后端已禁用，不参与计算。 |
| [整组勾选](http://localhost:5173/examples/tree-select.html#example-4) | `multiple` 模式下预先选中了产品研发和它的两个可用子项。展开产品研发，取消设计，原来全选的父级会变为半选，结果只保留前端的 ID。 |
| [父子独立](http://localhost:5173/examples/tree-select.html#example-5) | 设置 `check-strictly` 取消联动。试着勾选市场运营，再展开它，推广不会跟着选中。适合分别给部门和个人分配权限。 |
| [跳过禁用的子节点](http://localhost:5173/examples/tree-select.html#example-6) | 展开产品研发，后端选项已锁定。切换父节点时只会批量更新允许操作的子节点。 |

### 上传器 Upload

[API](api/form.md#upload) · [HTML](./examples/html/upload.html) · [Vue](./examples/vue/upload.vue) · [React](./examples/react/upload.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [拖放多个文件](http://localhost:5173/examples/upload.html#example-1) | 使用 `drag` 显示投放区，`multiple` 允许一次选择多个文件，`limit` 将数量限制在三个。示例没有配置上传地址。 |
| [仅限图片](http://localhost:5173/examples/upload.html#example-2) | 给 `accept` 传入 `image/*` 让文件选择器优先展示图片。正式上传时还需要在服务端检查文件类型。 |
| [禁用](http://localhost:5173/examples/upload.html#example-3) | 使用 `disabled` 暂停选择和上传。可在用户权限不足或正在保存表单时使用。 |
| [回显已有附件](http://localhost:5173/examples/upload.html#example-4) | 编辑表单时把已有附件的 `name`、`url` 传给 `file-list`。已有记录默认上传成功，新选文件处于待上传状态。这里关闭自动上传，可安全试用移除操作。 |
| [文件限制和提示](http://localhost:5173/examples/upload.html#example-5) | 使用默认插槽修改按钮文案，用 `tip` 说明格式及数量。示例只在本地选取文件，不发送请求。 |
| [用按钮清空文件列表](http://localhost:5173/examples/upload.html#example-6) | 挑选一到三个本地文件，再调用 `clearFiles` 清空列表。这里没有配置上传地址，不会发送文件。 |

<a id="data"></a>

## 数据展示

### 头像 Avatar

[API](api/data.md#avatar) · [HTML](./examples/html/avatar.html) · [Vue](./examples/vue/avatar.vue) · [React](./examples/react/avatar.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [圆形头像](http://localhost:5173/examples/avatar.html#example-1) | 给 `src` 传入图片地址。默认外形为圆形，用 `size` 可以选择预设大小，也可以传入像素数。 |
| [方形头像](http://localhost:5173/examples/avatar.html#example-2) | 设置 `shape="square"` 改成方形，适合展示团队标志。下面与圆形头像使用同一张图片。 |
| [文字头像](http://localhost:5173/examples/avatar.html#example-3) | 没有头像图片时，直接把姓氏或昵称缩写放进标签即可。示例把头像大小设为 46 像素。 |
| [加载失败时回退](http://localhost:5173/examples/avatar.html#example-4) | 头像地址指向不可解析的图片。此时显示默认插槽内的文字，帮助用户识别成员。 |
| [裁切和完整显示](http://localhost:5173/examples/avatar.html#example-5) | 把宽幅图片放进相同的方形头像，比较 cover 的裁切和 contain 的留白。 |
| [成员头像组](http://localhost:5173/examples/avatar.html#example-6) | 将多个头像放在同一行展示参与成员，用最后一项显示其余人数。 |

### 徽章 Badge

[API](api/data.md#badge) · [HTML](./examples/html/badge.html) · [Vue](./examples/vue/badge.vue) · [React](./examples/react/badge.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [上限](http://localhost:5173/examples/badge.html#example-1) | `value` 是真实消息数，`max` 只限制显示。128 条消息超过 99 的上限后，右上角显示 99+。 |
| [小红点](http://localhost:5173/examples/badge.html#example-2) | 只需要提示有更新时添加 `is-dot`，无需提供具体数量。角标显示在内部按钮的右上角。 |
| [自定义颜色](http://localhost:5173/examples/badge.html#example-3) | 使用 `color` 给数量标记指定颜色。这里用绿色标记已完成的任务数，与待处理消息区分。 |
| [文本标记](http://localhost:5173/examples/badge.html#example-4) | 把 `value` 设为字符串，用短词代替数字。只有数字超出上限时才会出现加号。 |

### 日历 Calendar

[API](api/data.md#calendar) · [HTML](./examples/html/calendar.html) · [Vue](./examples/vue/calendar.vue) · [React](./examples/react/calendar.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [限定可选日期](http://localhost:5173/examples/calendar.html#example-1) | 给日历设置 `min` 和 `max` 后，只有边界之间的日期可点。点击 15 日，查看当前选中日期如何变化。 |
| [只读月份](http://localhost:5173/examples/calendar.html#example-2) | 传入 `2026-06-01` 定位到六月，再通过 `disabled` 禁止重新选择日期。 |
| [给指定日期添加内容](http://localhost:5173/examples/calendar.html#example-3) | 通过以日期命名的插槽，在 6 月 12 日添加标记。切换月份后标记只会出现在对应的日期。 |
| [外部日历工具栏](http://localhost:5173/examples/calendar.html#example-4) | 通过日历实例的 `selectDate` 控制翻月或回到今天。翻月只改变面板，点击日期才改变选中值。 |

### 卡片 Card

[API](api/data.md#card) · [HTML](./examples/html/card.html) · [Vue](./examples/vue/card.vue) · [React](./examples/react/card.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [常驻阴影](http://localhost:5173/examples/card.html#example-1) | `shadow="always"` 让卡片一直带投影。`header` 和 `footer` 分别填写标题和底部说明，标签里的文字作为正文。 |
| [悬停阴影](http://localhost:5173/examples/card.html#example-2) | 将 `shadow` 改为 `hover`，把鼠标移入和移出卡片比较阴影的变化。适合成组展示可操作的条目。 |
| [无阴影](http://localhost:5173/examples/card.html#example-3) | 设置 `shadow="never"` 后只保留边框。在已经有层次分隔的页面中，可减少嵌套阴影。 |
| [图片卡片](http://localhost:5173/examples/card.html#example-4) | 把封面放进默认插槽，标题和更新时间分别交给头部和尾部显示。 |
| [只有正文的卡片](http://localhost:5173/examples/card.html#example-5) | 省去标题和页脚，卡片只包裹正文内容，适合简短的摘要信息。 |

### 走马灯 Carousel

[API](api/data.md#carousel) · [HTML](./examples/html/carousel.html) · [Vue](./examples/vue/carousel.vue) · [React](./examples/react/carousel.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [自动切换](http://localhost:5173/examples/carousel.html#example-1) | 每一页对应一个轮播项。通过 `height` 固定展示高度，`interval` 设置自动切换间隔，这里每 2.6 秒切换一次。 |
| [手动切换](http://localhost:5173/examples/carousel.html#example-2) | 将 `autoplay` 和 `loop` 都设为假，使用切换按钮翻页。初始索引为 1，对应第二项，翻到结尾后不会回到第一项。 |
| [隐藏指示器](http://localhost:5173/examples/carousel.html#example-3) | 去掉底部的指示器，关闭自动播放。用两侧箭头逐张浏览，最后一张会回到第一张。 |
| [隐藏切换箭头](http://localhost:5173/examples/carousel.html#example-4) | 使用底部的圆点跳转到任意一张。去掉左右按钮可以给窄图留出空间。 |
| [内容决定高度](http://localhost:5173/examples/carousel.html#example-5) | 将高度交给内容决定。切换图文两页时，对比不同内容高度下轮播区域的变化。 |
| [外部切换控件](http://localhost:5173/examples/carousel.html#example-6) | 给每张轮播图设置名称，再使用 `prev`、`next` 和 `setActiveItem` 通过按钮切换。 |

### 折叠面板 Collapse

[API](api/data.md#collapse) · [HTML](./examples/html/collapse.html) · [Vue](./examples/vue/collapse.vue) · [React](./examples/react/collapse.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [同时展开](http://localhost:5173/examples/collapse.html#example-1) | 给每个折叠项指定唯一的 `name`。用数组保存已展开项的名称，点击一个标题不会影响其他项。 |
| [手风琴](http://localhost:5173/examples/collapse.html#example-2) | 设置 `accordion` 后一次只展开一项。绑定值改为单个名称，点击配送范围会同时收起退换政策。 |
| [自定义展开图标](http://localhost:5173/examples/collapse.html#example-3) | 分别为已收起和已展开的面板设置图标。单击标题后观察箭头方向的变化。 |
| [图标放在左侧](http://localhost:5173/examples/collapse.html#example-4) | 把操作图标移到标题前面，在宽面板中能更快找到当前标题的展开状态。 |
| [阻止展开指定项](http://localhost:5173/examples/collapse.html#example-5) | 在第二个面板上设置 `disabled`，仅允许用户切换第一个面板的内容。 |

### 描述列表 Descriptions

[API](api/data.md#descriptions) · [HTML](./examples/html/descriptions.html) · [Vue](./examples/vue/descriptions.vue) · [React](./examples/react/descriptions.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [单列](http://localhost:5173/examples/descriptions.html#example-1) | 把 `column` 设为 1，每个描述项独占一行。`label` 填写字段名，标签内部放对应的值。 |
| [双列](http://localhost:5173/examples/descriptions.html#example-2) | 设置 `column` 为 2 后，姓名和城市并排显示。`title` 用于说明这组字段属于哪类信息。 |
| [垂直排列标签](http://localhost:5173/examples/descriptions.html#example-3) | 将 `direction` 设为 vertical，内容在标签下方显示，长字段可以使用整列宽度。 |
| [描述列表字号](http://localhost:5173/examples/descriptions.html#example-4) | 两组数据保持相同的列数，通过 `size` 对比紧凑和宽松排版。 |
| [内容中的状态标签](http://localhost:5173/examples/descriptions.html#example-5) | 描述项的默认插槽可直接容纳其他组件，把状态值改成有语义色的标签。 |

### 空状态 Empty

[API](api/data.md#empty) · [HTML](./examples/html/empty.html) · [Vue](./examples/vue/empty.vue) · [React](./examples/react/empty.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [空列表](http://localhost:5173/examples/empty.html#example-1) | 当列表长度为零时，使用 `description` 说明当前没有哪些内容。这里提示用户还没有收藏记录。 |
| [带操作](http://localhost:5173/examples/empty.html#example-2) | 可以在空状态的默认插槽里放入按钮，给用户一个下一步操作。接入项目时为新建按钮绑定业务事件。 |
| [自定义空状态图片](http://localhost:5173/examples/empty.html#example-3) | 把图片放进 `icon` 插槽，在没有列表数据时使用项目自己的插图。 |
| [插图大小](http://localhost:5173/examples/empty.html#example-4) | 通过设置插图组件的 `size` 调整图形尺寸，小空间中可以只保留图标和一行说明。 |

### 图片 Image

[API](api/data.md#image) · [HTML](./examples/html/image.html) · [Vue](./examples/vue/image.vue) · [React](./examples/react/image.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [等比缩放](http://localhost:5173/examples/image.html#example-1) | 给 `src` 传入图片路径，`fit="contain"` 在容器内保留整张图。替换示例图片时记得同时修改 `alt`。 |
| [点击预览](http://localhost:5173/examples/image.html#example-2) | 开启 `preview` 后点击图片查看大图。`fit="cover"` 让缩略图铺满容器，多余边缘可能被裁剪。 |
| [加载失败](http://localhost:5173/examples/image.html#example-3) | 没有可用地址时，在标签内放入替代内容。`alt` 用于说明缺失图片的含义。 |
| [延迟加载](http://localhost:5173/examples/image.html#example-4) | 给首屏下方的图片设置 `lazy`，由浏览器根据图片与可见区域的距离决定何时加载。 |
| [图片适应方式](http://localhost:5173/examples/image.html#example-5) | 两张图使用相同尺寸的画框。contain 保留完整图片，cover 会裁掉边缘以铺满画框。 |
| [通过按钮预览图片](http://localhost:5173/examples/image.html#example-6) | 通过组件引用调用 `openPreview`。点击图片本身不会放大，预览层可以通过 Escape 关闭。 |

### 无限滚动 Infinite Scroll

[API](api/data.md#infinite-scroll) · [HTML](./examples/html/infinite-scroll.html) · [Vue](./examples/vue/infinite-scroll.vue) · [React](./examples/react/infinite-scroll.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [提前加载](http://localhost:5173/examples/infinite-scroll.html#example-1) | `height` 设定滚动区域，`distance` 是距底部触发加载的距离。试着滚到最后 45 像素，实际追加数据需要在加载事件中处理。 |
| [暂停加载](http://localhost:5173/examples/infinite-scroll.html#example-2) | 在等待接口响应或没有下一页时开启 `disabled`。用户仍能上下浏览已有记录，滚动到底部不会再触发加载。 |
| [暂停和继续监听](http://localhost:5173/examples/infinite-scroll.html#example-3) | 切换开关后再把列表滚到底部。暂停时组件不再发出 `load` 事件，已有内容仍可浏览。 |

### 分页 Pagination

[API](api/data.md#pagination) · [HTML](./examples/html/pagination.html) · [Vue](./examples/vue/pagination.vue) · [React](./examples/react/pagination.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [精简](http://localhost:5173/examples/pagination.html#example-1) | 用 `layout` 指定要展示的控件和顺序。这里仅保留上一页、页码和下一页，点击页码可以修改当前页。 |
| [显示总数与跳转](http://localhost:5173/examples/pagination.html#example-2) | 在 `layout` 中添加 `total` 和 `jumper`。输入目标页码并移开焦点，确认当前页已经切换。 |
| [每页数量](http://localhost:5173/examples/pagination.html#example-3) | 把 `sizes` 放进布局可显示每页条数选择器。选择新的每页条数后，当前页会回到第 1 页。 |
| [禁用](http://localhost:5173/examples/pagination.html#example-4) | 设置 `disabled` 可在等待数据时锁定翻页按钮，避免连续切换产生重复请求。 |
| [限制页码数量](http://localhost:5173/examples/pagination.html#example-5) | 总计 50 页。将 `pager-count` 设为 5，点击中间页码查看可见页码如何跟随移动。 |
| [小型分页器](http://localhost:5173/examples/pagination.html#example-6) | 把 `size` 设为 small 并隐藏页码列表，窄栏中只保留总数和前后翻页控件。 |
| [只有一页时隐藏](http://localhost:5173/examples/pagination.html#example-7) | 更改记录数。默认每页 10 条，总数小于或等于 10 时分页器自动隐藏。 |

### 进度条 Progress

[API](api/data.md#progress) · [HTML](./examples/html/progress.html) · [Vue](./examples/vue/progress.vue) · [React](./examples/react/progress.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [成功](http://localhost:5173/examples/progress.html#example-1) | 用 `percentage` 表示完成百分比，范围为 0 到 100。任务完成后将 `status` 设为 `success`。 |
| [警告条纹](http://localhost:5173/examples/progress.html#example-2) | 设置 `striped` 显示条纹，用 `status="warning"` 标记需要注意的进度。数值仍由 `percentage` 单独控制。 |
| [异常](http://localhost:5173/examples/progress.html#example-3) | 任务失败时使用 `status="exception"`。保留失败时的百分比，可以看出任务停在哪个阶段。 |
| [环形](http://localhost:5173/examples/progress.html#example-4) | 将 `type` 设为 `circle`，进度会沿圆周显示。适合在空间有限的统计卡片里展示单个比例。 |
| [仪表盘](http://localhost:5173/examples/progress.html#example-5) | 使用 `type="dashboard"` 留出底部缺口，并用 `color` 调整进度弧的颜色。 |
| [动态进度和自定义颜色](http://localhost:5173/examples/progress.html#example-6) | 拖动滑块改变进度。`percentage` 接收 0 至 100 的数字，进度条跟随同一变量更新。 |
| [流动条纹](http://localhost:5173/examples/progress.html#example-7) | 同时开启 `striped` 和 `striped-flow` 表示任务正在运行。开启系统减少动画后条纹会保持静止。 |
| [未知进度](http://localhost:5173/examples/progress.html#example-8) | 使用 `indeterminate` 表示正在处理但无法预估完成时间。`duration` 控制每轮动画的秒数。 |
| [条内显示百分比](http://localhost:5173/examples/progress.html#example-9) | 适当增加 `stroke-width`，将进度文字放到已完成区域右端，为左右两侧留出空间。 |
| [替换进度文字](http://localhost:5173/examples/progress.html#example-10) | 把完成数量放进默认插槽，进度条依然按百分比绘制。适用于有明确总任务数的场景。 |

### 结果 Result

[API](api/data.md#result) · [HTML](./examples/html/result.html) · [Vue](./examples/vue/result.vue) · [React](./examples/react/result.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [成功](http://localhost:5173/examples/result.html#example-1) | 使用 `icon="success"` 配合 `title` 确认操作完成。可在结果区继续提供查看详情或返回列表的操作。 |
| [警告](http://localhost:5173/examples/result.html#example-2) | 用 `icon="warning"` 标明还需要用户确认，标题应说明哪个步骤尚未完成。 |
| [失败](http://localhost:5173/examples/result.html#example-3) | 用 `icon="error"` 展示失败结果。建议在标题中写清失败的操作，在正文说明如何重试。 |
| [提示](http://localhost:5173/examples/result.html#example-4) | 处理中等中性结果可以使用 `icon="info"`，例如申请已收到，当前正在审核。 |
| [替换图标和操作区](http://localhost:5173/examples/result.html#example-5) | 使用 `icon` 插槽替换结果图形，在 `extra` 插槽中提供跳回说明的入口。 |

### 骨架屏 Skeleton

[API](api/data.md#skeleton) · [HTML](./examples/html/skeleton.html) · [Vue](./examples/vue/skeleton.vue) · [React](./examples/react/skeleton.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [动态骨架](http://localhost:5173/examples/skeleton.html#example-1) | 用 `rows` 预留两行内容，设置 `animated` 开启加载动画。适合在异步请求期间提示页面仍在加载。 |
| [静态骨架](http://localhost:5173/examples/skeleton.html#example-2) | 省略 `animated` 保持占位内容静止。这里通过 `rows` 预留三行正文空间。 |
| [已加载](http://localhost:5173/examples/skeleton.html#example-3) | 数据准备完成后将 `loading` 设为假，骨架屏会让位给标签中已经写好的实际内容。 |
| [自定义占位布局](http://localhost:5173/examples/skeleton.html#example-4) | 把两组行数不同的骨架放到 `template` 插槽中，分别预留标题与摘要的空间。 |
| [切换加载状态](http://localhost:5173/examples/skeleton.html#example-5) | 切换开关改变 `loading`，加载完成时骨架会让位给默认插槽里的真实内容。 |
| [重复列表占位](http://localhost:5173/examples/skeleton.html#example-6) | 给列表的前三行各放一组占位内容，使用相同的行数和间距模拟即将加载的列表。 |

### 表格 Table

[API](api/data.md#table) · [HTML](./examples/html/table.html) · [Vue](./examples/vue/table.vue) · [React](./examples/react/table.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [基础用法](http://localhost:5173/examples/table.html#example-1) | 把每一行记录放进 `data`，在 `columns` 中用 `prop` 指向记录的字段，用 `label` 指定表头。成员列开启了 `sortable`，点击表头试试排序。 |
| [斑马纹与边框](http://localhost:5173/examples/table.html#example-2) | `stripe` 为相邻行使用不同底色，方便横向追踪一行数据。`border` 增加单元格分隔线，两者可以单独设置。 |
| [可勾选行](http://localhost:5173/examples/table.html#example-3) | 在 `columns` 开头加入 `type="selection"` 的列。只选林晓时，表头显示半选。点击表头可以全选，再点一次清空。 |
| [空数据](http://localhost:5173/examples/table.html#example-4) | 当接口返回空数组时仍然保留列标题。用 `empty-text` 写出列表为空的具体含义，避免把暂无任务误解为加载中。 |
| [固定表头与最大高度](http://localhost:5173/examples/table.html#example-5) | 设置 `height` 限制内容区。向下滚动时表头保持在顶部，行数较少时表格按内容收缩。 |
| [单行高亮](http://localhost:5173/examples/table.html#example-6) | 打开 `highlight-current-row` 后，点击任意行，将高亮移到当前部门。 |
| [超长文本提示](http://localhost:5173/examples/table.html#example-7) | 把鼠标移到省略的内容上查看全文。完整显示的单元格不会弹出提示。可用 `tooltip-options` 调整提示位置和延迟。 |
| [序号列](http://localhost:5173/examples/table.html#example-8) | 在列配置最前面插入 `type` 为 index 的列。按人数重新排序后，序号保持连续。 |
| [按关键字筛选](http://localhost:5173/examples/table.html#example-9) | 在输入框中键入部门名或人数。表格直接绑定搜索词，清空输入框即可恢复完整数据。 |
| [格式化单元格](http://localhost:5173/examples/table.html#example-10) | 在列的 `formatter` 中给人数添加单位。点击表头仍然按原始数值排序。 |
| [勾选和排序](http://localhost:5173/examples/table.html#example-11) | 先勾选一行，再点击人数表头切换排序。选择状态会跟随原始数据行，表头复选框显示半选状态。 |
| [从表格外控制排序](http://localhost:5173/examples/table.html#example-12) | 使用表格实例的 `sort` 方法指定字段和方向。点击人数表头也可继续改变排序。 |
| [自定义列模板](http://localhost:5173/examples/table.html#example-13) | 将鼠标移到姓名标签上，查看这一行的姓名和地址。点击 `Edit` 或 `Delete`，下方会显示操作和从 0 开始的行号。两个回调都会在控制台输出行号和行对象，示例保留原始数据。<br>Vue 的每一列都使用 `#default="scope"`。`scope.row` 是当前行，`scope.$index` 是行号。姓名列用气泡的 `#reference` 放置触发标签，用气泡的默认插槽显示详情。 |
| [自定义表头与排序](http://localhost:5173/examples/table.html#example-14) | 成员列的表头显示记录总数。Vue 使用 `#header`，React 传入 `renderHeader`，HTML 绑定 `:render-header`。点击成员表头排序，再点「查看」，观察行号如何随顺序变化。 |
| [展开行与列筛选](http://localhost:5173/examples/table.html#example-15) | 点击「部门」旁的筛选图标，勾选一个或多个部门后点「筛选」。重置可恢复所有行。<br>点击「展开」，在详情里填写备注。开启 `preserve-expanded-content` 后，折叠再展开仍能看到刚才输入的内容。Vue 列的 `#expand` 定义按钮内容，`#default` 定义行详情，`#filter-icon` 可根据面板的打开状态切换图标。 |

### 虚拟化表格 Virtualized Table

[API](api/data.md#table-v2) · [HTML](./examples/html/table-v2.html) · [Vue](./examples/vue/table-v2.vue) · [React](./examples/react/table-v2.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [基础用法](http://localhost:5173/examples/table-v2.html#example-1) | 把每一行记录放进 `data`，在 `columns` 中用 `prop` 指向记录的字段，用 `label` 指定表头。成员列开启了 `sortable`，点击表头试试排序。 |
| [斑马纹与边框](http://localhost:5173/examples/table-v2.html#example-2) | `stripe` 为相邻行使用不同底色，方便横向追踪一行数据。`border` 增加单元格分隔线，两者可以单独设置。 |
| [可勾选行](http://localhost:5173/examples/table-v2.html#example-3) | 在 `columns` 开头加入 `type="selection"` 的列。只选林晓时，表头显示半选。点击表头可以全选，再点一次清空。 |
| [空数据](http://localhost:5173/examples/table-v2.html#example-4) | 当接口返回空数组时仍然保留列标题。用 `empty-text` 写出列表为空的具体含义，避免把暂无任务误解为加载中。 |
| [按关键字筛选](http://localhost:5173/examples/table-v2.html#example-5) | 在输入框中键入部门名或人数。表格直接绑定搜索词，清空输入框即可恢复完整数据。 |
| [格式化单元格](http://localhost:5173/examples/table-v2.html#example-6) | 在列的 `formatter` 中给人数添加单位。点击表头仍然按原始数值排序。 |
| [勾选和排序](http://localhost:5173/examples/table-v2.html#example-7) | 先勾选一行，再点击人数表头切换排序。选择状态会跟随原始数据行，表头复选框显示半选状态。 |
| [随容器改变宽度](http://localhost:5173/examples/table-v2.html#example-8) | 让虚拟表格占满父级宽度。纵向限制视口高度，滚动时按行高替换进入可见区的数据。 |
| [滚动到指定行](http://localhost:5173/examples/table-v2.html#example-9) | 本例采用固定行高。调用 `scrollToRow` 时传入从零开始的下标，直接跳到对应位置。 |
| [从表格外控制排序](http://localhost:5173/examples/table-v2.html#example-10) | 使用表格实例的 `sort` 方法指定字段和方向。点击人数表头也可继续改变排序。 |

### 标签 Tag

[API](api/data.md#tag) · [HTML](./examples/html/tag.html) · [Vue](./examples/vue/tag.vue) · [React](./examples/react/tag.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [语义颜色](http://localhost:5173/examples/tag.html#example-1) | 使用 `type` 选择标签颜色。可以给不同业务状态设置固定的颜色，并在标签中写明具体状态。 |
| [深色与描边](http://localhost:5173/examples/tag.html#example-2) | 设置 `effect="dark"` 得到实心底色，使用 `plain` 得到描边效果。两种外观可配合同一语义类型。 |
| [圆角与关闭](http://localhost:5173/examples/tag.html#example-3) | 给标签添加 `round` 可增大圆角。添加 `closable` 会显示关闭按钮，点击右侧的叉号体验关闭。 |
| [标签尺寸](http://localhost:5173/examples/tag.html#example-4) | 同一状态分别使用三种尺寸，表格中可选小号，筛选栏里可使用默认或大号。 |

### 时间线 Timeline

[API](api/data.md#timeline) · [HTML](./examples/html/timeline.html) · [Vue](./examples/vue/timeline.vue) · [React](./examples/react/timeline.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [时间戳](http://localhost:5173/examples/timeline.html#example-1) | 每条记录使用一个时间线项。把发生时间放进 `timestamp`，再在标签里填写事件内容，按发生顺序排列。 |
| [自定义节点](http://localhost:5173/examples/timeline.html#example-2) | 单独设置每个时间线项的 `color`。下方使用绿色和红色分别标记已完成与待补充的步骤。 |
| [最新记录在前](http://localhost:5173/examples/timeline.html#example-3) | 按时间升序声明节点，添加 `reverse` 只反转视觉上的显示顺序。 |
| [节点中的操作记录](http://localhost:5173/examples/timeline.html#example-4) | 将日期和负责人写在时间戳中，正文使用卡片展示每次修改的具体内容。 |

### 漫游式引导 Tour

[API](api/data.md#tour) · [HTML](./examples/html/tour.html) · [Vue](./examples/vue/tour.vue) · [React](./examples/react/tour.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [单步引导](http://localhost:5173/examples/tour.html#example-1) | 在 `steps` 中传入一个含标题和说明的对象。点击按钮打开引导，完成后可见状态会恢复为关闭。 |
| [多步引导](http://localhost:5173/examples/tour.html#example-2) | 按阅读顺序组织 `steps`。点击下一步查看第二条说明，完成后再次打开可重新体验引导。 |
| [指定引导目标](http://localhost:5173/examples/tour.html#example-3) | 通过目标元素的选择器将提示放在筛选按钮附近。关闭引导后，目标上的高亮随之移除。 |
| [不显示遮罩](http://localhost:5173/examples/tour.html#example-4) | 将 `mask` 设为 false，只显示引导卡片。可直接操作页面其余位置，点完成结束引导。 |
| [自定义遮罩颜色](http://localhost:5173/examples/tour.html#example-5) | 通过 `mask-color` 设置半透明背景。尽量保留页面轮廓，让用户知道当前所处位置。 |

### 树形控件 Tree

[API](api/data.md#tree) · [HTML](./examples/html/tree.html) · [Vue](./examples/vue/tree.vue) · [React](./examples/react/tree.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [基础用法](http://localhost:5173/examples/tree.html#example-1) | 用 `data` 提供节点，每个节点的 `id` 要唯一，子节点放进 `children`。这里配置了 `default-expand-all`，点击产品研发左侧的箭头可以收起整组。 |
| [部分选中](http://localhost:5173/examples/tree.html#example-2) | 开启 `show-checkbox` 后，先勾选设计，产品研发就会显示短横线。再勾选前端，父节点变为全选，已禁用的后端不参与计算。用 `getHalfCheckedKeys()` 可以单独读取半选节点。 |
| [全部选中](http://localhost:5173/examples/tree.html#example-3) | 初始值传入两个父节点的 ID，组件会选中它们下面可用的子节点。取消推广后，市场运营变为半选，再点父级可以恢复全选。 |
| [父子独立](http://localhost:5173/examples/tree.html#example-4) | 给树加上 `check-strictly`，每个复选框就只控制自己。试着取消产品研发，或勾选内容，观察上下级选项如何保持各自的状态。 |
| [过滤节点](http://localhost:5173/examples/tree.html#example-5) | 输入“前端”查看匹配的叶子和它的父级路径。清空搜索词后恢复之前的展开状态。 |
| [指定展开的分支](http://localhost:5173/examples/tree.html#example-6) | 将展开键和勾选键分开配置。默认只展开市场运营，父节点根据子节点勾选结果显示半选。 |
| [禁用指定节点](http://localhost:5173/examples/tree.html#example-7) | 尝试勾选产品研发。后端处于禁用状态，父级的全选和取消操作都会跳过这个节点。 |
| [通过方法更新选中节点](http://localhost:5173/examples/tree.html#example-8) | 用 `setCheckedKeys` 传入叶子键，观察父级的半选标记。传空数组即可取消全部勾选。 |

### 虚拟化树形控件 Virtualized Tree

[API](api/data.md#tree-v2) · [HTML](./examples/html/tree-v2.html) · [Vue](./examples/vue/tree-v2.vue) · [React](./examples/react/tree-v2.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [基础用法](http://localhost:5173/examples/tree-v2.html#example-1) | 用 `data` 提供节点，每个节点的 `id` 要唯一，子节点放进 `children`。这里配置了 `default-expand-all`，点击产品研发左侧的箭头可以收起整组。 |
| [部分选中](http://localhost:5173/examples/tree-v2.html#example-2) | 开启 `show-checkbox` 后，先勾选设计，产品研发就会显示短横线。再勾选前端，父节点变为全选，已禁用的后端不参与计算。用 `getHalfCheckedKeys()` 可以单独读取半选节点。 |
| [全部选中](http://localhost:5173/examples/tree-v2.html#example-3) | 初始值传入两个父节点的 ID，组件会选中它们下面可用的子节点。取消推广后，市场运营变为半选，再点父级可以恢复全选。 |
| [父子独立](http://localhost:5173/examples/tree-v2.html#example-4) | 给树加上 `check-strictly`，每个复选框就只控制自己。试着取消产品研发，或勾选内容，观察上下级选项如何保持各自的状态。 |
| [过滤节点](http://localhost:5173/examples/tree-v2.html#example-5) | 输入“前端”查看匹配的叶子和它的父级路径。清空搜索词后恢复之前的展开状态。 |
| [指定展开的分支](http://localhost:5173/examples/tree-v2.html#example-6) | 将展开键和勾选键分开配置。默认只展开市场运营，父节点根据子节点勾选结果显示半选。 |
| [禁用指定节点](http://localhost:5173/examples/tree-v2.html#example-7) | 尝试勾选产品研发。后端处于禁用状态，父级的全选和取消操作都会跳过这个节点。 |

### 统计 Statistic

[API](api/data.md#statistic) · [HTML](./examples/html/statistic.html) · [Vue](./examples/vue/statistic.vue) · [React](./examples/react/statistic.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [金额](http://localhost:5173/examples/statistic.html#example-1) | 通过 `prefix` 显示货币符号，`precision` 指定保留两位小数。传给 `value` 的仍然是数值。 |
| [百分比](http://localhost:5173/examples/statistic.html#example-2) | 使用 `suffix` 追加百分号。传入 86.2 并设置 1 位精度，显示为 86.2%，无需把单位拼到数据里。 |
| [千分位](http://localhost:5173/examples/statistic.html#example-3) | 为 `value` 传入较大的整数，组件会在展示时进行数字分组。这里的原始访问次数为 100028。 |
| [统计卡片](http://localhost:5173/examples/statistic.html#example-4) | 把指标放进一张卡片中，使用后缀说明单位，底部展示统计时间范围。 |

### 分段控制器 Segmented

[API](api/data.md#segmented) · [HTML](./examples/html/segmented.html) · [Vue](./examples/vue/segmented.vue) · [React](./examples/react/segmented.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [小号](http://localhost:5173/examples/segmented.html#example-1) | 把互斥选项放入 `options`，用 `size="small"` 压缩高度。点击不同的分段会更新当前团队。 |
| [大号](http://localhost:5173/examples/segmented.html#example-2) | 把 `size` 改为 `large` 可以增大点击区域。绑定值仍为单个选项，点击后高亮随之切换。 |
| [禁用](http://localhost:5173/examples/segmented.html#example-3) | 用 `disabled` 阻止用户切换选项。适合仅展示已确定的分组或权限范围。 |
| [垂直选择](http://localhost:5173/examples/segmented.html#example-4) | 将方向设为 vertical，选项按上下顺序排列，适用于窄侧栏。 |
| [自定义选项和禁用项](http://localhost:5173/examples/segmented.html#example-5) | 给选项设置独立的显示名称和保存值。禁用的选项仍然可见，但不能选中。 |
| [撑满容器](http://localhost:5173/examples/segmented.html#example-6) | 开启 `block` 让所有选项平分可用宽度。调整窗口大小可以看到宽度随之改变。 |

<a id="navigation"></a>

## 导航组件

### 固钉 Affix

[API](api/navigation.md#affix) · [HTML](./examples/html/affix.html) · [Vue](./examples/vue/affix.vue) · [React](./examples/react/affix.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [顶部偏移](http://localhost:5173/examples/affix.html#example-1) | 将需要保持可见的按钮放在固钉中。向下滚动，`offset` 为顶部预留 80 像素，吸附范围受父容器边界限制。 |
| [底部偏移](http://localhost:5173/examples/affix.html#example-2) | 设置 `position="bottom"` 后，`offset` 从底部计算。适合在长表单中保留提交操作。 |
| [在滚动容器中固定](http://localhost:5173/examples/affix.html#example-3) | 滚动下面的列表，操作栏会留在容器顶部。滚动外层页面时它会随容器一起离开。 |
| [固定操作栏](http://localhost:5173/examples/affix.html#example-4) | 将多个常用操作放在同一个固钉里。滚动到顶栏下方后，整组操作会一起停留。 |

### 锚点 Anchor

[API](api/navigation.md#anchor) · [HTML](./examples/html/anchor.html) · [Vue](./examples/vue/anchor.vue) · [React](./examples/react/anchor.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [纵向锚点](http://localhost:5173/examples/anchor.html#example-1) | 每个 `options` 选项的值对应页面上的一个元素 ID。点击接口可直接跳到本页 API 表格。 |
| [横向锚点](http://localhost:5173/examples/anchor.html#example-2) | 设置 `direction="horizontal"` 把跳转链接放在同一行。目标仍由选项中的井号和 ID 决定。 |
| [自定义链接文字](http://localhost:5173/examples/anchor.html#example-3) | 通过对象数组把标题和页面锚点分开。点击类型声明或源码，地址片段也会同步变化。 |
| [搭配固钉](http://localhost:5173/examples/anchor.html#example-4) | 给锚点外层加上固钉。滚动时，导航链接会在示例容器的可用范围内保持可见。 |

### 回到顶部 Backtop

[API](api/navigation.md#backtop) · [HTML](./examples/html/backtop.html) · [Vue](./examples/vue/backtop.vue) · [React](./examples/react/backtop.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [滚动 30 像素后显示](http://localhost:5173/examples/backtop.html#example-1) | 在下方列表内向下滚动 30 像素，右下角出现返回按钮。`target` 指向滚动容器，`visibility-height` 决定按钮出现的阈值。点击按钮回到列表顶部。 |
| [滚动 90 像素后显示](http://localhost:5173/examples/backtop.html#example-2) | 在下方列表内向下滚动 90 像素，右下角出现返回按钮。`target` 指向滚动容器，`visibility-height` 决定按钮出现的阈值。点击按钮回到列表顶部。 |
| [自定义返回图标](http://localhost:5173/examples/backtop.html#example-3) | 先在列表内向下滚动，右下方出现返回按钮。点击后只会滚动这一个列表。 |
| [独立的滚动目标](http://localhost:5173/examples/backtop.html#example-4) | 使用独立的目标选择器，向下滚动该区域 50 像素后，在页面右下方出现返回按钮。 |

### 面包屑 Breadcrumb

[API](api/navigation.md#breadcrumb) · [HTML](./examples/html/breadcrumb.html) · [Vue](./examples/vue/breadcrumb.vue) · [React](./examples/react/breadcrumb.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [斜线](http://localhost:5173/examples/breadcrumb.html#example-1) | 把当前页面的上级路径依次传给 `options`，使用 `separator` 在相邻层级之间显示斜线。 |
| [箭头](http://localhost:5173/examples/breadcrumb.html#example-2) | 将 `separator` 换为箭头字符，就能强调从上级到当前页面的方向。路径数据无需改变。 |
| [图标分隔符](http://localhost:5173/examples/breadcrumb.html#example-3) | 使用 `separator-icon` 替代斜线。每一段之间的图标都来自 CSDN 图标库。 |
| [可点击的层级](http://localhost:5173/examples/breadcrumb.html#example-4) | 用子标签为每一级指定不同的链接地址。最后一项只展示当前页面名称。 |

### 下拉菜单 Dropdown

[API](api/navigation.md#dropdown) · [HTML](./examples/html/dropdown.html) · [Vue](./examples/vue/dropdown.vue) · [React](./examples/react/dropdown.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [点击触发](http://localhost:5173/examples/dropdown.html#example-1) | 通过 `label` 设置入口文字，点击打开菜单，再选择成员。显示的菜单文字来自 `label`，结果取自选项的 `value`。 |
| [悬停触发](http://localhost:5173/examples/dropdown.html#example-2) | 把 `trigger` 设为 `hover`，鼠标移到入口上就会展开。移动到菜单项并点击即可选择。 |
| [禁用](http://localhost:5173/examples/dropdown.html#example-3) | 整个操作暂时不可用时设置 `disabled`。点击下方入口不会展开菜单。 |
| [命令与禁用项](http://localhost:5173/examples/dropdown.html#example-4) | 展开菜单选择命令，下面会显示对应的内部值。停用的菜单项无法触发命令。 |
| [用子标签定义菜单](http://localhost:5173/examples/dropdown.html#example-5) | 将常用命令逐项写入默认插槽，使用 `command` 把菜单文字与程序处理的标识分开。 |
| [点击后保持展开](http://localhost:5173/examples/dropdown.html#example-6) | 当 `hide-on-click` 关闭时可连续选择多条命令。点击下拉区域外部收起菜单。 |
| [下拉按钮大小](http://localhost:5173/examples/dropdown.html#example-7) | 使用 `size` 调整触发按钮大小，三份菜单展示相同的候选项。 |

### 菜单 Menu

[API](api/navigation.md#menu) · [HTML](./examples/html/menu.html) · [Vue](./examples/vue/menu.vue) · [React](./examples/react/menu.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [横向导航](http://localhost:5173/examples/menu.html#example-1) | 把 `mode` 设为 `horizontal`，菜单按行排列。点击设置后，当前选项会切换到 `settings`。 |
| [纵向导航](http://localhost:5173/examples/menu.html#example-2) | 默认的纵向排列适合侧边栏。通过初始值 `overview` 选中概览，点击其他选项可切换高亮。 |
| [多级导航](http://localhost:5173/examples/menu.html#example-3) | 有子项的分组可以展开或折叠。点击成员或权限，观察绑定值如何切换到具体菜单。 |
| [禁用菜单项](http://localhost:5173/examples/menu.html#example-4) | 对暂时没有使用权限的入口加上 `disabled`，其余菜单仍可以切换。 |

### 页头 Page Header

[API](api/navigation.md#page-header) · [HTML](./examples/html/page-header.html) · [Vue](./examples/vue/page-header.vue) · [React](./examples/react/page-header.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [自定义返回](http://localhost:5173/examples/page-header.html#example-1) | 在 `title` 中写返回位置，在 `content` 中写当前页面标题。使用时在返回事件中接入应用的路由。 |
| [右侧操作](http://localhost:5173/examples/page-header.html#example-2) | 将保存按钮放进 `extra` 插槽，标题与操作就能分列在页头两侧。保存逻辑由页面绑定。 |
| [自定义返回图标](http://localhost:5173/examples/page-header.html#example-3) | 通过 `icon` 改变返回按钮前的图形，标题文字不受影响。点击按钮会触发 back 事件。 |
| [只显示返回文字](http://localhost:5173/examples/page-header.html#example-4) | 把 `icon` 设为 none，保留可点击的文字。适合空间有限的详情页标题栏。 |
| [配合面包屑](http://localhost:5173/examples/page-header.html#example-5) | 上方的面包屑展示所属层级，下方用页头展示当前记录和局部操作。 |
| [主标题和操作插槽](http://localhost:5173/examples/page-header.html#example-6) | 在默认插槽补充状态，用 `extra` 放置右侧按钮。窄屏下标题和操作会自动换行。 |

### 步骤条 Steps

[API](api/navigation.md#steps) · [HTML](./examples/html/steps.html) · [Vue](./examples/vue/steps.vue) · [React](./examples/react/steps.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [进行中](http://localhost:5173/examples/steps.html#example-1) | `active` 从 0 开始计数。这里传入 1，第一步已经结束，当前处于第二步评审。 |
| [已完成](http://localhost:5173/examples/steps.html#example-2) | 当 `active` 等于步骤总数时，所有步骤均标记为已完成。这里的三个步骤对应数值 3。 |
| [纵向](http://localhost:5173/examples/steps.html#example-3) | 用 `direction="vertical"` 让步骤从上到下排列。`active` 仍然是当前步骤的索引。 |
| [步骤说明](http://localhost:5173/examples/steps.html#example-4) | 在每个 `csdn-step` 上增加说明。`active` 从 0 开始，当前处于第二步。 |
| [动态切换步骤](http://localhost:5173/examples/steps.html#example-5) | 用数字输入框控制当前步骤。达到步骤总数时，所有步骤都显示完成状态。 |
| [为每步指定图标](http://localhost:5173/examples/steps.html#example-6) | 在子步骤上指定不同的图标。已完成步骤显示勾号，其余步骤显示各自的图形。 |

### 标签页 Tabs

[API](api/navigation.md#tabs) · [HTML](./examples/html/tabs.html) · [Vue](./examples/vue/tabs.vue) · [React](./examples/react/tabs.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [线条](http://localhost:5173/examples/tabs.html#example-1) | 给每个面板设置唯一的 `name`，用 `label` 提供页签文字。点击记录后，绑定值变为字符串 `2`。 |
| [卡片](http://localhost:5173/examples/tabs.html#example-2) | 设置 `type="card"` 后用边框突出活动页签。下方初始值为 `1`，因此首先展示详情。 |
| [可关闭](http://localhost:5173/examples/tabs.html#example-3) | 给标签页加上 `closable` 显示关闭操作。点击标题旁的关闭图标，观察对应页签的变化。 |
| [带边框的卡片](http://localhost:5173/examples/tabs.html#example-4) | 将 `type` 设为 border-card，标签和面板共用一条外边框，激活项与正文连接。 |
| [在面板中放置组件](http://localhost:5173/examples/tabs.html#example-5) | 把成员信息放到第一个面板，把权限说明放到第二个面板。每个面板使用自己的名称标识。 |
| [指定首次打开的页签](http://localhost:5173/examples/tabs.html#example-6) | 将绑定值设为记录页的名称，并禁用中间一项。切换时下方显示当前面板名称。 |

<a id="feedback"></a>

## 反馈组件

### 提示 Alert

[API](api/feedback.md#alert) · [HTML](./examples/html/alert.html) · [Vue](./examples/vue/alert.vue) · [React](./examples/react/alert.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [成功](http://localhost:5173/examples/alert.html#example-1) | 使用 `type="success"` 说明操作已完成。添加 `show-icon`，标题旁会显示对应状态的图标。 |
| [提示](http://localhost:5173/examples/alert.html#example-2) | 使用 `type="info"` 在页面内持续展示一般信息。通过 `title` 写明需要用户注意的内容。 |
| [警告](http://localhost:5173/examples/alert.html#example-3) | 用 `type="warning"` 提醒用户检查库存等可能影响后续操作的条件。 |
| [错误](http://localhost:5173/examples/alert.html#example-4) | 设置 `type="error"` 并搭配 `effect="dark"`，使失败提示在页面内更醒目。 |
| [自定义关闭文案](http://localhost:5173/examples/alert.html#example-5) | 通过 `close-text` 将关闭图标改成文字，点击后当前提示从页面中收起。 |
| [文字居中](http://localhost:5173/examples/alert.html#example-6) | 通过 `center` 在横幅中居中显示文字。隐藏关闭按钮后，标题会保持水平居中。 |
| [补充说明](http://localhost:5173/examples/alert.html#example-7) | 标题用来概括当前状态，`description` 补充具体原因与用户可采取的操作。 |
| [同时显示图标和说明](http://localhost:5173/examples/alert.html#example-8) | 开启 `show-icon` 后，图形与语义色共同提示结果，说明行提供后续操作的信息。 |

### 对话框 Dialog

[API](api/feedback.md#dialog) · [HTML](./examples/html/dialog.html) · [Vue](./examples/vue/dialog.vue) · [React](./examples/react/dialog.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [基础对话框](http://localhost:5173/examples/dialog.html#example-1) | 使用布尔值控制显隐，点击按钮将其设为真。`title` 填写标题，`message` 填写要确认的内容，关闭后状态会自动写回。 |
| [输入对话框](http://localhost:5173/examples/dialog.html#example-2) | 添加 `show-input` 后弹窗中会出现输入框。使用 `placeholder` 提示用户需要填写的内容，点击确定完成输入。 |
| [仅确认](http://localhost:5173/examples/dialog.html#example-3) | 只需要告知结果时，把 `show-cancel-button` 设为假。底部仅保留确认操作。 |
| [插入表格](http://localhost:5173/examples/dialog.html#example-4) | 把审批名单放进默认插槽。打开后可以在浮层内查看各部门人数并按人数排序。 |
| [自定义标题栏](http://localhost:5173/examples/dialog.html#example-5) | 使用 `header` 插槽加入状态标签，组件自身的关闭按钮仍然可以使用。 |
| [防止误关](http://localhost:5173/examples/dialog.html#example-6) | 关闭点击遮罩和按 Escape 退出的行为。只能通过面板内的关闭或操作按钮退出。 |
| [拖动标题栏](http://localhost:5173/examples/dialog.html#example-7) | 设置 `draggable` 后，按住标题栏可移动窗口。默认限制在当前视口内，关闭后恢复初始位置。 |
| [垂直居中](http://localhost:5173/examples/dialog.html#example-8) | 启用 `align-center` 让面板在屏幕中央打开。`center` 则控制面板内文字的位置。 |
| [关闭后重置输入](http://localhost:5173/examples/dialog.html#example-9) | 打开后输入文本，再关闭并重新打开。`destroy-on-close` 会销毁内部输入区并重置临时输入。 |
| [居中显示内容](http://localhost:5173/examples/dialog.html#example-10) | 使用 `center` 将标题、正文和底部按钮居中，适合短小的确认信息。 |
| [全屏对话框](http://localhost:5173/examples/dialog.html#example-11) | 启用 `fullscreen` 后面板占满视口。点击关闭按钮或按 Escape 回到示例页面。 |

### 抽屉 Drawer

[API](api/feedback.md#drawer) · [HTML](./examples/html/drawer.html) · [Vue](./examples/vue/drawer.vue) · [React](./examples/react/drawer.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [右侧展开](http://localhost:5173/examples/drawer.html#example-1) | 点击按钮，从右侧打开抽屉。`direction` 设为 `rtl`，`size` 在此方向控制宽度。点击关闭按钮可以收起抽屉。 |
| [左侧展开](http://localhost:5173/examples/drawer.html#example-2) | 点击按钮，从左侧打开抽屉。`direction` 设为 `ltr`，`size` 在此方向控制宽度。点击关闭按钮可以收起抽屉。 |
| [顶部展开](http://localhost:5173/examples/drawer.html#example-3) | 点击按钮，从顶部打开抽屉。`direction` 设为 `ttb`，`size` 在此方向控制高度。点击关闭按钮可以收起抽屉。 |
| [底部展开](http://localhost:5173/examples/drawer.html#example-4) | 点击按钮，从底部打开抽屉。`direction` 设为 `btt`，`size` 在此方向控制高度。点击关闭按钮可以收起抽屉。 |
| [插入表格](http://localhost:5173/examples/drawer.html#example-5) | 把审批名单放进默认插槽。打开后可以在浮层内查看各部门人数并按人数排序。 |
| [自定义标题栏](http://localhost:5173/examples/drawer.html#example-6) | 使用 `header` 插槽加入状态标签，组件自身的关闭按钮仍然可以使用。 |
| [防止误关](http://localhost:5173/examples/drawer.html#example-7) | 关闭点击遮罩和按 Escape 退出的行为。只能通过面板内的关闭或操作按钮退出。 |
| [拖动调整宽度](http://localhost:5173/examples/drawer.html#example-8) | 将鼠标移到抽屉的左边缘，按住并拖动。`min-size` 与 `max-size` 在调整时限制可用范围。 |
| [无标题抽屉](http://localhost:5173/examples/drawer.html#example-9) | 设定空标题，将说明写在正文中。右上角仍然保留关闭按钮。 |

### 加载 Loading

[API](api/feedback.md#loading) · [HTML](./examples/html/loading.html) · [Vue](./examples/vue/loading.vue) · [React](./examples/react/loading.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [加载中](http://localhost:5173/examples/loading.html#example-1) | 把需要等待的区域放入加载组件，设置 `loading` 打开遮罩。使用 `text` 说明当前正在进行的操作。 |
| [加载完成](http://localhost:5173/examples/loading.html#example-2) | 请求结束后把 `loading` 设为假，遮罩消失，区域内原有的内容重新可见。 |
| [手动切换加载](http://localhost:5173/examples/loading.html#example-3) | 开关控制内容区能否交互，加载期间遮罩下的按钮无法点击。 |
| [全屏加载](http://localhost:5173/examples/loading.html#example-4) | 点击后遮罩覆盖整个页面，示例会在 1.5 秒后恢复，避免一直阻止操作。 |

### 消息提示 Message

[API](api/feedback.md#message) · [HTML](./examples/html/message.html) · [Vue](./examples/vue/message.vue) · [React](./examples/react/message.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [成功](http://localhost:5173/examples/message.html#example-1) | 调用服务时传入 `type: "success"`。连续点击可以同时看到多条反馈，关闭一条后，其余内容会自动补位。 |
| [警告](http://localhost:5173/examples/message.html#example-2) | 用 `type="warning"` 提醒用户还有内容未保存。开启 `showClose` 后，可以点击关闭按钮提前收起提示。 |
| [提示](http://localhost:5173/examples/message.html#example-3) | 用 `type="info"` 展示普通动态。鼠标放在浮层上会暂停倒计时，移开后继续。 |
| [错误](http://localhost:5173/examples/message.html#example-4) | 请求失败时设置 `type="error"`，并通过 `message` 说明失败的操作。需要用户手动关闭时，可将 `duration` 改为 `0` 并保留关闭按钮。 |
| [手动关闭](http://localhost:5173/examples/message.html#example-5) | 将 `duration` 设为 0 并提供关闭按钮。消息会一直保留到手动关闭。 |
| [简洁消息](http://localhost:5173/examples/message.html#example-6) | 为提示使用浅色背景和窄边框，保留状态图标，避免大片强调色。 |
| [自定义位置](http://localhost:5173/examples/message.html#example-7) | 用 `placement` 选择六个显示位置。默认在页面顶部居中，同一位置的消息依次排列。 |
| [显示可信 HTML](http://localhost:5173/examples/message.html#example-8) | `message` 默认按纯文本展示。仅对自己编写的固定内容开启 `dangerouslyUseHTMLString`，不要拼接用户输入。 |
| [关闭全部](http://localhost:5173/examples/message.html#example-9) | 调用服务时返回单个实例，调用它的 `close()` 可单独关闭。这里连续打开几条，再用 `closeAll()` 一次关闭同类反馈。 |
| [合并相同消息](http://localhost:5173/examples/message.html#example-10) | 设置 `grouping: true` 后，连续点击会在同一条消息的右上角累计次数，并重新开始计时。 |

### 消息弹出框 Message Box

[API](api/feedback.md#message-box) · [HTML](./examples/html/message-box.html) · [Vue](./examples/vue/message-box.vue) · [React](./examples/react/message-box.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [提示](http://localhost:5173/examples/message-box.html#example-1) | 只需用户阅读时，使用 `message` 显示内容，并将 `show-cancel-button` 设为假，保留一个确认按钮。 |
| [确认](http://localhost:5173/examples/message-box.html#example-2) | 需要用户做决定时，同时保留取消和确定按钮。在确认事件中处理后续操作，取消时保留原数据。 |
| [输入](http://localhost:5173/examples/message-box.html#example-3) | 通过 `show-input` 要求用户填写一段文字。点击按钮后输入名称，确认或取消都能关闭弹窗。 |
| [拖动弹窗](http://localhost:5173/examples/message-box.html#example-4) | 在弹窗上设置 `draggable`，按住标题拖到合适的位置后，再完成确认操作。 |
| [操作图标](http://localhost:5173/examples/message-box.html#example-5) | 通过 `icon` 选择 CSDN Icons 中的图标，`type` 控制操作的语义颜色。 |
| [输入校验](http://localhost:5173/examples/message-box.html#example-6) | 填写 4 至 8 位数字并确认。`input-pattern` 校验输入，校验失败时保留内容，显示 `input-error-message`。 |
| [自定义按钮文案](http://localhost:5173/examples/message-box.html#example-7) | 通过设置确认和取消按钮的文案，让用户在关闭提示前看清两种选择。 |
| [居中确认](http://localhost:5173/examples/message-box.html#example-8) | 将短提示和操作居中排列。关闭后可以重新打开查看初始状态。 |
| [插入富文本内容](http://localhost:5173/examples/message-box.html#example-9) | 用组件插槽传入结构化内容，强调文字与说明可以采用不同颜色。 |

### 通知 Notification

[API](api/feedback.md#notification) · [HTML](./examples/html/notification.html) · [Vue](./examples/vue/notification.vue) · [React](./examples/react/notification.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [成功](http://localhost:5173/examples/notification.html#example-1) | 调用服务时传入 `type: "success"`。连续点击可以同时看到多条反馈，关闭一条后，其余内容会自动补位。 |
| [警告](http://localhost:5173/examples/notification.html#example-2) | 用 `type="warning"` 提醒用户还有内容未保存。开启 `showClose` 后，可以点击关闭按钮提前收起提示。 |
| [提示](http://localhost:5173/examples/notification.html#example-3) | 用 `type="info"` 展示普通动态。鼠标放在浮层上会暂停倒计时，移开后继续。 |
| [错误](http://localhost:5173/examples/notification.html#example-4) | 请求失败时设置 `type="error"`，并通过 `message` 说明失败的操作。需要用户手动关闭时，可将 `duration` 改为 `0` 并保留关闭按钮。 |
| [隐藏关闭按钮](http://localhost:5173/examples/notification.html#example-5) | 适合无需确认的短通知。关闭图标隐藏后，仍应保留合理的自动关闭时间。 |
| [带进度的通知](http://localhost:5173/examples/notification.html#example-6) | 设置 `progress: true`，进度条显示通知自动关闭前的剩余时间。将鼠标移入通知，进度条和计时器都会暂停。 |
| [自定义位置](http://localhost:5173/examples/notification.html#example-7) | 用 `position` 指定通知出现的角落。不同位置的通知各自排列，可以连续点击比较。 |
| [显示可信 HTML](http://localhost:5173/examples/notification.html#example-8) | `message` 默认按纯文本展示。仅对自己编写的固定内容开启 `dangerouslyUseHTMLString`，不要拼接用户输入。 |
| [关闭全部](http://localhost:5173/examples/notification.html#example-9) | 调用服务时返回单个实例，调用它的 `close()` 可单独关闭。这里连续打开几条，再用 `closeAll()` 一次关闭同类反馈。 |
| [调整偏移](http://localhost:5173/examples/notification.html#example-10) | 用 `offset` 在默认间距上增加 80 像素。关闭右上角的其他通知后再试，可以看清顶部间距。 |
| [动态生成正文](http://localhost:5173/examples/notification.html#example-11) | 传入 `message` 函数，在每次打开通知时读取当前时间并返回正文。也可以返回一个新的 DOM 节点。 |
| [分段进度与悬停](http://localhost:5173/examples/notification.html#example-12) | 传入 `progress` 对象设置颜色阈值、粗细和百分比。`pauseOnHover: false` 让鼠标移入时倒计时继续。 |

### 气泡确认框 Popconfirm

[API](api/feedback.md#popconfirm) · [HTML](./examples/html/popconfirm.html) · [Vue](./examples/vue/popconfirm.vue) · [React](./examples/react/popconfirm.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [默认确认](http://localhost:5173/examples/popconfirm.html#example-1) | 把需要确认的操作按钮放在标签内，通过 `title` 写明具体后果。点击移除会先弹出确认框，此示例不会删除数据。 |
| [自定义按钮](http://localhost:5173/examples/popconfirm.html#example-2) | 使用 `confirm-button-text` 和 `cancel-button-text` 给出明确的操作名称。点击保存草稿，在保留与放弃之间选择。 |
| [悬停触发](http://localhost:5173/examples/popconfirm.html#example-3) | 将触发方式改为 hover。移到操作按钮上展开确认层，移入浮层可继续确认或取消。 |
| [附加确认说明](http://localhost:5173/examples/popconfirm.html#example-4) | 把需要确认的对象放在 `content` 插槽内，避免标题过长而看不清操作目标。 |

### 弹出框 Popover

[API](api/feedback.md#popover) · [HTML](./examples/html/popover.html) · [Vue](./examples/vue/popover.vue) · [React](./examples/react/popover.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [悬停触发](http://localhost:5173/examples/popover.html#example-1) | 将鼠标移到按钮上查看补充信息。用 `title` 设置标题，`content` 填写提示正文。 |
| [点击触发](http://localhost:5173/examples/popover.html#example-2) | 将 `trigger` 设为 `click`，`placement` 设为 `bottom`。点击后在下方显示内容，再点击按钮关闭。 |
| [右键浮层](http://localhost:5173/examples/popover.html#example-3) | 在按钮上右键单击打开浮层，`placement` 控制边缘对齐，`auto-close` 在三秒后关闭。 |
| [展示自定义内容](http://localhost:5173/examples/popover.html#example-4) | 在 `content` 插槽中放入标签和团队名，触发元素则使用 `reference` 插槽。 |
| [浮层里的操作](http://localhost:5173/examples/popover.html#example-5) | 让浮层包含可以操作的开关。点击按钮后可以修改通知偏好，再点一次收起浮层。 |

### 文字提示 Tooltip

[API](api/feedback.md#tooltip) · [HTML](./examples/html/tooltip.html) · [Vue](./examples/vue/tooltip.vue) · [React](./examples/react/tooltip.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [上方](http://localhost:5173/examples/tooltip.html#example-1) | 把鼠标放在按钮上，提示会出现在按钮上方。`placement` 设为 `top`，提示文字由 `content` 提供。 |
| [下方](http://localhost:5173/examples/tooltip.html#example-2) | 把鼠标放在按钮上，提示会出现在按钮下方。`placement` 设为 `bottom`，提示文字由 `content` 提供。 |
| [左侧](http://localhost:5173/examples/tooltip.html#example-3) | 把鼠标放在按钮上，提示会出现在按钮左侧。`placement` 设为 `left`，提示文字由 `content` 提供。 |
| [右侧](http://localhost:5173/examples/tooltip.html#example-4) | 把鼠标放在按钮上，提示会出现在按钮右侧。`placement` 设为 `right`，提示文字由 `content` 提供。 |
| [焦点与延迟](http://localhost:5173/examples/tooltip.html#example-5) | 使用 Tab 将焦点移到按钮，等待 300 毫秒后显示提示。焦点移走时关闭。 |
| [多行说明](http://localhost:5173/examples/tooltip.html#example-6) | 标题概括操作，正文进一步解释限制。悬停在按钮上查看提示内容。 |
| [富文本提示](http://localhost:5173/examples/tooltip.html#example-7) | 通过 `content` 插槽展示带图标的文字，让提示的结构直接在模板里可见。 |
| [浅色主题](http://localhost:5173/examples/tooltip.html#example-8) | 将 `effect` 设置为 light，在浅色背景上用边框和阴影区分浮层。 |

<a id="others"></a>

## 其他组件

### 分割线 Divider

[API](api/others.md#divider) · [HTML](./examples/html/divider.html) · [Vue](./examples/vue/divider.vue) · [React](./examples/react/divider.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [左对齐](http://localhost:5173/examples/divider.html#example-1) | 将 `content-position` 设为 `left`，小标题靠近分隔线左端，适合引出下一个小节。 |
| [虚线](http://localhost:5173/examples/divider.html#example-2) | 通过 `border-style="dashed"` 将实线改成虚线。中间的文字可以换成当前分组的说明。 |
| [右对齐](http://localhost:5173/examples/divider.html#example-3) | 使用 `content-position="right"` 把文字放在分隔线右侧，用于标记内容的结束。 |
| [垂直分隔线](http://localhost:5173/examples/divider.html#example-4) | 在同一行的两个链接之间插入分隔线。`direction` 决定使用垂直或水平布局。 |

### 水印 Watermark

[API](api/others.md#watermark) · [HTML](./examples/html/watermark.html) · [Vue](./examples/vue/watermark.vue) · [React](./examples/react/watermark.jsx)

| 示例 | 使用说明 |
| --- | --- |
| [斜向文字](http://localhost:5173/examples/watermark.html#example-1) | 通过 `content` 设置水印文字，`rotate` 控制角度。负数让文字向左倾斜，`gap` 调整横向和纵向间距。 |
| [横向水印](http://localhost:5173/examples/watermark.html#example-2) | 将 `rotate` 设为 0 保持文字水平，使用 `color` 改变水印颜色。水印只覆盖标签包裹的区域。 |
| [多行水印](http://localhost:5173/examples/watermark.html#example-3) | 将组织名称和资料等级分成两行。通过 `height` 给每组文字预留足够的行高。 |
| [图片水印](http://localhost:5173/examples/watermark.html#example-4) | 给 `image` 传入本地图片地址，配合宽高与间距重复显示标志。 |
