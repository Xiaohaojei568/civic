# Civic UI

Civic UI 是一套基于 Web Components 的浏览器端组件库。它提供表单、表格、树形控件、导航、弹窗和图标，支持原生 HTML、Vue 3 和 React 19。组件自带 TypeScript 类型声明。

## 安装

**按项目环境选一行安装即可。** 三个版本共用 `civicui` 包名，每次只下载所选环境的组件、样式、类型声明和使用说明。

| 项目环境 | npm | pnpm |
| --- | --- | --- |
| 原生 HTML / JavaScript | `npm install civicui` | `pnpm add civicui` |
| Vue 3.5 及以上的 3.x 版本 | `npm install civicui@vue` | `pnpm add civicui@vue` |
| React 19 | `npm install civicui@react` | `pnpm add civicui@react` |

默认安装原生 HTML 版。`@vue` 和 `@react` 是 npm 发布标签。安装后分别从 `civicui/vue` 和 `civicui/react` 导入组件。一个项目只选一个版本，样式从 `civicui/style.css` 引入一次。

**正式项目建议锁定版本。** npm 可能把框架版保存成 `^0.1.0-vue.0` 这样的版本范围。执行 `npm update civicui` 或重新生成锁文件时，可能切换到原生版。首次安装和以后升级时，按环境执行 `npm install civicui@vue --save-exact` 或 `npm install civicui@react --save-exact`，并提交锁文件。已有项目可直接执行对应命令，原有导入路径保持不变。

使用本地压缩包时，将文件放到项目根目录。例如 Vue 项目执行 `npm install ./civicui-0.1.0-vue.0.tgz`。HTML 和 React 项目分别换成 `civicui-0.1.0.tgz` 和 `civicui-0.1.0-react.0.tgz`。版本号以实际文件为准。

## 全量引入与按需引入

在 Vue 和 React 中，全量和按需使用同一个框架入口。全量使用默认导入，按需使用具名导入。两种方式都需要引入一次 `civicui/style.css`。

| 环境 | 全量引入 | 按需引入按钮 |
| --- | --- | --- |
| HTML / JavaScript | `import "civicui"` | `import "civicui/components/button"` |
| Vue | `import civicui from "civicui/vue"` | `import { CvButton } from "civicui/vue"` |
| React | `import civicui from "civicui/react"` | `import { CvButton } from "civicui/react"` |

Vue 全量使用时，在应用入口调用 `app.use(civicui)`。React 全量使用时，在 JSX 中写 `<civicui.CvButton>`。按需使用时可以一次导入多个组件，例如 `import { CvForm, CvFormItem } from "civicui/vue"`。生产构建工具可移除未使用的组件模块。

## 快速上手

下面三个示例实现同一个部门查询页面。选择与你的项目对应的一段即可。输入“测试”后，表格只显示测试部门的 24 人。点击输入框中的清空按钮，恢复全部数据。

### 原生 HTML

将以下内容保存为 Vite 项目的 `index.html`，用开发服务器打开。入口模块会注册 `cv-` 标签。原生事件监听器通过 `event.detail` 读取输入值。

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>部门查询</title>
  </head>
  <body>
    <cv-input id="search" placeholder="部门或人数" clearable></cv-input>
    <cv-table id="departments"></cv-table>
    <script type="module">
      import "civicui";
      import "civicui/style.css";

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

**按需使用**　保留样式导入，将 `import "civicui";` 换成以下两行。

```js
import "civicui/components/input";
import "civicui/components/table";
```

**静态网站接入**　将 `node_modules/civicui/` 根目录的所有 `.js` 文件和 `style.css` 复制到网站的 `/civic-ui/` 目录。按需引入时一并复制 `components/` 目录。将样式导入换成 `<head>` 中的 `<link rel="stylesheet" href="/civic-ui/style.css">`。全量使用 `import "/civic-ui/index.js";`，按需使用 `import "/civic-ui/components/input.js";` 和 `import "/civic-ui/components/table.js";`。通过 HTTP 服务打开页面。

### Vue 3

**按需引入**　将以下内容放入 `src/App.vue`。使用 `v-model` 接收输入值，通过 `:filter-text` 把关键词传给表格。

```vue
<script setup>
import { ref } from "vue";
import { CvInput, CvTable } from "civicui/vue";
import "civicui/style.css";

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
  <CvInput v-model="keyword" placeholder="部门或人数" clearable />
  <CvTable :data="rows" :columns="columns" :filter-text="keyword" />
</template>
```

**全量引入**　在 `src/main.js` 中安装插件。上面的 `App.vue` 只保留 `ref` 的导入，移除组件和样式的导入，模板保持不变。

```js
import { createApp } from "vue";
import civicui from "civicui/vue";
import "civicui/style.css";
import App from "./App.vue";

const app = createApp(App);
app.use(civicui);
app.mount("#app");
```

### React 19

**按需引入**　将以下内容放入 `src/App.jsx`。使用 `value` 和 `onValueChange` 管理输入值，组件属性使用驼峰命名。

```jsx
import { useState } from "react";
import { CvInput, CvTable } from "civicui/react";
import "civicui/style.css";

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
      <CvInput value={keyword} onValueChange={setKeyword}
        placeholder="部门或人数" clearable />
      <CvTable data={rows} columns={columns} filterText={keyword} />
    </>
  );
}
```

**全量引入**　默认导入后可以通过 `civicui.组件名` 使用组件。React 无需注册插件。

```jsx
import civicui from "civicui/react";
import "civicui/style.css";

export default function App() {
  return <civicui.CvButton type="primary">保存</civicui.CvButton>;
}
```

## 常用接口速查

| 需求 | 原生 HTML / JavaScript | Vue | React |
| --- | --- | --- | --- |
| 监听输入 | `input` 事件的 `event.detail` | `v-model="text"` | `value={text} onValueChange={setText}` |
| 传入选项 | `select.options = items` | `:options="items"` | `options={items}` |
| 传入表格数据 | `table.data = rows` | `:data="rows"` | `data={rows}` |
| 修改按钮外观 | `type="primary"` | `type="primary"` | `type="primary"` |
| 提交表单 | `native-type="submit"` | `native-type="submit"` | `nativeType="submit"` |
| 调用输入框方法 | `input.focus()` | `inputRef.value.focus()` | `inputRef.current.focus()` |

原生标签使用完整的起止标签，例如 `<cv-input></cv-input>`。数组和对象建议直接赋给元素属性，更新时传入新数组。按钮默认的原生类型为 `button`。

### 表单校验与重置

在 Vue 中通过 `ref` 取得表单实例，把同一个对象传给 `<CvForm :model="profile" :rules="rules">` 和输入项的 `v-model`。每个 `CvFormItem` 的 `prop` 与规则的字段名保持一致。

```ts
import { ref } from "vue";
import type { FormInstance } from "civicui/vue";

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

[查看包含模型、规则和按钮的完整 Vue 示例](https://github.com/Xiaohaojei568/civic/blob/main/examples/vue/form.vue)

### 原生页面的双向绑定

多个组件需要共享状态时，在一个容器上调用一次 `bindModel`。它会连接容器内的输入框、显示文本和动态属性。`v-model` 和 `v-module` 都支持双向绑定。

```html
<div id="profile">
  <cv-input v-model="name" placeholder="姓名" clearable></cv-input>
  <p>姓名预览　<span v-text="name"></span></p>
</div>
<script type="module">
  import { bindModel } from "civicui";
  import "civicui/style.css";

  const profile = bindModel("#profile", { name: "小林" });
  // 修改 profile.state.name 可同步更新输入框与预览。
  // 移除整个容器前调用 profile.destroy() 释放监听器。
</script>
```

### 消息与通知

保存成功等简短反馈可使用顶部消息。需要标题或持续显示时，可以使用右上角通知。三个 JavaScript 入口都导出 `message` 和 `notify`。

```js
import { message, notify } from "civicui";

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

在父容器上设置 CSS 变量即可调整局部主题。全量入口包含图标。按需使用时，原生项目引入 `civicui/components/icon` 后即可使用 `<cv-icon name="search"></cv-icon>`，框架项目从 `civicui/vue` 或 `civicui/react` 具名导入 `CvIcon`。

```css
.department-page {
  --cv-color-primary: #3157c9;
  --cv-border-radius-base: 6px;
  --cv-component-size: 36px;
}
```

## 常见问题

| 现象 | 处理方式 |
| --- | --- |
| 组件已显示，颜色或间距异常 | 检查公共样式 `civicui/style.css` 是否已加载。 |
| 静态页面提示无法解析 `civicui` | 参考“静态网站接入”，改用浏览器可访问的模块路径，并保留同目录的共享 JS 文件。 |
| 原生 HTML 写了 `v-model` 后没有更新 | 使用 `bindModel` 连接容器，或直接监听组件事件。浏览器不会自行编译 `<script setup>`。 |
| 服务端出现 `HTMLElement is not defined` | 在客户端挂载阶段动态导入组件库。该版本需要浏览器 DOM。 |
| 提示自定义标签重复注册 | 确保同一页面只加载一份组件库，避免同时引用静态副本和 npm 入口。 |

<!-- repository -->

## 项目文档与本地开发

| 我想了解 | 入口 |
| --- | --- |
| 各组件的属性、默认值、事件、方法与插槽 | [组件 API 索引](docs/api/README.md) |
| 各组件的实际用法 | [示例索引](docs/EXAMPLES.md) · [HTML](examples/html/start.html) · [Vue](examples/vue/start.vue) · [React](examples/react/start.jsx) |
| 本地示例中的脚本简写、开发规范、回归测试和打包 | [开发手册](docs/DEVELOPMENT.md) |

在仓库根目录依次运行 `pnpm install --frozen-lockfile` 和 `pnpm dev`，访问终端显示的地址。组件导航支持名称搜索，示例页可切换 HTML、Vue 和 React。在原生 HTML 选项中，可以复制无需项目编译插件的完整页面。

| 命令 | 输出 |
| --- | --- |
| `pnpm run build` | 检查类型，分别生成 `dist/html/`、`dist/vue/` 和 `dist/react/` |
| `pnpm run pack:prod` | 重新构建并在根目录生成三个独立的 `.tgz` 文件，全程不上传 |
| `pnpm run pack:check` | 分别查看三个包的文件清单与体积 |
| `pnpm run test:tags` | 打包后通过本地 npm 注册表验证三个标签的安装、锁文件重装和框架版固定版本更新 |
| `pnpm run build:site` | 构建配套文档站到 `site-dist/` |
| `pnpm run build:icons` | 生成独立图标库到 `icons-dist/` |
| `pnpm run docs:check` | 校验示例、API 和文档是否一致 |

根项目保留 `private: true`。npm 发布使用构建后的压缩包，文档站、测试和独立 SVG 集单独交付。
