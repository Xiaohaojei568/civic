# CSDN UI

CSDN UI 是一套基于 Web Components 的浏览器端组件库。它提供表单、表格、树形控件、导航、弹窗和图标，支持原生 HTML、Vue 3 和 React 19。组件自带 TypeScript 类型声明。

[安装](#安装) · [第一个按钮](#显示第一个按钮) · [按需与全量引入](#按需与全量引入) · [快速上手](#快速上手) · [常见问题](#常见问题)

## 安装

**直接在浏览器里试用**　将下面的代码保存为 `index.html`，联网后双击打开。浏览器会从 UNPKG 加载按钮和默认主题，无需安装 Node.js。

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>CSDN UI</title>
    <script type="module" src="https://unpkg.com/csdn-ui@0.1.2/components/button.js"></script>
  </head>
  <body>
    <csdn-button type="primary">保存</csdn-button>
  </body>
</html>
```

这个示例按需加载按钮。要注册全部原生组件，将脚本地址换成 `https://unpkg.com/csdn-ui@0.1.2/index.js`。

**在项目中安装**　在应用根目录执行一次安装命令，HTML、Vue 和 React 项目都用同一个包。

```sh
npm install csdn-ui
```

也可以使用 `pnpm add csdn-ui` 或 `yarn add csdn-ui`。包内含共享的组件实现和两个框架适配器。原生网页无需安装框架。Vue 项目使用已有的 Vue 3.5 或更高的 3.x 版本，React 项目使用已有的 React 19 和 React DOM 19。

## 显示第一个按钮

原生 HTML 使用 `csdn-` 前缀的标签，例如 `<csdn-button>`。Vue 和 React 使用对应的组件名 `CsdnButton`。组件首次注册时自动加载默认主题，全量和按需引入都无需手动导入 CSS。

**原生 HTML** · Vite 项目的 `index.html`

```html
<csdn-button type="primary">保存</csdn-button>
<script type="module">
  import "csdn-ui/components/button";
</script>
```

**Vue** · `src/App.vue`

```vue
<script setup>
import { CsdnButton } from "csdn-ui/vue";
</script>

<template>
  <CsdnButton type="primary">保存</CsdnButton>
</template>
```

**React** · `src/App.jsx`

```jsx
import { CsdnButton } from "csdn-ui/react";

export default function App() {
  return <CsdnButton type="primary">保存</CsdnButton>;
}
```

## 按需与全量引入

| 项目环境 | 按需引入按钮 | 全量引入 |
| --- | --- | --- |
| [原生 HTML](#原生-html) | `import "csdn-ui/components/button"` | `import "csdn-ui"` |
| [Vue 3](#vue-3) | `import { CsdnButton } from "csdn-ui/vue"` | `import CsdnUI from "csdn-ui/vue"` |
| [React 19](#react-19) | `import { CsdnButton } from "csdn-ui/react"` | `import CsdnUI from "csdn-ui/react"` |

Vue 全量引入后，先执行 `app.use(CsdnUI)` 再挂载应用。React 全量引入后使用 `<CsdnUI.CsdnButton>保存</CsdnUI.CsdnButton>`。

支持 Tree Shaking 的构建工具可以从具名导入中移除未使用的组件。也可以直接指定组件路径，例如 `import { CsdnButton } from "csdn-ui/vue/button"` 或 `import { CsdnButton } from "csdn-ui/react/button"`。

## 快速上手

下面三个示例实现同一个部门查询页面。选择与你的项目对应的一段即可。输入“测试”后，表格只显示测试部门的 24 人。点击输入框中的清空按钮，恢复全部数据。

### 原生 HTML

将以下内容保存为 Vite 项目的 `index.html`，用开发服务器打开。入口模块会注册 `csdn-` 标签。原生事件监听器通过 `event.detail` 读取输入值。

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>部门查询</title>
  </head>
  <body>
    <csdn-input id="search" placeholder="部门或人数" clearable></csdn-input>
    <csdn-table id="departments"></csdn-table>
    <script type="module">
      import "csdn-ui";

      const search = document.querySelector("#search");
      const table = document.querySelector("#departments");
      table.columns = [
        { prop: "name", label: "部门" },
        { prop: "count", label: "人数" }
      ];
      table.data = [
        { name: "开发", count: 35 },
        { name: "测试", count: 24 }
      ];
      search.addEventListener("input", (event) => {
        table.setAttribute("filter-text", event.detail);
      });
    </script>
  </body>
</html>
```

**按需使用**　将 `import "csdn-ui";` 换成以下两行。

```js
import "csdn-ui/components/input";
import "csdn-ui/components/table";
```

**静态网站接入**　没有构建工具时，从 `node_modules/csdn-ui/` 复制 `index.js` 和整个 `core/` 目录到网站的 `/csdn-ui/`，保留目录结构。通过 HTTP 服务打开页面。

- 全量引入时，把上例脚本中的导入换成 `import "/csdn-ui/index.js";`。
- 按需引入时，另复制 `components/` 目录，再使用 `import "/csdn-ui/components/input.js";` 和 `import "/csdn-ui/components/table.js";`。

### Vue 3

**按需引入**　将以下内容放入 `src/App.vue`。使用 `v-model` 接收输入值，通过 `:filter-text` 把关键词传给表格。

```vue
<script setup>
import { ref } from "vue";
import { CsdnInput, CsdnTable } from "csdn-ui/vue";

const keyword = ref("");
const columns = [
  { prop: "name", label: "部门" },
  { prop: "count", label: "人数" }
];
const rows = [
  { name: "开发", count: 35 },
  { name: "测试", count: 24 }
];
</script>

<template>
  <CsdnInput v-model="keyword" placeholder="部门或人数" clearable />
  <CsdnTable :data="rows" :columns="columns" :filter-text="keyword" />
</template>
```

**全量引入**　在 `src/main.js` 中安装插件。上面的 `App.vue` 只保留 `ref` 的导入，模板保持不变。

```js
import { createApp } from "vue";
import CsdnUI from "csdn-ui/vue";
import App from "./App.vue";

const app = createApp(App);
app.use(CsdnUI);
app.mount("#app");
```

### React 19

**按需引入**　将以下内容放入 `src/App.jsx`。使用 `value` 和 `onValueChange` 管理输入值，组件属性使用驼峰命名。

```jsx
import { useState } from "react";
import { CsdnInput, CsdnTable } from "csdn-ui/react";

const columns = [
  { prop: "name", label: "部门" },
  { prop: "count", label: "人数" }
];
const rows = [
  { name: "开发", count: 35 },
  { name: "测试", count: 24 }
];

export default function App() {
  const [keyword, setKeyword] = useState("");
  return (
    <>
      <CsdnInput value={keyword} onValueChange={setKeyword}
        placeholder="部门或人数" clearable />
      <CsdnTable data={rows} columns={columns} filterText={keyword} />
    </>
  );
}
```

**全量引入**　默认导入后可以通过 `CsdnUI.组件名` 使用组件。React 无需注册插件。

```jsx
import CsdnUI from "csdn-ui/react";

export default function App() {
  return <CsdnUI.CsdnButton type="primary">保存</CsdnUI.CsdnButton>;
}
```

## 常用接口速查

| 需求 | 原生 HTML / JavaScript | Vue | React |
| --- | --- | --- | --- |
| 监听输入 | `input` 事件的 `event.detail` | `v-model="text"` | `value={text} onValueChange={setText}` |
| 传入选项 | `select.options = items` | `:options="items"` | `options={items}` |
| 传入表格数据 | `table.data = rows` | `:data="rows"` | `data={rows}` |
| 自定义表格列 | 在列元素上设置 `cellRenderer` | 在 `CsdnTableColumn` 内写 `#default="{ row, $index }"` | 为 `CsdnTableColumn` 传入 `renderCell` |
| 读取表格选中行 | `selection-change` 的 `event.detail` | `@selection-change="rows => selected = rows"` | `onSelectionChange={e => setSelected(e.detail)}` |
| 修改按钮外观 | `type="primary"` | `type="primary"` | `type="primary"` |
| 提交表单 | `native-type="submit"` | `native-type="submit"` | `nativeType="submit"` |
| 调用输入框方法 | `input.focus()` | `inputRef.value.focus()` | `inputRef.current.focus()` |

原生标签使用完整的起止标签，例如 `<csdn-input></csdn-input>`。数组和对象建议直接赋给元素属性，更新时传入新数组。按钮默认的原生类型为 `button`。

### 自定义表格单元格

Vue 项目可以在列中直接组合组件。下面的操作列没有绑定字段，点击按钮时通过作用域插槽读取当前行。

```vue
<script setup>
import { CsdnButton, CsdnTable, CsdnTableColumn, CsdnTag } from "csdn-ui/vue"
import "csdn-ui/style.css"

const rows = [{ id: 1, name: "林晓" }, { id: 2, name: "陈可" }]
function edit(row) {
  console.log("编辑记录", row.id)
}
</script>

<template>
  <CsdnTable :data="rows">
    <CsdnTableColumn label="姓名">
      <template #default="{ row }"><CsdnTag>{{ row.name }}</CsdnTag></template>
    </CsdnTableColumn>
    <CsdnTableColumn label="操作">
      <template #default="scope">
        <CsdnButton size="small" @click="edit(scope.row)">编辑</CsdnButton>
      </template>
    </CsdnTableColumn>
  </CsdnTable>
</template>
```

排序或筛选后，`scope.$index` 会随显示顺序变化。更新和删除记录时建议使用行数据中的业务 ID。Vue 的 `@row-click` 回调依次接收行、列和原始事件，`@selection-change` 直接接收选中行数组。原生和 React 入口的自定义事件保留 `event.detail`。

### 表单校验与重置

在 Vue 中通过 `ref` 取得表单实例，把同一个对象传给 `<CsdnForm :model="profile" :rules="rules">` 和输入项的 `v-model`。每个 `CsdnFormItem` 的 `prop` 与规则的字段名保持一致。

```ts
import { ref } from "vue";
import type { FormInstance } from "csdn-ui/vue";

const formRef = ref<FormInstance>();

async function submitForm(formEl: FormInstance | undefined) {
  if (!formEl) return;
  await formEl.validate((valid, fields) => {
    if (valid) {
      console.log("校验通过");
    } else {
      console.log("请检查表单", fields);
    }
  });
}
```

给表单设置 `ref="formRef"`，提交按钮绑定 `@click="submitForm(formRef)"`。校验失败时，`fields` 按字段名列出错误。省略回调时，`await formEl.validate()` 通过后返回 `true`，失败时可用 `catch` 获取错误对象。用 `formRef.value?.resetFields()` 恢复初始值并清除提示。

[查看包含模型、规则和按钮的完整 Vue 示例](https://github.com/Xiaohaojei568/civic/blob/main/docs/examples/vue/form.vue)

### 原生页面的双向绑定

多个组件需要共享状态时，在一个容器上调用一次 `bindModel`。它会连接容器内的输入框、显示文本和动态属性。`v-model` 和 `v-module` 都支持双向绑定。

```html
<div id="profile">
  <csdn-input v-model="name" placeholder="姓名" clearable></csdn-input>
  <p>姓名预览　<span v-text="name"></span></p>
</div>
<script type="module">
  import { bindModel } from "csdn-ui";

  const profile = bindModel("#profile", { name: "小林" });
  // 修改 profile.state.name 可同步更新输入框与预览。
  // 移除整个容器前调用 profile.destroy() 释放监听器。
</script>
```

### 语言设置

默认使用简体中文。Vue 项目可在安装插件时为当前应用指定语言。

```ts
import CsdnUI, { en } from "csdn-ui/vue"
app.use(CsdnUI, { locale: en })
```

原生 HTML 可用 `<csdn-config-provider locale="en">` 包裹需要切换语言的区域。React 使用 `<CsdnConfigProvider locale="en">`。三个入口均提供 `setLocale(en)` 和 `setLocale(zhCn)`，用于切换全局默认值。

### 上传文件

| 需要的数据 | HTML 元素属性 | Vue | React |
| --- | --- | --- | --- |
| 原始文件 `File[]` | `files` 或 `value` | `v-model` | `value` 和 `onValueChange` |
| 带进度和状态的记录 `UploadFile[]` | `fileList` | `v-model:file-list` | `fileList` 和 `onFileListChange` |

从已有版本升级时，读取原始文件请使用 `files` 或列表中的 `file.raw`。远程附件可传入 `{ name, url }`。手动上传时，`handleStart(file)` 只将文件加入列表，`submit()` 开始上传。

### 消息与通知

保存成功等简短反馈可使用顶部消息。需要标题或持续显示时，可以使用右上角通知。三个 JavaScript 入口都导出 `message` 和 `notify`。

```js
import { message, notify } from "csdn-ui";

message.success("保存成功");

const notice = notify({
  title: "导出完成",
  message: "报表已生成，可前往下载中心查看。",
  type: "success",
  duration: 0
});
// duration 为 0 时持续显示，可通过 notice.close() 关闭。
```

### 主题与图标

在 `:root` 上设置 CSS 变量可以覆盖默认主题。只想调整某个区域时，在它的父容器上覆盖变量即可。

```css
.department-page {
  --csdn-color-primary: #3157c9;
  --csdn-border-radius-base: 6px;
  --csdn-component-size: 36px;
}
```

**可选的样式入口**　如果页面在首个组件注册前就需要使用主题变量，可在应用入口写 `import "csdn-ui/style.css";`。静态站点可将 `style.css` 一并复制到 `/csdn-ui/`，在 `<head>` 中添加 `<link rel="stylesheet" href="/csdn-ui/style.css">`。

**图标**　全量入口已包含图标。按需使用时，原生项目引入 `csdn-ui/components/icon` 后即可使用 `<csdn-icon name="search"></csdn-icon>`，框架项目从 `csdn-ui/vue` 或 `csdn-ui/react` 具名导入 `CsdnIcon`。

## 常见问题

| 现象 | 处理方式 |
| --- | --- |
| 组件已显示，颜色或间距异常 | 检查父容器或页面上的 `--csdn-*` 变量是否覆盖了默认值。 |
| 静态页面提示无法解析 `csdn-ui` | 参考“静态网站接入”，改用浏览器可访问的模块路径，并保留完整的 `core/` 目录。 |
| 原生 HTML 写了 `v-model` 后没有更新 | 使用 `bindModel` 连接容器，或直接监听组件事件。浏览器不会自行编译 `<script setup>`。 |
| 服务端出现 `HTMLElement is not defined` | 在客户端挂载阶段动态导入组件库。该版本需要浏览器 DOM。 |
| 提示自定义标签重复注册 | 确保同一页面只加载一份组件库，避免同时引用静态副本和 npm 入口。 |

## 更多文档

| 需要了解 | 入口 |
| --- | --- |
| 组件属性、默认值、事件、方法与插槽 | [组件 API 索引](https://github.com/Xiaohaojei568/civic/blob/main/docs/api/README.md) |
| 组件用法和可运行的示例 | [示例索引](https://github.com/Xiaohaojei568/civic/blob/main/docs/EXAMPLES.md) · [HTML](https://github.com/Xiaohaojei568/civic/blob/main/docs/examples/html/start.html) · [Vue](https://github.com/Xiaohaojei568/civic/blob/main/docs/examples/vue/start.vue) · [React](https://github.com/Xiaohaojei568/civic/blob/main/docs/examples/react/start.jsx) |
| 本地开发、测试与发布 | [开发手册](https://github.com/Xiaohaojei568/civic/blob/main/docs/developer.md) |

## 项目目录

修改组件时从 `src/package/` 开始，修改官方网站时从 `docs/` 开始。构建结果集中在 `dist/`，下次构建会自动更新。

| 目录 | 用途 |
| --- | --- |
| `src/` | 组件库源码。原生、Vue、React 的入口依次是 `main.ts`、`vue.ts`、`react.ts` |
| `src/package/` | 按功能分类的组件实现与局部样式，三端共用 |
| `src/adapters/` | Vue 和 React 的属性、事件、插槽与实例适配 |
| `src/utils/`、`src/styles/`、`src/icons/` | 组件基类和工具、主题和公共样式、图标及其渲染逻辑 |
| `docs/` | VitePress 文档站。首页、图标库、开发手册分别是 `index.md`、`icons.md`、`developer.md` |
| `docs/.vitepress/` | `config.ts` 配置导航、侧栏和搜索，`theme/` 实现组件展示、示例切换、代码复制与 API 表格 |
| `docs/data/` | `catalog.ts` 管理分类，`api/` 管理每个组件的参数、事件、方法和插槽 |
| `docs/examples/` | `html/`、`vue/`、`react/` 是完整示例，`setup/` 和 `scripts/` 是 HTML 绑定模板及脚本。分项用法从 `variants.mjs`、`usage.mjs` 和 `guides/` 维护 |
| `docs/public/` | 文档站的标志、插图和示例静态资源 |
| `docs/api/`、`docs/EXAMPLES.md` | 根据组件数据生成的离线索引，运行 `pnpm run docs` 更新 |
| `scripts/`、`tests/` | 构建与文档生成脚本、组件与安装回归测试 |
| `node_modules/` | pnpm 安装的依赖，首次安装时自动创建 |
| `dist/npm/` | npm 发布内容，仅包含组件入口、运行代码、类型、样式和包说明 |
| `dist/site/` | VitePress 静态网站，部署时上传这个目录的内容 |
| `dist/icons/` | 可独立使用的图标模块、声明文件和 SVG |

## 本地开发

在[源码仓库](https://github.com/Xiaohaojei568/civic)根目录执行以下命令，打开终端显示的本地地址。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

| 任务 | 命令 |
| --- | --- |
| 构建组件库 | `pnpm build` |
| 构建和预览文档站 | `pnpm run build:site`，然后运行 `pnpm preview` |
| 构建独立图标库 | `pnpm run build:icons` |
| 检查文档与示例 | `pnpm run docs:check` |
| 生成供本地试装的压缩包 | `pnpm run pack:prod`，输出至 `dist/csdn-ui-<版本号>.tgz` |
| 预演 npm 发布，不上传 | `pnpm run release --dry-run` |

维护者确认新版本号后可执行 `pnpm run release`，构建成功后只会发布 `dist/npm/`。
