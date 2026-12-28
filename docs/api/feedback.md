# 反馈组件

> 由 `pnpm run docs` 从 `docs/data/api` 和组件目录生成。请修改源数据后重新生成。

[全部 API](README.md) · [开发手册](../developer.md)

<a id="alert"></a>

## 提示 Alert

[文档示例](http://localhost:5173/examples/alert.html) · [HTML](../examples/html/alert.html) · [Vue](../examples/vue/alert.vue) · [React](../examples/react/alert.jsx)

### `csdn-alert` · `CsdnAlert`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | `—` | 标题。 |
| `type` | `primary \| info \| success \| warning \| error` | `info` | 反馈类型。 |
| `description` | `string` | `—` | 详细说明。 |
| `effect` | `light \| dark` | `light` | 背景深浅。 |
| `center` | `boolean` | `false` | 内容居中。 |
| `show-icon` | `boolean` | `false` | 显示状态图标。 |
| `closable` | `boolean` | `true` | 显示关闭按钮。 |
| `close-text` | `string` | `—` | 以自定义文字替代关闭图标。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `close` | `MouseEvent` | 返回点击关闭按钮的原始事件。可调用 preventDefault() 保持显示。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 自定义说明，优先于 description。 |
| `title` | 自定义标题。 |
| `icon` | 开启 show-icon 后替换状态图标。 |

<a id="dialog"></a>

## 对话框 Dialog

[文档示例](http://localhost:5173/examples/dialog.html) · [HTML](../examples/html/dialog.html) · [Vue](../examples/vue/dialog.vue) · [React](../examples/react/dialog.jsx)

### `csdn-dialog` · `CsdnDialog`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `boolean` | `false` | 控制开关，支持 v-model:visible。 |
| `open` | `boolean` | `false` | 是否打开。JS 设置 .open 时调用 show 或 close。 |
| `visible` | `boolean` | `false` | 与 open 等效的可见性属性。 |
| `title` | `string` | `空字符串` | 标题。 |
| `aria-label` | `string` | `—` | 弹层的无障碍名称，未设置时读取 title。 |
| `center` | `boolean` | `false` | 标题和底部操作栏居中。 |
| `modal` | `boolean` | `true` | 显示背景遮罩。 |
| `modal-penetrable` | `boolean` | `false` | modal 为 false 时允许交互穿过背景。 |
| `lock-scroll` | `boolean` | `true` | 打开期间锁定页面滚动。 |
| `open-delay` | `number` | `0` | 打开延时，单位毫秒。 |
| `close-delay` | `number` | `0` | 关闭延时，单位毫秒。 |
| `z-index` | `number` | `2000` | 非模态弹窗的定位层级。 |
| `destroy-on-close` | `boolean` | `false` | 首次打开时创建面板内容，关闭后销毁并重置内置输入。外部传入的插槽节点由调用方管理。 |
| `append-to-body` | `boolean` | `false` | 打开时把弹层挂载到 document.body，关闭后放回原位置。 |
| `append-to` | `string \| HTMLElement` | `—` | 指定挂载容器，优先于 append-to-body。可传选择器，也可用 JS 属性 appendTo 传入元素。 |
| `custom-class` | `string` | `—` | 对话框元素的附加类名。 |
| `transition` | `string \| object` | `—` | 传入过渡名称，none 关闭动画。对象可设 name、enterActiveClass、leaveActiveClass 和 duration。duration 可传毫秒数或 { enter, leave }。 |
| `before-close` | `(done: (cancel?: boolean) => void) => void` | `—` | 调用 done() 继续关闭，done(true) 取消。可返回 Promise，等待期间忽略重复关闭请求。直接更新绑定值会跳过拦截，组件卸载后旧回调失效。 |
| `close-icon` | `string` | `close` | 关闭图标。 |
| `header-aria-level` | `number` | `2` | 标题的无障碍层级。 |
| `modal-class` | `string` | `—` | 面板或对应区域的附加类名。 |
| `header-class` | `string` | `—` | 面板或对应区域的附加类名。 |
| `body-class` | `string` | `—` | 面板或对应区域的附加类名。 |
| `footer-class` | `string` | `—` | 面板或对应区域的附加类名。 |
| `draggable` | `boolean` | `false` | 拖动标题栏移动面板。 |
| `overflow` | `boolean` | `false` | 允许拖到窗口之外。 |
| `align-center` | `boolean` | `false` | 垂直居中。 |
| `top` | `string` | `15vh` | 顶部距离。 |
| `show-confirm-button` | `boolean` | `true` | 显示确认按钮。 |
| `confirm-button-disabled` | `boolean` | `false` | 禁用确认操作，同时阻止输入框按 Enter 提交。实例上可设置 confirmButtonDisabled。 |
| `confirm-button-type` | `string` | `—` | 按钮类型。 |
| `confirm-button-class` | `string` | `—` | 按钮类名。 |
| `confirm-button-loading-icon` | `string` | `loading` | 异步操作时的图标名。 |
| `confirm-button-loading` | `boolean` | `false` | 显示加载图标并禁用该按钮。可在 beforeClose 中通过实例设置。 |
| `cancel-button-type` | `string` | `—` | 按钮类型。 |
| `cancel-button-class` | `string` | `—` | 按钮类名。 |
| `cancel-button-loading-icon` | `string` | `loading` | 异步操作时的图标名。 |
| `cancel-button-loading` | `boolean` | `false` | 显示加载图标并禁用该按钮。可在 beforeClose 中通过实例设置。 |
| `fullscreen` | `boolean` | `false` | 弹窗铺满视口。 |
| `message` | `string` | `—` | 未传默认插槽时显示的消息。 |
| `width` | `number \| string` | `50%` | 弹层宽度，数字按像素处理。 |
| `show-close` | `boolean` | `true` | 显示右上角关闭按钮。 |
| `close-on-click-modal` | `boolean` | `true` | 点击遮罩执行取消。 |
| `close-on-press-escape` | `boolean` | `true` | Escape 只作用于最上层，关闭此选项不会将按键传给下层弹窗。 |
| `show-input` | `boolean` | `false` | 显示输入框。 |
| `placeholder` | `string` | `—` | 输入提示。 |
| `show-cancel-button` | `boolean` | `true` | 显示取消按钮。 |
| `confirm-button-text` | `string` | `确定` | 确认按钮文字。 |
| `cancel-button-text` | `string` | `取消` | 取消按钮文字。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `boolean` | 回写可见性。 |
| `open` | `boolean` | 面板打开前。 |
| `open-auto-focus` | `—` | 打开时优先聚焦插槽中带 autofocus 的元素，随后触发。 |
| `opened` | `—` | 弹层进入动画结束后触发。 |
| `close-auto-focus` | `—` | 尝试将焦点还给打开弹层前的元素后触发。 |
| `closed` | `string` | 关闭完成后触发，返回关闭原因。 |
| `before-close` | `string` | 通过组件请求关闭时触发，可 preventDefault() 阻止。 |
| `close-error` | `unknown` | 异步 beforeClose 拒绝时保留弹窗，event.detail 为失败原因，可再次尝试关闭。 |
| `confirm` | `string` | 点击确认，返回输入文本，可阻止关闭。 |
| `cancel` | `string` | 取消操作，返回输入文本，可阻止关闭。 |
| `close` | `string` | 关闭原因，如 close、cancel 或 confirm。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `show()` | `void` | 打开弹层。 |
| `close(action?)` | `void` | 请求关闭，默认原因为 close。 |
| `handleClose()` | `void` | 通过关闭拦截器请求关闭。 |
| `resetPosition()` | `void` | 还原拖动前的位置。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 自定义消息内容。 |
| `header` | 自定义标题。Vue 作用域参数包含 close、titleId 和 titleClass，可将 titleId 绑定到自定义标题。 |
| `title` | 标题备用插槽，header 优先。 |
| `footer` | 替换整个底部操作栏。 |

<a id="drawer"></a>

## 抽屉 Drawer

[文档示例](http://localhost:5173/examples/drawer.html) · [HTML](../examples/html/drawer.html) · [Vue](../examples/vue/drawer.vue) · [React](../examples/react/drawer.jsx)

### `csdn-drawer` · `CsdnDrawer`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `boolean` | `false` | 控制开关，支持 v-model:visible。 |
| `open` | `boolean` | `false` | 是否打开。JS 设置 .open 时调用 show 或 close。 |
| `visible` | `boolean` | `false` | 与 open 等效的可见性属性。 |
| `title` | `string` | `空字符串` | 标题。 |
| `aria-label` | `string` | `—` | 弹层的无障碍名称，未设置时读取 title。 |
| `center` | `boolean` | `false` | 标题和底部操作栏居中。 |
| `modal` | `boolean` | `true` | 显示背景遮罩。 |
| `modal-penetrable` | `boolean` | `false` | modal 为 false 时允许交互穿过背景。 |
| `lock-scroll` | `boolean` | `true` | 打开期间锁定页面滚动。 |
| `open-delay` | `number` | `0` | 打开延时，单位毫秒。 |
| `close-delay` | `number` | `0` | 关闭延时，单位毫秒。 |
| `z-index` | `number` | `2000` | 非模态弹窗的定位层级。 |
| `destroy-on-close` | `boolean` | `false` | 首次打开时创建面板内容，关闭后销毁并重置内置输入。外部传入的插槽节点由调用方管理。 |
| `append-to-body` | `boolean` | `false` | 打开时把弹层挂载到 document.body，关闭后放回原位置。 |
| `append-to` | `string \| HTMLElement` | `—` | 指定挂载容器，优先于 append-to-body。可传选择器，也可用 JS 属性 appendTo 传入元素。 |
| `custom-class` | `string` | `—` | 对话框元素的附加类名。 |
| `transition` | `string \| object` | `—` | 传入过渡名称，none 关闭动画。对象可设 name、enterActiveClass、leaveActiveClass 和 duration。duration 可传毫秒数或 { enter, leave }。 |
| `before-close` | `(done: (cancel?: boolean) => void) => void` | `—` | 调用 done() 继续关闭，done(true) 取消。可返回 Promise，等待期间忽略重复关闭请求。直接更新绑定值会跳过拦截，组件卸载后旧回调失效。 |
| `close-icon` | `string` | `close` | 关闭图标。 |
| `header-aria-level` | `number` | `2` | 标题的无障碍层级。 |
| `modal-class` | `string` | `—` | 面板或对应区域的附加类名。 |
| `header-class` | `string` | `—` | 面板或对应区域的附加类名。 |
| `body-class` | `string` | `—` | 面板或对应区域的附加类名。 |
| `footer-class` | `string` | `—` | 面板或对应区域的附加类名。 |
| `with-header` | `boolean` | `true` | 显示标题和关闭按钮。 |
| `resizable` | `boolean \| { minSize?, maxSize? }` | `false` | 拖动边缘或聚焦手柄后按方向键调整尺寸。Home 和 End 跳到边界，Shift 加快步进。对象内的范围优先于单独属性。 |
| `min-size` | `number \| string` | `4px` | 最小尺寸，支持像素和视口百分比。 |
| `max-size` | `number \| string` | `100%` | 最大尺寸，支持像素和视口百分比。 |
| `show-confirm-button` | `boolean` | `true` | 显示确认按钮。 |
| `confirm-button-disabled` | `boolean` | `false` | 禁用确认操作，同时阻止输入框按 Enter 提交。实例上可设置 confirmButtonDisabled。 |
| `confirm-button-type` | `string` | `—` | 按钮类型。 |
| `confirm-button-class` | `string` | `—` | 按钮类名。 |
| `confirm-button-loading-icon` | `string` | `loading` | 异步操作时的图标名。 |
| `confirm-button-loading` | `boolean` | `false` | 显示加载图标并禁用该按钮。可在 beforeClose 中通过实例设置。 |
| `cancel-button-type` | `string` | `—` | 按钮类型。 |
| `cancel-button-class` | `string` | `—` | 按钮类名。 |
| `cancel-button-loading-icon` | `string` | `loading` | 异步操作时的图标名。 |
| `cancel-button-loading` | `boolean` | `false` | 显示加载图标并禁用该按钮。可在 beforeClose 中通过实例设置。 |
| `message` | `string` | `—` | 未传默认插槽时显示的消息。 |
| `width` | `number \| string` | `取 size` | 弹层宽度，数字按像素处理。 |
| `size` | `number \| string` | `30%` | 抽屉宽度或纵向抽屉高度。支持像素和视口百分比。 |
| `direction` | `rtl \| ltr \| ttb \| btt` | `rtl` | 依次从右、左、上、下展开。 |
| `show-close` | `boolean` | `true` | 显示右上角关闭按钮。 |
| `close-on-click-modal` | `boolean` | `true` | 点击遮罩执行取消。 |
| `close-on-press-escape` | `boolean` | `true` | Escape 只作用于最上层，关闭此选项不会将按键传给下层弹窗。 |
| `show-input` | `boolean` | `false` | 显示输入框。 |
| `placeholder` | `string` | `—` | 输入提示。 |
| `show-cancel-button` | `boolean` | `true` | 显示取消按钮。 |
| `confirm-button-text` | `string` | `确定` | 确认按钮文字。 |
| `cancel-button-text` | `string` | `取消` | 取消按钮文字。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `boolean` | 回写可见性。 |
| `open` | `boolean` | 面板打开前。 |
| `open-auto-focus` | `—` | 打开时优先聚焦插槽中带 autofocus 的元素，随后触发。 |
| `opened` | `—` | 弹层进入动画结束后触发。 |
| `close-auto-focus` | `—` | 尝试将焦点还给打开弹层前的元素后触发。 |
| `closed` | `string` | 关闭完成后触发，返回关闭原因。 |
| `resize-start` | `number` | 原生事件的 detail 为尺寸像素值，sourceEvent 为指针或键盘事件。Vue 回调接收 (event, size)，React 通过 event.detail 读取尺寸。 |
| `resize` | `number` | 原生事件的 detail 为尺寸像素值，sourceEvent 为指针或键盘事件。Vue 回调接收 (event, size)，React 通过 event.detail 读取尺寸。 |
| `resize-end` | `number` | 原生事件的 detail 为尺寸像素值，sourceEvent 为指针或键盘事件。Vue 回调接收 (event, size)，React 通过 event.detail 读取尺寸。 |
| `before-close` | `string` | 通过组件请求关闭时触发，可 preventDefault() 阻止。 |
| `close-error` | `unknown` | 异步 beforeClose 拒绝时保留弹窗，event.detail 为失败原因，可再次尝试关闭。 |
| `confirm` | `string` | 点击确认，返回输入文本，可阻止关闭。 |
| `cancel` | `string` | 取消操作，返回输入文本，可阻止关闭。 |
| `close` | `string` | 关闭原因，如 close、cancel 或 confirm。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `show()` | `void` | 打开弹层。 |
| `close(action?)` | `void` | 请求关闭，默认原因为 close。 |
| `handleClose()` | `void` | 通过关闭拦截器请求关闭。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 自定义消息内容。 |
| `header` | 自定义标题。Vue 作用域参数包含 close、titleId 和 titleClass，可将 titleId 绑定到自定义标题。 |
| `title` | 标题备用插槽，header 优先。 |
| `footer` | 替换整个底部操作栏。 |

<a id="loading"></a>

## 加载 Loading

[文档示例](http://localhost:5173/examples/loading.html) · [HTML](../examples/html/loading.html) · [Vue](../examples/vue/loading.vue) · [React](../examples/react/loading.jsx)

### `csdn-loading` · `CsdnLoading`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `boolean` | `true` | 是否显示遮罩，调用 close() 时回写。 |
| `loading` | `boolean` | `true` | 是否加载中。设置为 false 显示原内容。 |
| `text` | `string` | `加载中` | 加载提示。 |
| `fullscreen` | `boolean` | `false` | 让遮罩覆盖整个窗口。 |
| `lock` | `boolean` | `false` | 锁定背景滚动。 |
| `background` | `string` | `—` | 遮罩背景色。 |
| `custom-class` | `string` | `—` | 自定义类名。 |
| `spinner` | `string` | `—` | 自定义旋转图标名称。 |
| `svg` | `string` | `—` | 传入 SVG 几何图形片段，支持 path、circle、ellipse、line、rect、polygon、polyline。事件、脚本和外部资源会被忽略。 |
| `svg-view-box` | `string` | `0 0 50 50` | 图形坐标系，服务选项名为 svgViewBox。 |
| `v-loading` | `boolean` | `—` | 给容器添加遮罩。HTML 使用项目的脚本绑定，Vue 从 csdn-ui/vue 导入 vLoading。支持 .body、.fullscreen 和 .lock 修饰符。 |
| `element-loading-text` | `string` | `—` | 在使用 v-loading 的容器上设置遮罩的 text 属性。 |
| `element-loading-spinner` | `string` | `—` | 在使用 v-loading 的容器上设置遮罩的 spinner 属性。 |
| `element-loading-svg` | `string` | `—` | 在使用 v-loading 的容器上设置遮罩的 svg 属性。 |
| `element-loading-svg-view-box` | `string` | `—` | 在使用 v-loading 的容器上设置遮罩的 svg-view-box 属性。 |
| `element-loading-background` | `string` | `—` | 在使用 v-loading 的容器上设置遮罩的 background 属性。 |
| `element-loading-custom-class` | `string` | `—` | 在使用 v-loading 的容器上设置遮罩的 custom-class 属性。 |
| `target` | `string \| HTMLElement` | `document.body` | 服务作用的元素。 |
| `body` | `boolean` | `false` | 服务遮罩挂到 body，跟随目标移动。 |
| `beforeClose` | `() => boolean \| void` | `—` | 服务关闭前返回 false 可阻止关闭。 |
| `closed` | `() => void` | `—` | 服务释放后执行。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `boolean` | 回写可见性。 |
| `close` | `—` | 关闭时触发。 |
| `before-close` | `—` | 可阻止关闭。 |
| `closed` | `—` | 遮罩已关闭。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `close()` | `void` | 关闭加载遮罩。 |
| `setText(text)` | `void` | 更新加载提示，可传入字符串或 DOM 节点。 |
| `loading(options?)` | `csdn-loading` | 创建加载遮罩。未指定目标时默认全屏，并复用现有全屏实例。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 加载时暂时禁止交互的内容。 |
| `spinner` | 替换加载动画。 |

<a id="message"></a>

## 消息提示 Message

[文档示例](http://localhost:5173/examples/message.html) · [HTML](../examples/html/message.html) · [Vue](../examples/vue/message.vue) · [React](../examples/react/message.jsx)

### `csdn-message` · `CsdnMessage`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `boolean` | `未绑定时显示` | 控制一个浮层，关闭后可再次设为 true。多次调用服务可同时打开多个实例。 |
| `title` | `string` | `—` | 标题。 |
| `message` | `string \| Node \| (() => string \| Node)` | `—` | 字符串可以直接写在标签上，节点和函数通过 JS 属性或服务传递。支持默认插槽。 |
| `type` | `primary \| info \| success \| warning \| error` | `info` | 控制状态颜色和默认图标。 |
| `duration` | `number` | `3000` | 自动关闭时间，单位毫秒。0 表示手动关闭。 |
| `show-close` | `boolean` | `false` | 显示关闭按钮。 |
| `pause-on-hover` | `boolean` | `true` | 悬停时暂停，移出后按剩余时间继续。 |
| `placement` | `top \| bottom \| top-left \| top-right \| bottom-left \| bottom-right` | `top` | 顶部、底部居中或四角。 |
| `plain` | `boolean` | `false` | 使用白底或深色主题的面板底色。 |
| `grouping` | `boolean` | `false` | 服务选项。合并同一容器和位置的相同文本、同一个节点或同一个渲染函数。合并后更新类型、重复次数并重新计时。 |
| `repeat-num` | `number` | `1` | 右上角合并次数，超过 1 时显示。 |
| `offset` | `number` | `16` | 与视口边缘的最小距离。多条消息之间至少保留 16px，offset 不会逐条累加。 |
| `icon` | `string` | `—` | 状态图标名称。服务也可传 DOM 节点。 |
| `close-icon` | `string` | `close` | 关闭图标名称。服务也可传 DOM 节点。 |
| `custom-class` | `string` | `—` | 为面板增加类名。服务同时为宿主加类，可用 ::part(panel) 修改样式。 |
| `z-index` | `number` | `0` | 定位层级，0 使用默认值。浏览器顶层浮层按打开顺序排列。 |
| `dangerously-use-html-string` | `boolean` | `false` | 仅可信的固定字符串可启用 HTML 解析，绝不能传入未清理的用户内容。 |
| `appendTo` | `string \| HTMLElement` | `document.body` | 服务选项。指定宿主挂载的选择器或元素，不改变视口定位。 |
| `onClose` | `(instance) => void` | `—` | 服务选项。关闭时执行一次。 |
| `onClick` | `(event: MouseEvent) => void` | `—` | 服务选项。点击正文时触发，点击关闭图标不触发。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `update:modelValue` | `boolean` | 回写可见性。 |
| `close` | `—` | 关闭时触发。 |
| `click` | `MouseEvent` | 点击浮层正文。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `close()` | `void` | 关闭当前实例并清理计时器，服务创建的实例会移出 DOM。 |
| `message(textOrOptions)` | `csdn-message` | 传入字符串或选项对象，服务选项使用驼峰名称，例如 showClose 和 customClass。 |
| `message.primary(textOrOptions)` | `csdn-message` | 直接打开 primary 类型的浮层。 |
| `message.info(textOrOptions)` | `csdn-message` | 直接打开 info 类型的浮层。 |
| `message.success(textOrOptions)` | `csdn-message` | 直接打开 success 类型的浮层。 |
| `message.warning(textOrOptions)` | `csdn-message` | 直接打开 warning 类型的浮层。 |
| `message.error(textOrOptions)` | `csdn-message` | 直接打开 error 类型的浮层。 |
| `message.closeAll(type?)` | `void` | 关闭此类浮层，传入 type 可只关闭指定状态。 |
| `message.closeAllByPlacement(placement)` | `void` | 关闭指定位置的所有消息，其他位置的消息保持显示。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 自定义消息内容。 |
| `icon` | 替代状态图标。 |
| `close-icon` | 替代关闭图标。 |

<a id="message-box"></a>

## 消息弹出框 Message Box

[文档示例](http://localhost:5173/examples/message-box.html) · [HTML](../examples/html/message-box.html) · [Vue](../examples/vue/message-box.vue) · [React](../examples/react/message-box.jsx)

### `csdn-message-box` · `CsdnMessageBox`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `boolean` | `false` | 控制开关，支持 v-model:visible。 |
| `open` | `boolean` | `false` | 是否打开。JS 设置 .open 时调用 show 或 close。 |
| `visible` | `boolean` | `false` | 与 open 等效的可见性属性。 |
| `title` | `string` | `提示` | 标题。 |
| `aria-label` | `string` | `—` | 弹层的无障碍名称，未设置时读取 title。 |
| `center` | `boolean` | `false` | 标题、正文和操作居中。 |
| `modal` | `boolean` | `true` | 显示背景遮罩。 |
| `modal-penetrable` | `boolean` | `false` | modal 为 false 时允许交互穿过背景。 |
| `lock-scroll` | `boolean` | `true` | 打开期间锁定页面滚动。 |
| `open-delay` | `number` | `0` | 打开延时，单位毫秒。 |
| `close-delay` | `number` | `0` | 关闭延时，单位毫秒。 |
| `z-index` | `number` | `2000` | 非模态弹窗的定位层级。 |
| `destroy-on-close` | `boolean` | `false` | 首次打开时创建面板内容，关闭后销毁并重置内置输入。外部传入的插槽节点由调用方管理。 |
| `before-close` | `(action, instance, done) => void` | `—` | 调用 done() 继续关闭，done(true) 取消。可返回 Promise，等待期间忽略重复关闭请求。直接更新绑定值会跳过拦截，组件卸载后旧回调失效。 |
| `close-icon` | `string` | `close` | 关闭图标。 |
| `header-aria-level` | `number` | `2` | 标题的无障碍层级。 |
| `modal-class` | `string` | `—` | 面板或对应区域的附加类名。 |
| `header-class` | `string` | `—` | 面板或对应区域的附加类名。 |
| `body-class` | `string` | `—` | 面板或对应区域的附加类名。 |
| `footer-class` | `string` | `—` | 面板或对应区域的附加类名。 |
| `draggable` | `boolean` | `false` | 拖动标题栏移动面板。 |
| `overflow` | `boolean` | `false` | 允许拖到窗口之外。 |
| `align-center` | `boolean` | `false` | 垂直居中。 |
| `top` | `string` | `15vh` | 顶部距离。 |
| `type` | `primary \| info \| success \| warning \| error` | `info` | 反馈类型。 |
| `icon` | `string` | `—` | 正文图标。 |
| `custom-class` | `string` | `—` | 附加面板类名。 |
| `customStyle` | `CSSStyleDeclaration` | `—` | 服务选项，传入行内样式对象。 |
| `autofocus` | `boolean` | `true` | 打开时聚焦输入框。 |
| `round-button` | `boolean` | `false` | 圆角操作按钮。 |
| `button-size` | `string` | `default` | 操作按钮尺寸。 |
| `distinguish-cancel-and-close` | `boolean` | `false` | 服务区分 cancel 与 close 结果。 |
| `close-on-hash-change` | `boolean` | `true` | URL 哈希改变时关闭。 |
| `dangerously-use-html-string` | `boolean` | `false` | 仅可用于受信任的固定 HTML 正文。 |
| `appendTo` | `string \| HTMLElement` | `document.body` | 服务挂载容器。 |
| `callback` | `(action, instance) => void` | `—` | 服务关闭后的动作回调。 |
| `input-type` | `string` | `text` | 输入框类型。设置为 textarea 时支持多行输入，回车换行，点击确定提交。 |
| `input-placeholder` | `string` | `—` | 输入占位文字。 |
| `input-value` | `string` | `—` | 输入初始值。 |
| `input-pattern` | `RegExp \| string` | `—` | 提交前需要匹配的正则表达式。 |
| `input-validator` | `(value) => string \| boolean` | `—` | 返回错误文案或 false 阻止确认。 |
| `input-error-message` | `string` | `—` | 校验失败提示。 |
| `show-confirm-button` | `boolean` | `true` | 显示确认按钮。 |
| `confirm-button-disabled` | `boolean` | `false` | 禁用确认操作，同时阻止输入框按 Enter 提交。实例上可设置 confirmButtonDisabled。 |
| `confirm-button-type` | `string` | `—` | 按钮类型。 |
| `confirm-button-class` | `string` | `—` | 按钮类名。 |
| `confirm-button-loading-icon` | `string` | `loading` | 异步操作时的图标名。 |
| `confirm-button-loading` | `boolean` | `false` | 显示加载图标并禁用该按钮。可在 beforeClose 中通过实例设置。 |
| `cancel-button-type` | `string` | `—` | 按钮类型。 |
| `cancel-button-class` | `string` | `—` | 按钮类名。 |
| `cancel-button-loading-icon` | `string` | `loading` | 异步操作时的图标名。 |
| `cancel-button-loading` | `boolean` | `false` | 显示加载图标并禁用该按钮。可在 beforeClose 中通过实例设置。 |
| `fullscreen` | `boolean` | `false` | 弹窗铺满视口。 |
| `message` | `string` | `—` | 未传默认插槽时显示的消息。 |
| `width` | `number \| string` | `420px` | 弹层宽度，数字按像素处理。 |
| `show-close` | `boolean` | `true` | 显示右上角关闭按钮。 |
| `close-on-click-modal` | `boolean` | `true` | 点击遮罩执行取消。 |
| `close-on-press-escape` | `boolean` | `true` | Escape 只作用于最上层，关闭此选项不会将按键传给下层弹窗。 |
| `show-input` | `boolean` | `false` | 显示输入框。 |
| `placeholder` | `string` | `—` | 输入提示。 |
| `show-cancel-button` | `boolean` | `true` | 显示取消按钮。 |
| `confirm-button-text` | `string` | `确定` | 确认按钮文字。 |
| `cancel-button-text` | `string` | `取消` | 取消按钮文字。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `boolean` | 回写可见性。 |
| `open` | `boolean` | 面板打开前。 |
| `open-auto-focus` | `—` | 打开时优先聚焦插槽中带 autofocus 的元素，随后触发。 |
| `opened` | `—` | 弹层进入动画结束后触发。 |
| `close-auto-focus` | `—` | 尝试将焦点还给打开弹层前的元素后触发。 |
| `closed` | `string` | 关闭完成后触发，返回关闭原因。 |
| `before-close` | `string` | 通过组件请求关闭时触发，可 preventDefault() 阻止。 |
| `close-error` | `unknown` | 异步 beforeClose 拒绝时保留弹窗，event.detail 为失败原因，可再次尝试关闭。 |
| `confirm` | `string` | 点击确认，返回输入文本，可阻止关闭。 |
| `cancel` | `string` | 取消操作，返回输入文本，可阻止关闭。 |
| `close` | `string` | 关闭原因，如 close、cancel 或 confirm。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `show()` | `void` | 打开弹层。 |
| `close(action?)` | `void` | 请求关闭，默认原因为 close。 |
| `handleClose()` | `void` | 通过关闭拦截器请求关闭。 |
| `resetPosition()` | `void` | 还原拖动前的位置。 |
| `messageBox(text, title?, mode?)` | `Promise<boolean \| string>` | 模块导出。mode 为 alert、confirm（默认）或 prompt。确认返回 true 或输入文本，取消返回 false。 |
| `messageBox.alert / confirm / prompt` | `Promise` | 传入正文、标题与配置。确认时返回 confirm 或 { value, action }，取消时捕获 cancel 或 close。 |
| `messageBox.close()` | `void` | 关闭服务创建的弹窗。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 自定义消息内容。 |
| `header` | 替换标题文字，保留右上角关闭按钮。 |
| `title` | 标题备用插槽，header 优先。 |
| `footer` | 替换整个底部操作栏。 |

<a id="notification"></a>

## 通知 Notification

[文档示例](http://localhost:5173/examples/notification.html) · [HTML](../examples/html/notification.html) · [Vue](../examples/vue/notification.vue) · [React](../examples/react/notification.jsx)

### `csdn-notification` · `CsdnNotification`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `boolean` | `未绑定时显示` | 控制一个浮层，关闭后可再次设为 true。多次调用服务可同时打开多个实例。 |
| `title` | `string` | `—` | 标题。 |
| `message` | `string \| Node \| (() => string \| Node)` | `—` | 字符串可以直接写在标签上，节点和函数通过 JS 属性或服务传递。支持默认插槽。 |
| `type` | `primary \| info \| success \| warning \| error` | `无` | 控制状态颜色和默认图标。 |
| `duration` | `number` | `4500` | 自动关闭时间，单位毫秒。0 表示手动关闭。按 Delete 或 Backspace 暂停计时，按其他键继续，Esc 关闭。 |
| `show-close` | `boolean` | `true` | 显示关闭按钮。 |
| `pause-on-hover` | `boolean` | `true` | 悬停时暂停，移出后按剩余时间继续。 |
| `position` | `top-right \| top-left \| bottom-right \| bottom-left` | `top-right` | 固定在视口的指定角落。 |
| `progress` | `boolean \| NoticeProgress` | `false` | 显示关闭倒计时。可配置 color（颜色、分段数组或函数）、strokeWidth、showText、format、striped 和 status。duration 为 0 时不显示。 |
| `offset` | `number` | `0` | 在默认 16px 间距上增加的偏移量。 |
| `icon` | `string` | `—` | 状态图标名称。服务也可传 DOM 节点。 |
| `close-icon` | `string` | `close` | 关闭图标名称。服务也可传 DOM 节点。 |
| `custom-class` | `string` | `—` | 为面板增加类名。服务同时为宿主加类，可用 ::part(panel) 修改样式。 |
| `z-index` | `number` | `0` | 定位层级，0 使用默认值。浏览器顶层浮层按打开顺序排列。 |
| `dangerously-use-html-string` | `boolean` | `false` | 仅可信的固定字符串可启用 HTML 解析，绝不能传入未清理的用户内容。 |
| `appendTo` | `string \| HTMLElement` | `document.body` | 服务选项。指定宿主挂载的选择器或元素，不改变视口定位。 |
| `onClose` | `(instance) => void` | `—` | 服务选项。关闭时执行一次。 |
| `onClick` | `(event: MouseEvent) => void` | `—` | 服务选项。点击正文时触发，点击关闭图标不触发。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `update:modelValue` | `boolean` | 回写可见性。 |
| `close` | `—` | 关闭时触发。 |
| `click` | `MouseEvent` | 点击浮层正文。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `close()` | `void` | 关闭当前实例并清理计时器，服务创建的实例会移出 DOM。 |
| `notify(textOrOptions)` | `csdn-notification` | 传入字符串或选项对象，服务选项使用驼峰名称，例如 showClose 和 customClass。 |
| `notify.primary(textOrOptions)` | `csdn-notification` | 直接打开 primary 类型的浮层。 |
| `notify.info(textOrOptions)` | `csdn-notification` | 直接打开 info 类型的浮层。 |
| `notify.success(textOrOptions)` | `csdn-notification` | 直接打开 success 类型的浮层。 |
| `notify.warning(textOrOptions)` | `csdn-notification` | 直接打开 warning 类型的浮层。 |
| `notify.error(textOrOptions)` | `csdn-notification` | 直接打开 error 类型的浮层。 |
| `notify.closeAll(type?)` | `void` | 关闭此类浮层，传入 type 可只关闭指定状态。 |
| `notify.updateOffsets(position?)` | `void` | 重新测量指定角落的通知高度，按 16px 间距排列。默认更新右上角 top-right。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 自定义消息内容。 |
| `icon` | 替代状态图标。 |
| `close-icon` | 替代关闭图标。 |

<a id="popconfirm"></a>

## 气泡确认框 Popconfirm

[文档示例](http://localhost:5173/examples/popconfirm.html) · [HTML](../examples/html/popconfirm.html) · [Vue](../examples/vue/popconfirm.vue) · [React](../examples/react/popconfirm.jsx)

### `csdn-popconfirm` · `CsdnPopconfirm`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `boolean` | `false` | 浮层是否显示，也可写 v-model:visible。 |
| `v-model:visible` | `boolean` | `false` | 双向绑定浮层可见性。单向控制可用 :visible，JS 属性为 popupVisible。 |
| `title` | `string` | `—` | 标题。 |
| `content` | `string` | `—` | 浮层内容。 |
| `trigger` | `hover \| click \| focus \| contextmenu \| string[]` | `click` | 触发方式。 |
| `placement` | `top \| bottom \| left \| right，可加 -start / -end` | `top` | 相对触发元素的位置。空间不足时尝试反向。 |
| `fallback-placements` | `string[]` | `—` | 首选方向放不下时尝试的方向。 |
| `trigger-keys` | `string[]` | `Enter, Space, NumpadEnter` | 切换浮层的键盘按键。 |
| `offset` | `number` | `Tooltip 12，其他 9` | 距触发器的像素数。 |
| `width` | `string` | `Tooltip 自适应，其他 150` | 内容宽度，数字表示像素。 |
| `show-arrow` | `boolean` | `true` | 显示指向触发器的箭头。 |
| `arrow-offset` | `number` | `5` | 箭头距面板边缘的额外留白。 |
| `virtual-triggering` | `boolean` | `false` | 允许将组件外的元素用作触发器。 |
| `virtual-ref` | `HTMLElement \| { getBoundingClientRect, contextElement? }` | `—` | 开启虚拟触发后，通过 .virtualRef 指定参照对象。更换时自动解除旧事件。 |
| `focus-on-target` | `boolean` | `false` | 悬停时将焦点移到触发元素。 |
| `persistent` | `boolean` | `false` | 隐藏后保留面板 DOM。 |
| `teleported` | `boolean` | `true` | 浏览器支持时，将面板展示在顶层。 |
| `append-to` | `string \| HTMLElement` | `—` | 指定浮层内容挂载容器。可传 CSS 选择器或元素。teleported 为 false 时留在组件内，关闭时归还插槽节点。 |
| `popper-options` | `object` | `—` | 支持 placement 和 modifiers。offset 用 [横向偏移, 距离]，flip 可设置 enabled 和 fallbackPlacements，preventOverflow 与 arrow 可设置 padding。定位后调用 onFirstUpdate({ placement, elements })。 |
| `transition` | `string` | `—` | none 关闭动画，zoom 使用缩放，fade 使用淡入淡出。 |
| `popper-class` | `string` | `—` | 面板的附加类名。 |
| `popper-style` | `string \| object` | `—` | 面板的行内 CSS 或驼峰样式对象。 |
| `aria-label` | `string` | `—` | 浮层的无障碍名称。 |
| `raw-content` | `boolean` | `false` | 将可信的固定 content 解析为 HTML，不可用于未经处理的输入。 |
| `enterable` | `boolean` | `true` | 鼠标可进入浮层。 |
| `show-after` | `number` | `0` | 延时显示的毫秒数。 |
| `hide-after` | `number` | `200` | 延时隐藏的毫秒数。 |
| `auto-close` | `number` | `0` | 显示后自动关闭的毫秒数，0 不自动关闭。 |
| `effect` | `light \| dark` | `Tooltip 为 dark，其余为 light` | 浮层主题。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |
| `confirm-button-text` | `string` | `确定` | 确认按钮文字。 |
| `cancel-button-text` | `string` | `取消` | 取消按钮文字。 |
| `icon` | `string` | `warning` | 确认图标。 |
| `icon-color` | `string` | `—` | 图标颜色。 |
| `hide-icon` | `boolean` | `false` | 隐藏图标。 |
| `confirm-button-type` | `string` | `primary` | 确认按钮类型。 |
| `cancel-button-type` | `string` | `text` | 取消按钮类型。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `before-show` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `before-enter` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `after-enter` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `before-hide` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `before-leave` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `after-leave` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `show` | `—` | 浮层展开。 |
| `hide` | `—` | 浮层隐藏。 |
| `confirm` | `—` | 确认操作。 |
| `cancel` | `—` | 取消操作。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `show(event?)` | `void` | 跳过显示延迟打开，传入的事件作为触发原因。 |
| `hide(event?)` | `void` | 跳过收起延迟关闭。 |
| `onOpen(event?)` | `void` | 打开浮层，与 show 相同。 |
| `onClose(event?)` | `void` | 关闭浮层，与 hide 相同。 |
| `focus(options?)` | `void` | 将焦点移到触发元素。 |
| `focusContent(options?)` | `void` | 打开浮层并聚焦内容区域。按 Escape 返回触发元素。 |
| `updatePopper()` | `void` | 重新定位。 |
| `isFocusInsideContent()` | `boolean` | 检查内容是否有焦点。 |
| `popperRef` | `HTMLElement \| null` | 获取浮层元素。 |
| `contentRef` | `HTMLElement \| null` | 获取浮层内容容器。 |

| 插槽 | 说明 |
| --- | --- |
| `actions` | 自定义底部按钮。Vue 通过 #actions="{ confirm, cancel }" 将两个回调绑定到按钮的点击事件。 |
| `默认` | 未指定 reference 时作为触发元素。Popover 指定 reference 后作为正文。 |
| `reference` | 触发元素。 |
| `content` | 替代 content 属性的复杂内容。 |

<a id="popover"></a>

## 弹出框 Popover

[文档示例](http://localhost:5173/examples/popover.html) · [HTML](../examples/html/popover.html) · [Vue](../examples/vue/popover.vue) · [React](../examples/react/popover.jsx)

### `csdn-popover` · `CsdnPopover`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `boolean` | `false` | 浮层是否显示，也可写 v-model:visible。 |
| `v-model:visible` | `boolean` | `false` | 单向传入可见状态时仅由外部控制，点击和悬停不会自动更改。需要自动触发和回写时使用 v-model:visible。 |
| `title` | `string` | `—` | 标题。 |
| `content` | `string` | `—` | 浮层内容。 |
| `trigger` | `hover \| click \| focus \| contextmenu \| string[]` | `hover` | 触发方式。 |
| `placement` | `top \| bottom \| left \| right，可加 -start / -end` | `bottom` | 相对触发元素的位置。空间不足时尝试反向。 |
| `fallback-placements` | `string[]` | `—` | 首选方向放不下时尝试的方向。 |
| `trigger-keys` | `string[]` | `Enter, Space, NumpadEnter` | 切换浮层的键盘按键。 |
| `offset` | `number` | `Tooltip 12，其他 9` | 距触发器的像素数。 |
| `width` | `string` | `Tooltip 自适应，其他 150` | 内容宽度，数字表示像素。 |
| `show-arrow` | `boolean` | `true` | 显示指向触发器的箭头。 |
| `arrow-offset` | `number` | `5` | 箭头距面板边缘的额外留白。 |
| `virtual-triggering` | `boolean` | `false` | 允许将组件外的元素用作触发器。 |
| `virtual-ref` | `HTMLElement \| { getBoundingClientRect, contextElement? }` | `—` | 开启虚拟触发后，通过 .virtualRef 指定参照对象。更换时自动解除旧事件。 |
| `focus-on-target` | `boolean` | `false` | 悬停时将焦点移到触发元素。 |
| `persistent` | `boolean` | `true` | 隐藏后保留面板 DOM。 |
| `tabindex` | `string` | `0` | 内容区域的键盘焦点顺序。 |
| `teleported` | `boolean` | `true` | 浏览器支持时，将面板展示在顶层。 |
| `append-to` | `string \| HTMLElement` | `—` | 指定浮层内容挂载容器。可传 CSS 选择器或元素。teleported 为 false 时留在组件内，关闭时归还插槽节点。 |
| `popper-options` | `object` | `—` | 支持 placement 和 modifiers。offset 用 [横向偏移, 距离]，flip 可设置 enabled 和 fallbackPlacements，preventOverflow 与 arrow 可设置 padding。定位后调用 onFirstUpdate({ placement, elements })。 |
| `transition` | `string` | `—` | none 关闭动画，zoom 使用缩放，fade 使用淡入淡出。 |
| `popper-class` | `string` | `—` | 面板的附加类名。 |
| `popper-style` | `string \| object` | `—` | 面板的行内 CSS 或驼峰样式对象。 |
| `aria-label` | `string` | `—` | 浮层的无障碍名称。 |
| `raw-content` | `boolean` | `false` | 将可信的固定 content 解析为 HTML，不可用于未经处理的输入。 |
| `enterable` | `boolean` | `true` | 鼠标可进入浮层。 |
| `show-after` | `number` | `0` | 延时显示的毫秒数。 |
| `hide-after` | `number` | `200` | 延时隐藏的毫秒数。 |
| `auto-close` | `number` | `0` | 显示后自动关闭的毫秒数，0 不自动关闭。 |
| `effect` | `light \| dark` | `Tooltip 为 dark，其余为 light` | 浮层主题。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `before-show` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `before-enter` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `after-enter` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `before-hide` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `before-leave` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `after-leave` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `show` | `—` | 浮层展开。 |
| `hide` | `—` | 浮层隐藏。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `show(event?)` | `void` | 跳过显示延迟打开，传入的事件作为触发原因。 |
| `hide(event?)` | `void` | 跳过收起延迟关闭。 |
| `onOpen(event?)` | `void` | 打开浮层，与 show 相同。 |
| `onClose(event?)` | `void` | 关闭浮层，与 hide 相同。 |
| `focus(options?)` | `void` | 将焦点移到触发元素。 |
| `focusContent(options?)` | `void` | 打开浮层并聚焦内容区域。按 Escape 返回触发元素。 |
| `updatePopper()` | `void` | 重新定位。 |
| `isFocusInsideContent()` | `boolean` | 检查内容是否有焦点。 |
| `popperRef` | `HTMLElement \| null` | 获取浮层元素。 |
| `contentRef` | `HTMLElement \| null` | 获取浮层内容容器。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 未指定 reference 时作为触发元素。Popover 指定 reference 后作为正文。 |
| `reference` | 触发元素。 |
| `content` | 替代 content 属性的复杂内容。 |

<a id="tooltip"></a>

## 文字提示 Tooltip

[文档示例](http://localhost:5173/examples/tooltip.html) · [HTML](../examples/html/tooltip.html) · [Vue](../examples/vue/tooltip.vue) · [React](../examples/react/tooltip.jsx)

### `csdn-tooltip` · `CsdnTooltip`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model` | `boolean` | `false` | 浮层是否显示，也可写 v-model:visible。 |
| `v-model:visible` | `boolean` | `false` | 单向传入可见状态时仅由外部控制，点击和悬停不会自动更改。需要自动触发和回写时使用 v-model:visible。 |
| `title` | `string` | `—` | 标题。 |
| `content` | `string` | `—` | 浮层内容。 |
| `trigger` | `hover \| click \| focus \| contextmenu \| string[]` | `hover` | 触发方式。 |
| `placement` | `top \| bottom \| left \| right，可加 -start / -end` | `bottom` | 相对触发元素的位置。空间不足时尝试反向。 |
| `fallback-placements` | `string[]` | `—` | 首选方向放不下时尝试的方向。 |
| `trigger-keys` | `string[]` | `Enter, Space, NumpadEnter` | 切换浮层的键盘按键。 |
| `offset` | `number` | `Tooltip 12，其他 9` | 距触发器的像素数。 |
| `width` | `string` | `Tooltip 自适应，其他 150` | 内容宽度，数字表示像素。 |
| `show-arrow` | `boolean` | `true` | 显示指向触发器的箭头。 |
| `arrow-offset` | `number` | `5` | 箭头距面板边缘的额外留白。 |
| `virtual-triggering` | `boolean` | `false` | 允许将组件外的元素用作触发器。 |
| `virtual-ref` | `HTMLElement \| { getBoundingClientRect, contextElement? }` | `—` | 开启虚拟触发后，通过 .virtualRef 指定参照对象。更换时自动解除旧事件。 |
| `focus-on-target` | `boolean` | `false` | 悬停时将焦点移到触发元素。 |
| `persistent` | `boolean` | `false` | 隐藏后保留面板 DOM。 |
| `teleported` | `boolean` | `true` | 浏览器支持时，将面板展示在顶层。 |
| `append-to` | `string \| HTMLElement` | `—` | 指定浮层内容挂载容器。可传 CSS 选择器或元素。teleported 为 false 时留在组件内，关闭时归还插槽节点。 |
| `popper-options` | `object` | `—` | 支持 placement 和 modifiers。offset 用 [横向偏移, 距离]，flip 可设置 enabled 和 fallbackPlacements，preventOverflow 与 arrow 可设置 padding。定位后调用 onFirstUpdate({ placement, elements })。 |
| `transition` | `string` | `—` | none 关闭动画，zoom 使用缩放，fade 使用淡入淡出。 |
| `popper-class` | `string` | `—` | 面板的附加类名。 |
| `popper-style` | `string \| object` | `—` | 面板的行内 CSS 或驼峰样式对象。 |
| `aria-label` | `string` | `—` | 浮层的无障碍名称。 |
| `raw-content` | `boolean` | `false` | 将可信的固定 content 解析为 HTML，不可用于未经处理的输入。 |
| `enterable` | `boolean` | `true` | 鼠标可进入浮层。 |
| `show-after` | `number` | `0` | 延时显示的毫秒数。 |
| `hide-after` | `number` | `200` | 延时隐藏的毫秒数。 |
| `auto-close` | `number` | `0` | 显示后自动关闭的毫秒数，0 不自动关闭。 |
| `effect` | `light \| dark` | `Tooltip 为 dark，其余为 light` | 浮层主题。 |
| `disabled` | `boolean` | `false` | 禁用交互，默认继承上层配置。 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `visible-change` | `boolean` | 浮层显示或隐藏。 |
| `before-show` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `before-enter` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `after-enter` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `before-hide` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `before-leave` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `after-leave` | `—` | 浮层显示或隐藏前后的生命周期。 |
| `show` | `—` | 浮层展开。 |
| `hide` | `—` | 浮层隐藏。 |

| 方法 | 返回值 | 说明 |
| --- | --- | --- |
| `show(event?)` | `void` | 跳过显示延迟打开，传入的事件作为触发原因。 |
| `hide(event?)` | `void` | 跳过收起延迟关闭。 |
| `onOpen(event?)` | `void` | 打开浮层，与 show 相同。 |
| `onClose(event?)` | `void` | 关闭浮层，与 hide 相同。 |
| `focus(options?)` | `void` | 将焦点移到触发元素。 |
| `focusContent(options?)` | `void` | 打开浮层并聚焦内容区域。按 Escape 返回触发元素。 |
| `updatePopper()` | `void` | 重新定位。 |
| `isFocusInsideContent()` | `boolean` | 检查内容是否有焦点。 |
| `popperRef` | `HTMLElement \| null` | 获取浮层元素。 |
| `contentRef` | `HTMLElement \| null` | 获取浮层内容容器。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 未指定 reference 时作为触发元素。Popover 指定 reference 后作为正文。 |
| `reference` | 触发元素。 |
| `content` | 替代 content 属性的复杂内容。 |
