# 其他组件

> 由 `pnpm run docs` 从 `src/docs/api` 和组件目录生成。请修改源数据后重新生成。

[全部 API](README.md) · [开发手册](../DEVELOPMENT.md)

<a id="divider"></a>

## 分割线 Divider

[文档示例](../../examples/divider.html) · [HTML](../../examples/html/divider.html) · [Vue](../../examples/vue/divider.vue) · [React](../../examples/react/divider.jsx)

### `cv-divider` · `CvDivider`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `direction` | `horizontal \| vertical` | `horizontal` | 排列方向。 |
| `content-position` | `left \| center \| right` | `center` | 水平线中说明文字的位置。 |
| `border-style` | `string` | `solid` | CSS 线型。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 水平分割线的说明。 |

<a id="watermark"></a>

## 水印 Watermark

[文档示例](../../examples/watermark.html) · [HTML](../../examples/html/watermark.html) · [Vue](../../examples/vue/watermark.vue) · [React](../../examples/react/watermark.jsx)

### `cv-watermark` · `CvWatermark`

| 属性 | 类型 / 可选值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `image` | `string` | `—` | 使用图片地址替代文字。 |
| `content` | `string \| string[]` | `Civic UI` | 水印文本，数组分行。 |
| `z-index` | `number` | `2` | 水印层级。 |
| `offset` | `[number,number]` | `[0,0]` | 水平和垂直偏移量。 |
| `font` | `object` | `—` | 支持 color、fontSize、fontFamily、fontWeight、fontStyle、fontGap 和 textAlign。 |
| `rotate` | `number` | `-22` | 旋转角度。 |
| `gap` | `[number, number]` | `[80, 50]` | 横纵间隔，单位 px。 |
| `width` | `number` | `105` | 水印单元宽度，单位 px。 |
| `height` | `number` | `35` | 水印单元高度，单位 px。 |
| `color` | `string` | `currentColor` | 文字颜色。 |

| 插槽 | 说明 |
| --- | --- |
| `默认` | 被水印覆盖的内容。 |
