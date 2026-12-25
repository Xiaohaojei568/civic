# 全局配置

> 由 `pnpm run docs` 从 `src/docs/api` 和组件目录生成。请修改源数据后重新生成。

[全部 API](README.md) · [开发手册](../DEVELOPMENT.md)

<a id="config-provider"></a>

## 全局配置 Config Provider

[文档示例](../../examples/config-provider.html) · [HTML](../../examples/html/config-provider.html) · [Vue](../../examples/vue/config-provider.vue) · [React](../../examples/react/config-provider.jsx)

### `cv-config-provider` · `CvConfigProvider`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `color` | `string` | `继承` | 子组件主题主色。 |
| `size` | `small \| default \| large` | `default` | 控件尺寸，未指定时继承上层配置。 |
| `disabled` | `boolean` | `false` | 禁用范围内支持该配置的控件。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 接受局部配置的组件。 |
