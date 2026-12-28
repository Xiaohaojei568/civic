# 全局配置

> 由 `pnpm run docs` 从 `docs/data/api` 和组件目录生成。请修改源数据后重新生成。

[全部 API](README.md) · [开发手册](../developer.md)

<a id="config-provider"></a>

## 全局配置 Config Provider

[文档示例](http://localhost:5173/examples/config-provider.html) · [HTML](../examples/html/config-provider.html) · [Vue](../examples/vue/config-provider.vue) · [React](../examples/react/config-provider.jsx)

### `csdn-config-provider` · `CsdnConfigProvider`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `locale` | `string \| Language` | `继承` | 语言标识或语言包。内置 zh-CN 和 en，可用 { name, csdn, weekStart } 覆盖文案和每周起始日。未设置时继承外层。 |
| `color` | `string` | `继承` | 子组件主题主色。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `disabled` | `boolean` | `false` | 禁用范围内支持该配置的控件。 |
| `z-index` | `number` | `—` | 默认浮层层级。 |
| `empty-values` | `unknown[]` | `—` | 选择器和日期等组件视为空值的列表。 |
| `value-on-clear` | `unknown \| (() => unknown)` | `—` | 清空时的值或取值函数。 |
| `button` | `{ type?, plain?, text?, round?, dashed?, autoInsertSpace? }` | `—` | 按钮样式。 |
| `link` | `{ type?, underline? }` | `—` | 链接颜色与下划线。 |
| `card` | `{ shadow?: 'always' \| 'hover' \| 'never' }` | `—` | 卡片阴影。 |
| `dialog` | `{ alignCenter?, draggable?, overflow?, transition? }` | `—` | 对话框居中、拖动、越界与过渡效果。 |
| `table` | `{ showOverflowTooltip?, tooltipFormatter?, tooltipEffect?, tooltipOptions? }` | `—` | 单元格提示。格式化函数接收 row、column、cellValue 组成的对象。 |
| `message` | `{ duration?, placement?, offset?, showClose? }` | `—` | 内部 csdn-message 的显示时长、位置、偏移和关闭按钮。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 接受局部配置的组件。Vue 默认插槽通过 { config } 获取当前配置。 |
