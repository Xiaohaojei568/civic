# CSDN UI 开发手册

接入业务项目时，先看第 2 章的安装步骤，再按框架选择第 3～5 章的绑定写法。维护组件库时，从第 1 章的目录表找到源码，按第 9 章新增控件，第 10 章补充示例与接口，最后用第 12～14 章验证和交付。

[组件总览](/) · [快速上手](/examples/start.html) · [共享状态示例](/examples/start.html?framework=html#models) · [分页联动示例](/examples/pagination.html?framework=html#native) · [图标库](/icons.html)

## 01 环境与运行

### 第一次启动

在包含 `package.json` 和 `pnpm-lock.yaml` 的仓库根目录运行以下命令。项目已在 Node.js 20.19.5、pnpm 12.23.0 环境验证。首次安装按锁文件还原依赖，以后修改组件或文档只需运行 `pnpm dev`。

```sh
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm dev` 会启动 VitePress。打开终端打印的地址，一般是 `http://localhost:5173/`。点顶栏的「组件」浏览所有组件，点「快速上手」切换 HTML、Vue 或 React。组件代码通过开发别名直接从 `src/` 加载，无需先发布 npm 包。修改 Markdown 后保存即可预览。如果修改了示例生成规则、HTML 简写或示例清单，重新启动 `pnpm dev` 以更新缓存和动态路由。

| 任务 | 执行命令 | 检查结果 |
| --- | --- | --- |
| 启动文档站 | `pnpm dev` | VitePress 读取 `docs/`，在浏览器预览首页、示例、图标和手册 |
| 检查类型 | `pnpm exec tsc` | 检查 `src/` 与 `docs/data/`，正常时无输出 |
| 更新离线参考 | `pnpm run docs` | 根据接口和示例数据重建 `docs/api/` 与 `docs/EXAMPLES.md` |
| 比较文档与实现清单 | `pnpm run docs:check` | 不写文件，发现缺项、重复或内容过期时退出 |
| 启动独立测试页 | `pnpm run test:dev` | 通过 `tests/vite.config.ts` 启动 Vite，访问第 12 章列出的单项测试 |
| 提取简写示例 | `pnpm run test:snippets` | 将各个组合示例写入 `tests/.snippets/`，可在独立测试服务中打开 |
| 只构建组件包 | `pnpm run build:lib` | 生成同时含原生、Vue 和 React 入口的 `dist/npm/` |
| 只构建独立图标 | `pnpm run build:icons` | 将图标模块、类型、SVG 和使用说明写入 `dist/icons/` |
| 默认构建 | `pnpm run build` | 先检查类型，再构建 `dist/npm/` |
| 预演发布 | `pnpm run release --dry-run` | 重新构建并显示将要发布的包名、版本和文件清单，不上传 |
| 构建并发布 | `pnpm run release` | 构建成功后将 `dist/npm/` 公开发布到 npm，使用 `latest` 标签 |
| 预检 npm 包 | `pnpm run pack:check` | 预览 `dist/npm/` 中将打包的文件与体积，不上传 |
| 生成本地安装包 | `pnpm run pack:prod` | 检查类型、构建组件库，生成 `dist/csdn-ui-<版本号>.tgz` |
| 检查公开实例 | `pnpm run test:instances` | 先执行 `pnpm run build:lib`，再检查成品包的公开成员和三个环境的表单校验、重置与引用 |
| 验证本地安装 | `pnpm run test:install` | 先用 `pnpm run pack:prod` 生成压缩包，再检查三个独立项目的安装结果和依赖 |
| 构建站点 | `pnpm run build:site` | 依次构建组件包、核对离线文档、用 VitePress 生成 `dist/site/` |
| 生成跨框架测试页 | `pnpm run test:consumer` | 在 `build:site` 成功后运行，向 `dist/site/` 添加测试页 |
| 预览产物 | `pnpm preview` | 通过 VitePress 查看已有的 `dist/site/`，不重新构建 |

### 目录分别存放什么

```text
src/                       组件库源码
├─ package/                按类别组织的组件实现与局部样式
├─ adapters/               Vue、React 包装组件和事件转换
├─ utils/                  元素基类、模型绑定、命名和通用逻辑
├─ styles/                 全局主题变量、共享控件样式
├─ icons/                  图标数据、渲染函数和独立图标入口
├─ main.ts                 原生 HTML 全量入口
├─ vue.ts、react.ts        框架入口
└─ elements.ts、instances.ts  元素定义清单与实例类型

docs/                      VitePress 文档站
├─ index.md                组件总览的页面入口
├─ icons.md                图标库的页面入口
├─ developer.md            这份开发手册
├─ .vitepress/             导航、路由配置、主题与示例运行逻辑
├─ data/                   组件目录和接口数据源
├─ examples/               动态页面模板、三端示例、HTML 简写及用法说明
├─ public/                 站点图标和示例图片
├─ api/                    自动生成的分类 API 文档
└─ EXAMPLES.md             自动生成的示例索引

scripts/                   组件、图标构建与文档生成脚本
tests/                     单项、跨框架、安装及类型测试
node_modules/              pnpm 安装的依赖，按锁文件还原
dist/                      生成的交付文件
├─ npm/                    发布到 npm 的组件包
├─ site/                   部署到静态服务器的文档站
└─ icons/                  可单独交付的图标库
```

日常开发主要修改 `src/` 和 `docs/`。`docs/examples/.variants/`、`docs/.vitepress/cache/` 和 `tests/.snippets/` 由工具生成，重新生成会覆盖本地修改。`dist/` 下的三个目录各自构建，`pnpm run release` 只上传 `dist/npm/`。

### 从目录找到实现

下表中的主题文件都位于 `docs/.vitepress/theme/`。

| 想做的事 | 先读这里 | 再看这里 |
| --- | --- | --- |
| 修改组件分类、搜索、收藏 | `docs/data/catalog.ts`、`Catalog.vue` | `gallery/preview.ts` 中的缩略图与 `gallery/catalog.css` |
| 修改导航、侧栏、搜索 | `docs/.vitepress/config.ts` | `docs/.vitepress/search.ts` 为组件名、示例和 API 生成检索条目，普通 Markdown 使用内置索引 |
| 调整文档站滚动条 | `DocScrollbar.vue` | `index.ts` 在页面和侧栏插入 `csdn-scrollbar`，通过 `scrollTarget` 绑定原滚动容器。窄屏、触控和强制颜色模式使用系统滚动条 |
| 修改框架切换与示例 | `framework.ts`、`FrameworkPicker.vue`、`ComponentPage.vue` | `demos/DemoList.vue`、`demos/loadDemos.ts`、`demos/DemoCard.vue` |
| 修改安装与引入代码 | `GettingStarted.vue`、`reference/start-source.ts` | `docs/examples/` 下三端的 `start` 示例 |
| 修改控件 | `src/package` 对应分类 | `src/elements.ts` 构造函数清单、`src/utils` 基类 |
| 接入新的双向模型 | `src/utils/model.ts`、`src/utils/bindModel.ts` | `src/adapters/bridge.ts` 与两个框架入口 |
| 修改 HTML 编译 | `scripts/csdn-setup.mjs`、`scripts/variants.mjs` | `tests/setup.html` 与 `tests/prepare-snippets.mjs` |
| 修改组件接口表 | `docs/data/api/` | `ApiReference.vue`、`docs/api/README.md` |
| 修改组件主题或图标 | `src/styles/theme.css`、`src/styles/controls.css` | `src/icons/glyphs.ts`、`IconGallery.vue` 与各组件局部 CSS |
| 修改手册与网站外观 | `docs/developer.md`、`docs/.vitepress/theme/style.css` | `docs/.vitepress/theme/index.ts` 与各页面组件的局部样式 |

## 02 选择接入方式

### 安装到业务项目

在应用的 `package.json` 所在目录执行一次安装命令。

```sh
npm install csdn-ui
```

所有项目安装同一个包。按技术栈选择下面的入口。组件首次注册时会自动加载默认主题，全量和按需都无需手动引入样式。Vue 和 React 由业务项目提供，原生页面无需安装这两个框架。使用服务端渲染时，将组件库的导入和渲染放到客户端执行。

| 环境 | 应用导入 | 推荐状态写法 | 可直接运行的代码位置 |
| --- | --- | --- | --- |
| HTML 项目，使用 Vite 等构建工具 | `csdn-ui` | DOM 属性与事件，或 `bindModel` | [README 中的原生示例](https://github.com/Xiaohaojei568/civic/blob/main/README.md#原生-html) |
| 本仓库的 HTML 简写 | 编译阶段引入 `/src/main.ts` | 顶层变量和 `v-model` | `docs/examples/setup/start.html` |
| 普通静态站点 | `/csdn-ui/index.js` | DOM 属性与事件，或 `bindModel` | `docs/examples/html/start.html` |
| Vue 3.5 及以上的 3.x 版本 | `csdn-ui/vue` | `ref`、`v-model` | `docs/examples/vue/start.vue` |
| React 19 | `csdn-ui/react` | `useState`、`onValueChange` | `docs/examples/react/start.jsx` |

### 试用本地包

在组件库仓库运行 `pnpm run pack:prod`。从 `dist/` 将压缩包复制到应用根目录，在该目录执行以下命令。示例使用 `0.1.1`，后续版本按实际文件名替换。

```sh
npm install ./csdn-ui-0.1.1.tgz
npm ls csdn-ui
```

安装后组件位于 `node_modules/csdn-ui/` 中。静态网站也可以直接取用组件库的构建结果。将 `dist/npm/` 中的 `index.js` 和整个 `core/` 目录复制到网站的 `/csdn-ui/`，按需引入时再复制 `components/` 目录。保留目录结构，并通过 HTTP 服务打开页面。

从早期本地包迁移时，在应用中移除旧依赖及其样式导入，更新脚本和类型导入。组件名、原生标签和事件用法保持不变。提交应用的 `package.json` 和锁文件，持续集成环境使用 `npm ci`。

### 选择全量或按需引入

在“快速上手”中先选 HTML、Vue 或 React，再切换“全量引入”和“按需引入”。同一个数量选择器在每个环境中都从 3 开始。将完整代码复制进空项目，点击“增加”后应显示 4。页面底部的组件选择器可以查询其他组件的实际入口。

| 应用 | 全量入口 | 按需入口示例 |
| --- | --- | --- |
| HTML，使用构建工具 | `import "csdn-ui"` | `import "csdn-ui/components/input-number"` |
| HTML，静态部署 | `import "/csdn-ui/index.js"` | `import "/csdn-ui/components/input-number.js"` |
| Vue | `import CsdnUI from "csdn-ui/vue"`，在挂载前执行 `app.use(CsdnUI)` | `import { CsdnButton } from "csdn-ui/vue"` |
| React | `import CsdnUI from "csdn-ui/react"`，在 JSX 中使用 `<CsdnUI.CsdnButton />` | `import { CsdnButton } from "csdn-ui/react"` |

Vue 的默认导出是插件。在 `src/main.js` 创建应用后调用 `app.use(CsdnUI)`，再调用 `app.mount("#app")`。插件注册全部包装组件和 `v-loading`，各组件的模板可以直接使用 `<CsdnButton>`。React 的默认导出是完整组件集合，首次访问集合中的组件时注册全部自定义元素。

按需使用时从同一框架入口具名导入组件或服务，例如 `import { CsdnForm, CsdnFormItem, notify } from "csdn-ui/vue"`。组件在首次渲染时注册对应的自定义元素，服务在调用时注册。生产构建工具可根据 ES 模块导出和 `sideEffects` 配置移除未使用的组件。部分控件共用实现模块。要直接指定组件路径，可写 `import { CsdnButton } from "csdn-ui/vue/button"` 或 `import { CsdnButton } from "csdn-ui/react/button"`。

### 原生 HTML 最小闭环

```html
<csdn-input-number id="qty" min="0" value="3"></csdn-input-number>
<csdn-button id="add" type="primary">增加</csdn-button>
<output id="total"></output>
<script type="module">
  import "/csdn-ui/index.js";
  const qty = document.querySelector("#qty");
  const total = document.querySelector("#total");
  function draw() {
    total.value = "数量 " + qty.value;
  }
  qty.addEventListener("update:modelValue", draw);
  document.querySelector("#add").onclick = () => {
    qty.value = Number(qty.value) + 1;
    draw();
  };
  draw();
</script>
```

初始输出为 3，点击增加后为 4。给元素的 `value` 赋值可以刷新控件。外部脚本赋值通常不会再次发出用户输入事件，所以示例也主动调用 `draw()`。需要多处自动联动时，用下一章的声明式绑定或第 4 章的手动绑定。

## 03 在 HTML 中绑定变量

### 一个作用域写一次脚本

以下写法由仓库的 HTML 编译脚本处理。可以在 `tests/` 下创建 `order.html`，把代码放在 `<body>` 内，运行 `pnpm run test:dev` 后访问 `/tests/order.html`。修改名称、输入数量和切换锁定，最后点重置。已有网页直接安装 `csdn-ui` 时，请使用第 4 章的 `bindModel`。

```html
<div id="order">
  <csdn-input v-model.trim="user.name" :disabled="locked"></csdn-input>
  <csdn-input-number v-module.number="qty" min="0" :disabled="locked"></csdn-input-number>
  <csdn-switch v-model="locked" active-text="锁定"></csdn-switch>
  <output><b v-text="user.name"></b> 的数量是 <span v-text="qty"></span></output>
  <csdn-button id="clear-order">重置</csdn-button>
  <script setup>
    const user = { name: "小林" };
    let qty = 3;
    let locked = false;
    document.querySelector("#clear-order").onclick = () => {
      user.name = "小林";
      qty = 3;
      locked = false;
    };
  </script>
</div>
```

只需接收控件回写时可以直接声明 `const a = ""`，并使用 `<csdn-input v-model="a"></csdn-input>`。脚本需要显式执行 `a = ...` 或 `a++` 时建议声明为 `let`，这样普通编辑器也能正确理解赋值。`const user` 仍可更新 `user.name`。上述能力来自本项目的编译插件，直接在普通 JS 模块里声明一个字符串常量不会自动建立绑定。

### 语法速查

| 写法 | 数据流 | 适用情况 |
| --- | --- | --- |
| `v-model="name"` | 状态与控件双向 | 输入、选择、开关等有输出事件的组件 |
| `v-module="name"` | 同 `v-model` | 本项目 HTML 的兼容别名 |
| `v-model:current-page="page"` | 指定要同步的模型 | 分页同时使用 `v-model:page-size` |
| `:disabled="locked"` | 状态传给控件 | 等价于 `v-bind:disabled`，同样可传选项和表格数据 |
| `:percentage="progress"` | 单向显示 | 进度由滑块或数字输入框控制 |
| `v-text.json="selected"` | 将可序列化数据转换为 JSON 文本 | 用于区分数组、数字和字符串等类型 |
| `v-text="profile.name"` | 写入 `textContent` | 展示文本，会替换目标节点原有子内容 |
| `.trim` | 回写前清除字符串两端空白 | 用户名、搜索词 |
| `.number` | 非空且可转成有限数值的字符串转为数字 | 原生数字输入和页码，空值保留为空 |
| `.lazy` | 仅在 `change` 回写 | 控件必须确实派发 `change` |

模板变量可用 `user.name`、`items[0].title` 等字段路径。模板中不执行函数、三元表达式和运算，`:disabled="!ready"`、`v-text="qty * price"` 都不会按 JS 求值。需要派生值时在脚本里声明独立变量并绑定它，参考 `docs/examples/scripts/infinite-scroll.js`。不要用 `constructor`、`prototype`、`__proto__` 作为字段名。

### 作用域与编译过程

1. 运行 VitePress 时，`scripts/variants.mjs` 调用 `scripts/csdn-setup.mjs` 的 `compileDemo()`，把每段模板和脚本编译成独立的挂载函数。每段 HTML 示例都拥有自己的容器和状态，离开页面时释放对应绑定。
2. 编译器收集绑定路径的第一段。模板用到的根变量需要在脚本顶层独立声明，避免把绑定名放进解构、函数参数、导入别名或条件块。
3. Babel 按词法作用域把匹配的变量初始化为响应式引用，并重写同一声明的读取和赋值。函数中的同名局部变量不会被替换。最后一个参与绑定的声明之后会插入 `bindModel` 调用。
4. 在 `docs/examples/setup/` 的组合示例中使用 `<script setup src="../scripts/order.js"></script>`。同一节写 `data-script="order"`，文件放在 `docs/examples/scripts/order.js`。页面的「查看代码」会展示模板和脚本正文。新的示例标识只使用本地文件名，不含查询串或 URL 片段。
5. 独立测试页使用 `tests/vite.config.ts` 启用的 `csdnSetup()` 插件。它在 HTML 转换前用 parse5 查找 `<script setup>`。放在 `head` 或 `body` 下时管理整页，放在普通容器内时只管理该容器。同一作用域只能有一个脚本，兄弟容器可以声明同名变量。使用 `src` 的独立脚本在开发请求中会带有 `?csdn-setup=`。
6. `dist/npm/` 只提供运行时代码。普通网页使用下面的 `bindModel` 即可保留 HTML 指令，无需引入 VitePress。

## 04 运行时绑定与清理

不使用编译插件时，可给整个表单或页面绑定一次。根节点可以是选择器、HTMLElement、Document 或 ShadowRoot。

```html
<div id="profile">
  <csdn-input v-model="person.name" :disabled="locked"></csdn-input>
  <csdn-switch v-model="locked" active-text="锁定"></csdn-switch>
  <output v-text="person.name"></output>
</div>
<script type="module">
  import { bindModel } from "/csdn-ui/index.js";
  const root = document.querySelector("#profile");
  const binding = bindModel(root, { person: { name: "林晓" }, locked: false });
  binding.state.person.name = "周阳";
  const echo = document.createElement("span");
  echo.setAttribute("v-text", "person.name");
  root.append(echo);
  binding.refresh();
  // 在路由或业务模块卸载时调用下面的函数。
  function disposeProfile() {
    binding.destroy();
    root.remove();
  }
</script>
```

| 返回成员 | 行为 | 使用时机 |
| --- | --- | --- |
| `state` | 初始对象的响应式代理 | 通过此对象写值，让依赖观察到变化 |
| `refresh()` | 扫描当前作用域，处理新增和已离开的元素 | 插入控件后需要立刻读取绑定结果时 |
| `destroy()` | 停止观察和监听，解除所有已有绑定 | 移除整个根节点或释放业务模块前 |

同一根节点再次绑定会销毁旧句柄。内部用 WeakMap 记录作用域，用 MutationObserver 观察子节点和绑定属性。新增控件通常在观察器回调时自动连接。内层区域卸载并解除绑定后，外层会重新扫描仍留在树中的节点。扫描不会穿透子组件自己的 Shadow DOM。

绑定器先应用单向属性，再建立模型监听。这样单选项的 `value`、树的勾选模式和选择器的候选项可以先准备好。模板中只放受信任的结构，向用户展示文本使用 `v-text`。`on*`、`srcdoc`、`innerHTML` 和 `outerHTML` 等属性不可通过指令写入。

## 05 Vue 与 React

### Vue 单文件组件

```vue
<script setup>
import { ref } from "vue";
import { CsdnPagination, CsdnButton } from "csdn-ui/vue";

const page = ref(3);
const size = ref(20);
const pager = ref(null);
function reset() {
  page.value = 1;
}
</script>

<template>
  <CsdnPagination
    ref="pager"
    :total="326"
    v-model:current-page="page"
    v-model:page-size="size"
    layout="total,sizes,prev,pager,next,jumper"
  />
  <CsdnButton @click="reset">回到第一页</CsdnButton>
  <output>第 {{ page }} 页，每页 {{ size }} 条</output>
</template>
```

在 Vue 中使用导入的 PascalCase 包装组件，无需在模板编译器里声明 `isCustomElement`。这里的 `<script setup>` 由 Vue 编译，使用 Vue 自己的 `ref` 和 `v-model`。项目 HTML 的 `v-module` 别名不会注册成 Vue 指令。模板引用支持直接调用组件方法，例如 `inputRef.value?.focus()`。需要宿主元素时仍可使用 `.el`。默认插槽直接成为子节点，具名插槽由包装器创建带 `slot` 的容器。普通事件使用 `@change="handler"`，读取传入事件的 `detail`。

### React 函数组件

```jsx
import { useRef, useState } from "react";
import { CsdnPagination, CsdnButton } from "csdn-ui/react";

export default function ProductList() {
  const [page, setPage] = useState(3);
  const [size, setSize] = useState(20);
  const pager = useRef(null);
  return (
    <>
      <CsdnPagination
        ref={pager}
        total={326}
        currentPage={page}
        onCurrentPageChange={setPage}
        pageSize={size}
        onPageSizeChange={setSize}
        layout="total,sizes,prev,pager,next,jumper"
      />
      <CsdnButton onClick={() => setPage(1)}>回到第一页</CsdnButton>
      <output>第 {page} 页，每页 {size} 条</output>
    </>
  );
}
```

包装器把原生元素暴露给 `pager.current`。React 中普通属性用驼峰形式，`className`、`style`、`children` 由 React 管理。`onValueChange` 直接收到模型值，普通 `onChange` 收到事件对象。具名插槽可传 `<span slot="header">标题</span>`，对应组件需要声明该插槽。

### 参数对应关系

| 目的 | HTML 简写与 Vue | React |
| --- | --- | --- |
| 文本框的值 | `v-model="text"` | `value={text} onValueChange={setText}` |
| 浮层显示 | `v-model:visible="visible"` | `visible={visible} onVisibleChange={setVisible}` |
| 对话框打开 | `v-model:open="open"` | `open={open} onOpenChange={setOpen}` |
| 页码 | `v-model:current-page="page"` | `currentPage={page} onCurrentPageChange={setPage}` |
| 每页大小 | `v-model:page-size="size"` | `pageSize={size} onPageSizeChange={setSize}` |
| 选项数组 | `:options="cities"` | `options={cities}` |
| 普通点击 | HTML 用 `addEventListener`，Vue 用 `@click` | `onClick={handler}` |

两个框架都通过 `src/adapters/bridge.ts` 将属性转换到同一套映射。每次同步时先注销上一轮监听，再应用普通属性和模型值，清理本轮删除的旧属性，最后监听模型事件。Vue 在挂载、更新时同步，卸载前释放。React 在 `useLayoutEffect` 同步，卸载时调用 `release`。新增回调应同时检查 `src/adapters/react.ts` 的 `CsdnProps` 类型和 `bridge.ts` 中的模型映射。

## 06 模型、属性与事件

### 先确定要保存的数据

`src/utils/model.ts` 的 `targetName` 选择默认写入目标，`apply` 将值送到元素，`modelEvents` 选择回写事件，`valueFrom` 从事件或元素读回新值。这四处是排查 HTML、Vue、React 三端共同问题的起点。

| 组件或模式 | 写入目标 | 数据与回写 |
| --- | --- | --- |
| 输入框、数字输入、滑块、开关、普通选择器 | `value` | 字符串、数字、布尔值或选项键，通常监听 `update:modelValue` |
| 独立复选框和单选项 | `checked` | 复选框可以用布尔值或共享数组，带 `value` 的单选项按键匹配 |
| 复选框组、单选框组 | `value` | 复选组传选中键数组，单选组传单个键 |
| 表单 | `model` | 用每项的 `prop` 组装对象，监听 `input`、`change`、`reset` |
| 表格与虚拟表格 | `selection` | 选中的行对象数组，监听 `selection-change` |
| 树与虚拟树 | `value` 或 `checked-keys` | 开启 `show-checkbox` 后用 `setCheckedKeys` 写入，监听 `check-change` |
| 分页 | `currentPage`、`pageSize` | 分别监听 `current-change`、`size-change` |
| 上传 | `value` / `files` | 默认绑定返回原生 `File[]` |
| 上传记录 | `fileList` | 具名绑定 `v-model:file-list` 返回包含 `uid`、`status`、`raw` 等字段的 `UploadFile[]` |
| 分隔面板 | `sizes` | 拖动后回写各面板的像素尺寸数组 |
| 对话框、抽屉、消息框、引导 | `open` | 布尔值，底层写入元素的 `value` |
| 消息、通知、提示、气泡弹出与确认 | `popupVisible` | 布尔值，监听 `visible-change` |
| 进度、步骤、加载、骨架 | `percentage`、`active`、`loading` | 优先单向传值，由交互控件驱动显示 |

展示型组件也能通过 `:属性名` 接收动态数据。使用双向绑定前先确认组件有对应的用户操作和回写事件。给颜色、边框或文字传值时直接绑定目标属性即可。

### 字符串、布尔值和对象

- HTML 特性总是文本。`value="3"` 最初是文本，数值控件可能在内部转换。要保证选项值为数字，传 `[{ label: "北京", value: 1 }]` 这样的对象数组，模型也初始化为数字。
- `CsdnElement.has` 识别字符串 `"false"`，按钮的布尔解析也支持这种写法。原生 HTML 控件采用布尔特性的存在性规则，`<button disabled="false">` 仍禁用。切换原生按钮可写 `button.disabled = false` 或移除特性。
- `:disabled="locked"` 为假时通常移除特性。若外层 `csdn-config-provider` 或 `csdn-form` 设置了禁用，需要同时核对继承状态。默认开启的 `controls`、`show-close` 等配置由绑定器写入显式 `"false"` 以关闭。
- `data`、`options`、`columns`、`rules` 等复杂值应走 JS 属性或动态绑定。在普通 JS 中用 `table.data = [...rows]` 刷新。JSON 字符串无法携带函数或 File。含自定义校验器的规则对象要通过 JS 传入。
- `csdn-button` 消费外观 `type` 后会移除宿主上的同名特性。`button.type` 仍可读取外观，内部原生按钮默认使用 `type="button"`。要提交表单设置 `native-type="submit"`。排查时可在控制台对已选中的宿主检查 `$0.type`、`$0.nativeType`、`$0.ref`。

### 设置语言和每周起始日

默认语言为简体中文。可以给某个页面设置语言，也可以只切换一块表单。组件会先读取当前控件的明确文案，再读取最近的 `csdn-config-provider`、Vue 应用配置和全局语言。传入新语言包会更新已挂载的组件。用户填写的内容和日期绑定值保持原样。

```ts
import { en, setLocale, type Language } from "csdn-ui"

setLocale(en)
const tickets: Language = {
  name: "en-GB",
  weekStart: 1,
  csdn: {
    input: { placeholder: "Find a ticket" },
    table: { emptyText: "No open tickets" },
    pagination: { total: "{total} tickets" }
  }
}
const area = document.querySelector("csdn-config-provider")
if (area) area.locale = tickets
```

| 适用范围 | 使用方法 |
| --- | --- |
| 全站 | 从当前环境入口导入 `setLocale`、`en`、`zhCn`。调用 `setLocale(en)` 切换英文，`setLocale()` 恢复中文 |
| Vue 应用 | `app.use(CsdnUI, { locale: en })`。同一页面的不同应用可以分别设置 |
| 原生 HTML | `<csdn-config-provider locale="en">`，自定义对象通过 DOM 的 `.locale` 传入 |
| Vue 局部 | `<CsdnConfigProvider :locale="language">`，默认插槽 `#default="{ config }"` 可读取当前配置 |
| React 局部 | `<CsdnConfigProvider locale={language}>`，使用 state 切换语言 |
| 查询当前设置 | `getLocale(element)` 返回指定元素继承的配置。无参数时读取全局设置 |

`weekStart` 接受 0 至 6，0 代表星期日。内置 `en` 从周日开始，`zh-CN` 从周一开始。自定义语言包的 `name` 以 `en` 或 `en-` 开头时，缺失项回退到英文，其他语言回退到中文。可以只覆盖需要的字段。保留 `{total}`、`{count}` 等占位符，组件会代入运行时数值。所有可覆盖的键见 `src/utils/messages.ts`。

示例见 [全局配置](/examples/config-provider.html)。尝试切换语言，再打开日期面板，比较星期顺序和按钮文案。业务传入的标题、选项、表单规则中的 `message` 应由应用自行翻译。

在日期面板中聚焦某一天后，按方向键移动焦点，Home 和 End 跳转到本行首尾可用日期。PageUp 和 PageDown 按月翻页，同时按住 Shift 则按年翻页。目标月份天数较少时，焦点停在当月最后一天。浏览过程中不会改写绑定值，按 Enter 选中日期。

### 自定义组件内部内容

Vue 通过作用域插槽接收参数，React 通过返回 JSX 的函数接收相同数据。插槽内可以读取外部状态，绑定点击事件。表格行、选项和上传记录可能被替换或移除，在回调中使用当前记录的稳定标识。

| 场景 | Vue | React | 可读取的参数 |
| --- | --- | --- | --- |
| 上传文件 | `#file` | `renderFile` | `file`、`index` |
| 自动补全、虚拟选择器 | `#default` | `renderOption` | `item`、`index`、`selected`、`disabled` |
| 树选择器的节点 | `#default` | `renderNode` | `data`、`node` |
| 多选标签 | `#tag` | `renderTag` | `data`、`deleteTag`、`selectDisabled` |
| 已选项文案 | `#label` | `renderLabel` | `label`、`value`、`index` |
| 虚拟表格 | `#row`、`#header` | `renderRow`、`renderHeader` | `cells` 为已经渲染的单元格节点，支持重新排列 |
| 虚拟表格单元格 | `#cell` | `renderCell` | `column`、`rowData`、`rowIndex`、`cellData` |
| 日历日期 | `#date-cell` | `renderDateCell` | `data.day`、`data.date`、`data.isSelected` |

在原生 HTML 中可直接设置具名 `slot`。例如 `<button slot="trigger" type="button">选择文件</button>` 放在 `csdn-upload` 内，点击后打开文件选择窗口。使用 `append-to` 挂载到外部容器时，组件会在收起后将投影内容放回原处。若触发器在原生模态框内，外部挂载点会回退到当前对话框内，确保搜索框和按钮仍能获得焦点。

### 自定义表格列

在 `CsdnTable` 中声明 `CsdnTableColumn` 子列时，省略表格的 `columns` 数组。使用 `#default="scope"` 取得当前行。列模板还可以嵌套组件，下面的姓名列通过 `CsdnPopover` 的 `#reference` 放置姓名标签，将默认插槽留给姓名和地址。可运行示例见[自定义列模板](/examples/table.html?framework=vue#example-13)和[自定义表头与排序](/examples/table.html?framework=vue#example-14)。

```vue
<script setup lang="ts">
import { CsdnButton, CsdnIcon, CsdnPopover, CsdnTable, CsdnTableColumn, CsdnTag } from "csdn-ui/vue";
interface User { date: string; name: string; address: string }
const tableData: User[] = [
  { date: "2016-05-03", name: "Tom", address: "No. 189, Grove St, Los Angeles" },
];
const handleEdit = (index: number, row: User) => console.log(index, row);
const handleDelete = (index: number, row: User) => console.log(index, row);
</script>

<template>
  <CsdnTable :data="tableData" style="width: 100%">
    <!-- @vue-generic {User} -->
    <CsdnTableColumn label="Date" width="180">
      <template #default="scope">
        <div style="display: flex; align-items: center; gap: 10px">
          <CsdnIcon name="clock" />
          <span>{{ scope.row.date }}</span>
        </div>
      </template>
    </CsdnTableColumn>
    <!-- @vue-generic {User} -->
    <CsdnTableColumn label="Name" width="180">
      <template #default="scope">
        <CsdnPopover effect="light" trigger="hover" placement="top" width="auto">
          <template #default>
            <div>name: {{ scope.row.name }}</div>
            <div>address: {{ scope.row.address }}</div>
          </template>
          <template #reference>
            <CsdnTag>{{ scope.row.name }}</CsdnTag>
          </template>
        </CsdnPopover>
      </template>
    </CsdnTableColumn>
    <!-- @vue-generic {User} -->
    <CsdnTableColumn label="Operations" min-width="170">
      <template #default="scope">
        <div style="display: flex; gap: 8px">
          <CsdnButton size="small" @click="handleEdit(scope.$index, scope.row)">Edit</CsdnButton>
          <CsdnButton size="small" type="danger" @click="handleDelete(scope.$index, scope.row)">Delete</CsdnButton>
        </div>
      </template>
    </CsdnTableColumn>
  </CsdnTable>
</template>
```

- 在 Vue 单文件组件中，把 `<!-- @vue-generic {User} -->` 写在对应列的正上方，Vue 模板类型工具就能按 `User` 检查 `scope.row` 的字段。也可用 `ColumnScope<User>` 标注接收整个插槽参数的函数。
- 单元格的 `$index` 是当前显示顺序中的行下标。排序和筛选后下标会变化，更新接口应使用行数据中的业务 ID。表头的 `$index` 表示列下标。这里的编辑和删除回调只打印参数。
- 原生 HTML 在列元素上设置 `cellRenderer`、`renderHeader` 函数，返回文本或新建的 DOM 节点。建议先配置列再设置 `table.data`，单独替换函数后调用 `table.doLayout()` 刷新。
- React 使用 `renderCell` 和 `renderHeader` 返回 JSX，例如 `renderCell={({ row }) => <time>{row.date}</time>}`。对应的 TypeScript 类型为 `ColumnScope` 和 `ColumnHeaderScope`。

### 处理事件与服务调用

Vue 组件页的事件表会显示回调签名。以树和表格为例，下面的回调可以直接作为组件监听器使用。

```vue
<template>
  <CsdnTree :data="tree" node-key="id" show-checkbox @check="onCheck" />
  <CsdnTable :data="rows" @row-click="onRowClick">
    <CsdnTableColumn prop="name" label="姓名" />
  </CsdnTable>
</template>

<script setup>
import { CsdnTree, CsdnTable, CsdnTableColumn } from "csdn-ui/vue"
import "csdn-ui/style.css"

const rows = [{ id: 1, name: "温宁" }]
const tree = [{ id: 1, label: "研发", children: [{ id: 2, label: "前端" }, { id: 3, label: "后端" }] }]
function onCheck(data, state) {
  console.log(data.label, state.checkedKeys, state.halfCheckedKeys)
}
function onRowClick(row, column, event) {
  console.log(row.id, column?.prop, event.type)
}
</script>
```

从旧版 Vue 示例迁移时，检查使用过 `$event.detail` 的监听器。例如，`@selection-change` 可直接读取选中行数组，`@change` 在分页组件上依次接收页码和每页条数。原生 HTML 和 React 的自定义事件保留 `event.detail`。在 Vue 中给可关闭标签绑定 `@close` 后，请在回调中修改列表或显示状态，以便业务代码可以决定是否关闭。

```js
import { message, notify, messageBox } from "csdn-ui";
const field = document.querySelector("csdn-input");
field.addEventListener("update:modelValue", (event) => {
  console.log("输入后的值", event.detail);
});
async function confirmSave() {
  const answer = await messageBox("保存当前草稿吗？", "保存草稿", "confirm");
  if (answer !== true) return;
  message({ type: "success", message: "已确认", duration: 1800 });
  notify({ title: "提示", message: "可以继续编辑", showClose: true });
}
```

`message` 和 `notify` 都接收字符串、DOM 节点、内容函数或 `Notice` 对象，返回可调用 `close()` 的实例。也可以从 `csdn-ui/vue` 或 `csdn-ui/react` 引入这些服务。选择调用方式时，先看界面上是否要同时保留多条反馈。

| 需求 | 写法 | 默认位置 | 自动关闭 | 关闭图标 |
| --- | --- | --- | --- | --- |
| 保存、复制等操作的简短结果 | `message.success("已保存")` | 顶部居中 | 3000 毫秒 | 隐藏 |
| 带标题、正文或进度的提醒 | `notify({ title: "下载完成", message: "已保存文件" })` | 右上角 | 4500 毫秒 | 显示 |
| 由表单变量控制单个浮层 | `<csdn-message v-model="open" :message="result"></csdn-message>` | 沿用对应服务 | 沿用对应服务 | 使用 `show-close` 调整 |

每次调用服务都可新增一条反馈。标签的 `v-model` 则对应当前实例，关闭时向模型写回 `false`。声明式用法的标签留在原处，内容放在浮层中，所以插槽、事件与框架引用都能继续工作。浏览器支持 Popover API 时，浮层进入浏览器顶层。旧浏览器回退到固定定位，带 transform 或裁剪的上层容器可能限制定位。

```js
import { message, notify } from "csdn-ui";

function warnAboutConflict() {
  message.warning({
    message: "文件已存在",
    grouping: true,
    showClose: true,
    placement: "top",
  });
}

const reminder = notify({
  title: "导出完成",
  message: "可在下载记录中查看文件。",
  position: "bottom-right",
  duration: 6000,
  progress: { showText: true, strokeWidth: 4 },
  pauseOnHover: true,
  onClick: () => reminder.close(),
});
```

- 消息默认类型为 `info`。通知默认无状态图标。两者都可用 `primary`、`success`、`warning`、`info`、`error` 快捷方法。
- `placement` 支持 `top`、`bottom` 及四角，通知用 `position` 选择四角。同一位置按实际高度堆叠。消息的 `offset` 默认 16 像素，通知的 `offset` 是在基础间距上增加的距离。
- 重复调用 `warnAboutConflict()` 会合并同一容器、位置和文本的消息并累计次数。`message.closeAll("warning")` 只关警告消息，`notify.closeAll()` 关闭全部通知。
- `progress` 显示自动关闭的剩余时间。鼠标移入暂停，移出后继续。`duration: 0` 会保持显示并隐藏计时进度条。展示实际上传进度时，可在 `csdn-notification` 默认插槽内放置绑定上传百分比的 `csdn-progress`。
- 内容默认按纯文本渲染。只有自己编写的固定 HTML 才能显式使用 `dangerouslyUseHTMLString`，不要直接传入用户输入或远程数据。需要复杂内容时优先使用节点、插槽或返回节点的函数。
- `appendTo` 控制服务宿主挂载位置。使用 `customClass` 给宿主添加类名后，外部样式可通过 `.my-notice::part(panel)`、`::part(title)` 和 `::part(close)` 调整外观。

### 确认、输入和加载

`messageBox(text, title, mode)` 保留原有结果。确认返回 `true`，输入模式确认后返回文本，取消返回 `false`。请用严格比较区分空文本和取消。快捷方法 `messageBox.alert`、`messageBox.confirm` 和 `messageBox.prompt` 支持选项对象，取消时需要捕获拒绝结果。

```js
import { loading, messageBox, message } from "csdn-ui";

async function renameFile() {
  try {
    const { value } = await messageBox.prompt("输入新名称", "重命名", {
      inputValidator: (value) => value.trim().length > 0 || "名称不能为空",
      distinguishCancelAndClose: true,
    });
    message.success("新名称为 " + value);
  } catch (action) {
    if (action !== "close" && action !== "cancel") throw action;
  }
}

async function refreshTable(request, table) {
  const mask = loading({ target: table, text: "正在更新" });
  try {
    return await request();
  } finally {
    mask.close();
  }
}
```

`loading()` 默认全屏，同一时间重复调用返回同一个全屏实例。传入 `target` 可限制遮罩范围。`lock: true` 会锁定页面滚动，关闭最后一个锁定实例后恢复之前的样式。

### 在现有容器上显示加载状态

在项目的 HTML 页面里，`v-loading` 会跟随绑定的布尔值显示和移除遮罩。下面的开关可以直接操作示例。容器需要有内容或高度，才能看到局部遮罩。

```html
<csdn-switch v-model="busy" active-text="加载中"></csdn-switch>
<section v-loading="busy" element-loading-text="正在读取报表" style="min-height: 120px">
  上月销售报表
</section>
<script setup>
  const busy = false
</script>
```

在 Vue 的 `<script setup>` 中从 `csdn-ui/vue` 导入 `vLoading`，再用 `ref(false)` 声明状态。Vue 会把 `vLoading` 识别为本地指令。原生 HTML 可以调用 `loading({ target: element })` 并在请求结束时调用返回值的 `close()`。React 可以使用 `<CsdnLoading loading={busy}>…</CsdnLoading>`。

默认遮罩放到当前容器中。`.body` 将它挂在文档上并跟随目标移动，`.fullscreen.lock` 覆盖视口并锁定滚动。指令实例由各自的绑定管理，移除时不会关闭另一个正在使用的全屏服务。提示文本、背景色和图标可用 `element-loading-text`、`element-loading-background`、`element-loading-spinner` 设置。传入 `element-loading-svg` 时只支持基本几何图形，可用 `element-loading-svg-view-box` 指定坐标系。

### 异步确认与外部触发器

在 Message Box 的 `beforeClose(action, instance, done)` 中设置 `instance.confirmButtonLoading = true` 和 `instance.confirmButtonText = "正在保存"`，可防止重复提交。保存成功后调用 `done()`。失败时将加载状态设为 `false` 并恢复按钮文字，让用户重试。取消操作可以直接调用 `done()`。

当提示框和触发按钮分属不同容器时，给 `csdn-tooltip` 或 `csdn-popover` 添加 `virtual-triggering`，再把目标元素赋给 `.virtualRef`。替换参照对象时旧元素上的事件会自动解绑。Popover 默认保留隐藏面板，设置 `persistent="false"` 可在关闭后销毁它。

`CsdnElement.emit` 创建冒泡、可穿过 Shadow DOM 的自定义事件。监听嵌套控件时检查 `event.target`，不要把子控件的更新重复当成父控件的更新。普通点击接收 MouseEvent。`commit` 引发的模型事件区分大小写，在原生 JS 里保持 `update:modelValue` 的拼写。

### 表单和上传联调

在 [表单示例](/examples/form.html) 的「提交与重置」中，选择 Vue 可查看 [完整的 TypeScript 写法](https://github.com/Xiaohaojei568/civic/blob/main/docs/examples/vue/form.vue)。在模板中指定 `<CsdnForm ref="formRef" :model="profile" :rules="rules">`，用 `@click="submitForm(formRef)"` 触发业务提交。每个 `CsdnFormItem` 的 `prop` 对应一个模型字段，支持 `contacts.0.email` 这样的嵌套路径。

```ts
import { ref } from "vue"
import type { FormInstance } from "csdn-ui/vue"

const formRef = ref<FormInstance>()
const submitForm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate((valid, fields) => {
    if (valid) console.log("校验通过", formEl.model)
    else console.log("校验失败", fields)
  })
}
```

- 传回调时，失败可从 `fields?.email?.[0]?.message` 读取首条错误。只检查邮箱可用 `formEl.validateField("email", callback)`。省略回调时用 `try/catch` 接收失败的字段对象。校验事件按字段触发，Vue 监听器接收 `(prop, valid, message)`。
- `FormRules<T>` 可以声明必填、类型、长度、范围、正则和触发时机。自定义 `validator(rule, value, callback)` 完成时调用 `callback()`，失败时调用 `callback(new Error("提示"))`。异步规则可用 `asyncValidator: async (rule, value) => { … }`，抛出错误表示失败。原有的 `validator(value, model)` 简写按参数个数识别。
- `clearValidate()` 清除提示并保留输入。要把异步加载的数据作为重置基准，先传入模型，再调用 `setInitialValues(data)`。`resetFields()` 恢复已记录的值并触发重置。

在 [上传示例](/examples/upload.html) 中，可以先不设置 `action` 和 `http-request`，在本地选择、预览和移除文件。需要保存服务器已有附件时，使用完整文件列表。

```vue
<script setup lang="ts">
import { ref } from "vue"
import { CsdnUpload, CsdnButton, type UploadInstance, type UploadUserFile } from "csdn-ui/vue"

const uploader = ref<UploadInstance>()
const files = ref<UploadUserFile[]>([{ name: "封面.png", url: "/files/cover.png" }])
</script>

<template>
  <CsdnUpload ref="uploader" v-model:file-list="files" action="/api/files"
    :auto-upload="false" multiple>
    <template #trigger>选择附件</template>
    <template #file="{ file }">
      <span>{{ file.name }} · {{ file.status }}</span>
      <button type="button" @click="uploader?.handleRemove(file)">移除</button>
    </template>
  </CsdnUpload>
  <CsdnButton @click="uploader?.submit()">开始上传</CsdnButton>
</template>
```

React 中可通过 `fileList` 和 `onFileListChange` 维护相同的状态。

```jsx
import { useState } from "react"
import { CsdnUpload } from "csdn-ui/react"

export default function Attachments() {
  const [files, setFiles] = useState([])
  return <CsdnUpload action="/api/files" fileList={files} onFileListChange={setFiles}
    renderFile={({ file }) => <span>{file.name} · {file.status}</span>}>
    选择附件
  </CsdnUpload>
}
```

将上例中的 `/api/files` 替换成业务上传地址。默认每个文件发送一次 POST 请求，表单字段名由 `name` 指定，默认值为 `file`。

- 通过 `fileList` 传入已有文件时，至少提供 `name`，预览可提供 `url`。缺少状态时默认为 `success`。保留组件生成的 `uid`，同名文件可以并存。也可以调用 `genFileId()` 创建标识。
- 从原来的 `fileList: File[]` 迁移时，如需直接操作原始文件，读取 `files` 或 `value`。使用完整列表时从 `file.raw` 取值。已有远程记录可以没有 `raw`。
- `handleStart(file)` 仅加入列表。调用 `submit()` 后，带 `raw` 的待上传记录从 `ready` 进入 `uploading`。成功时变为 `success`，`percentage` 为 100，`response` 保存接口响应。失败时 `onError` 收到状态为 `fail` 的记录，列表移除失败项。可保存其 `raw` 并重新调用 `handleStart` 后提交。
- `beforeUpload` 可以返回转换后的 File 或 Blob。返回 false 或拒绝 Promise 时会请求移除该项。若 `beforeRemove` 拒绝，记录仍然保留。调用 `abort(file)` 或 `abort()` 可取消单个或全部请求，已取消文件回到 `ready`。
- 自定义 `httpRequest(options)` 时，可返回 Promise，或通过 `options.onProgress`、`onSuccess`、`onError` 反馈进度和结果。可使用 `options.signal` 取消网络请求，或返回有 `abort()` 方法的对象。浏览器事件通过 `event.detail` 读取数据，`onChange(file, files)` 等组件回调直接接收参数。

## 07 组件生命周期

### 选择基类

`CsdnComponent` 负责创建开放的 Shadow Root、共享样式和响应式渲染。按钮和按钮组直接继承它，自行维护状态和观察列表。普通表单、展示、导航和反馈控件推荐继承 `CsdnElement`，复用属性读取、值提交、外部点击和资源清理。`csdn-icon` 有独立实现，可以单独分发。

1. 浏览器完成自定义元素注册后，已有标签升级。初始特性的回调可能早于连接发生，此时不能依赖 `shadowRoot` 已存在。
2. `connectedCallback` 首次创建渲染根。支持构造样式表时按构造函数和样式内容复用 CSSStyleSheet，否则插入 `<style>`。重新接入同一个元素时复用原有根节点。
3. 基类把 `state` 包成响应式对象，`effect` 执行 `render()`，由 Lit 将模板渲染到 Shadow Root。`CsdnElement.render()` 还会读取内部版本号并调用 `view()`。
4. 特性变化会清掉对应缓存，调用 `changed(name, value)` 并触发刷新。JS 属性走 `write` 时也会调用 `changed`，其第二个参数为 `null`，可用 getter 读取最新内容。普通私有字段变化后需要 `refresh()` 或使用响应式状态。
5. `disconnectedCallback` 停止渲染副作用，`CsdnElement` 同时中止由 `this.signal` 注册的监听。覆写生命周期时调用基类方法，自行清除定时器、观察器和请求。断开并重新插入元素是验证监听是否重复的好方法。

### CsdnElement 常用接口

| 方法 | 行为与注意点 |
| --- | --- |
| `str(key, fallback)` | 读取字符串，特性缺失时使用后备值 |
| `num(key, fallback)` | 数字转换，非有限值回退。空字符串会转为 0 |
| `has(key)` | 检查存在并排除字符串 false |
| `read(key, fallback)` | 优先读 JS 缓存，否则尝试解析数组或对象形式的 JSON |
| `write(key, value)` | 保存原始 JS 值并刷新，适合对象、数组与非字符串类型 |
| `value`、`modelValue` | 默认模型的两个访问器 |
| `commit(value, change)` | 拦截禁用与只读，赋值后依次发出模型更新、input 和可选的 change |
| `emit(name, detail)` | 发出 CustomEvent，返回 dispatchEvent 的布尔结果 |
| `watchOutside(close)` | 指针在外部按下或按 Escape 时执行回调，建议连接时注册 |
| `css(extra)` | 将共享控件样式与局部样式拼接，传给 `protected styles` |

`define(name, Constructor, extra)` 自动添加 `csdn-` 前缀，并合并共享的 `observedAttributes` 与用空格分隔的扩展特性。把影响渲染的新 HTML 特性加入观察列表。只加 getter 而遗漏观察时，首次读取经常正确，后续调用 `setAttribute` 却看不到刷新。

## 08 命名、样式与主题

### 组合类名

`useNamespace("button")` 默认使用 `csdn` 前缀。传入第二个参数可指定其他前缀，也能传入响应式引用。修改类名前缀不会自动改动已经注册的元素名或 CSS 选择器。以 `const ns = useNamespace("button")` 为例。

| 调用 | 结果 |
| --- | --- |
| `ns.b()`、`ns.b("group")` | `csdn-button`、`csdn-button-group` |
| `ns.e("icon")` | `csdn-button__icon` |
| `ns.m("primary")` | `csdn-button--primary` |
| `ns.be("group", "icon")` | `csdn-button-group__icon` |
| `ns.bm("group", "small")` | `csdn-button-group--small` |
| `ns.em("icon", "small")` | `csdn-button__icon--small` |
| `ns.bem("group", "icon", "small")` | `csdn-button-group__icon--small` |
| `ns.is("disabled", true)` | `is-disabled` |
| `ns.is("disabled", false)` | 空字符串 |
| `ns.cssVarName("color-primary")` | `--csdn-color-primary` |
| `ns.cssVarBlockName("color")` | `--csdn-button-color` |

`ns.is("active")` 省略第二个参数会生成状态类，显式传入 `undefined` 会返回空字符串。拼接时常用 `[ns.b(), ns.m(this.type), ns.is("disabled", this.disabled)].filter(Boolean).join(" ")`。`ns.cssVar` 和 `ns.cssVarBlock` 将键值对象转换为带前缀的 CSS 变量对象，会略过空值。

### 提前加载主题变量（可选）

组件首次注册时会提供默认主题。如果首屏的其他元素要在组件注册前使用 `--csdn-*` 变量，可在应用入口添加 `import "csdn-ui/style.css";`。静态站点可把 `style.css` 复制到 `/csdn-ui/`，再在 `<head>` 中写 `<link rel="stylesheet" href="/csdn-ui/style.css">`。两种方式都支持在 `:root` 或组件的祖先容器上覆盖变量。

### 按作用范围复用样式

1. `src/styles/theme.css` 定义跨组件共享的主色、文本、边框、背景、尺寸、圆角和阴影。业务主题在外部祖先节点覆写这些变量。
2. `src/styles/controls.css` 维护 `CsdnElement` 通用外观，例如 `--accent`、`--height`、`--surface`、`--line`、`--radius`、`--halo` 和 `.btn`。先检查这里是否已有相同规则。
3. 组件专用的布局和状态写在对应目录的 CSS，使用 `import styles from "./Example.css?inline"` 获取文本。继承 `CsdnElement` 时写 `protected styles = this.css(styles)`，直接继承 `CsdnComponent` 时按需自行组合。定义样式要早于首次挂载。
4. 组件外的普通选择器不会直接命中 Shadow Root 内的元素。局部覆盖优先选择 CSS 变量或组件明确暴露的 `::part`。调试时展开 Shadow Root，检查计算值从哪个祖先继承。

```css
.order-panel {
  --csdn-color-primary: #146c61;
  --csdn-fill-color-light: #eef8f5;
  --csdn-component-size: 38px;
  --csdn-border-radius-base: 10px;
}
.order-panel csdn-button::part(button) {
  font-weight: 600;
}
```

默认主色为 `#5754d9`，小号、默认、大号的基准高度分别是 28、36、40 像素。文档站深色配置位于 `docs/.vitepress/theme/style.css` 的 `:root.dark`，会同步覆盖背景、文本、边框和强调色。独立应用需要自行提供对应变量。检查悬停、键盘焦点、只读、禁用、加载、长文本、窄屏和深色模式。

## 09 新增一个组件

下面使用教学用的 `csdn-counter` 说明完整修改路径。当前目录中没有注册这个标签。先约定它接收数值，点击增加 1，可通过 `increment-label` 自定义按钮提示，禁用或只读时不能增加。

### 第一步，实现自定义元素

创建 `src/package/Form/Counter.ts`。使用函数监听时保留实例上下文，原生按钮显式指定 `type="button"`，避免在表单中意外提交。

```ts
import { CsdnElement, define, html } from "../../utils/CsdnElement";
import { useNamespace } from "../../utils/useNamespace";
import styles from "./Counter.css?inline";

const ns = useNamespace("counter");

class Counter extends CsdnElement {
  protected styles = this.css(styles);

  protected view() {
    const n = Number(this.value);
    const current = Number.isFinite(n) ? n : 0;
    const blocked = this.disabled || this.has("readonly");
    return html`
      <div class=${ns.b()}>
        <output aria-live="polite">${current}</output>
        <button class="btn" type="button"
          aria-label=${this.str("increment-label", "增加")}
          ?disabled=${blocked}
          @click=${() => this.commit(current + 1)}>+1</button>
      </div>
    `;
  }
}

define("counter", Counter, "increment-label");
declare global {
  interface HTMLElementTagNameMap {
    "csdn-counter": Counter;
  }
}
```

在同一目录创建 `Counter.css`。共享按钮状态、交互颜色和控件高度由 `this.css` 引入，局部样式仅负责排列和数值宽度。

```css
:host { display: inline-block; }
.csdn-counter { display: inline-flex; align-items: center; gap: 10px; }
.csdn-counter output {
  min-width: 3ch;
  text-align: end;
  font-variant-numeric: tabular-nums;
}
```

Lit 模板里的 `?disabled` 写布尔特性，`.value` 写 JS 属性，`@click` 注册监听，普通插值显示文本。`view()` 只描述当前状态，更新数据放在事件回调里。示例的空值按 0 展示，提交时发出数值。

### 第二步，注册所有入口

在 `src/elements.ts` 引入模块。实现文件的 `define()` 通过 `src/utils/registry.ts` 记录构造函数，主入口调用 `registerElements()` 注册全部声明。按需入口传入明确的标签列表，避免同一文件中其他控件一起注册。

```ts
import "./package/Form/Counter";
```

在 `src/adapters/vue-components.ts` 添加 Vue 包装组件。`src/vue.ts` 会导出它，并在安装插件时全局注册。

```ts
export const CsdnCounter = vueComponent("csdn-counter");
```

在 `src/adapters/react-components.ts` 添加 React 包装组件。`src/react.ts` 会同时提供具名导出和默认组件集合。

```ts
export const CsdnCounter = reactComponent("csdn-counter");
```

两个包装组件分别位于不同模块，因此可以使用同一个导出名。默认 `value` 加 `update:modelValue` 已覆盖这里的模型。如果要新增 `v-model:range` 这样的具名模型，还需要决定目标属性、空值、具体回写事件及 React 回调名，逐一检查第 6 章列出的映射和测试。

`scripts/component-sources.mjs` 从 `HTMLElementTagNameMap` 找到标签对应的实现。`scripts/component-entries.mjs` 结合 API 分组和包装组件名，生成原生组件路径、框架入口的具名导出和类型声明。若内部模板还会实例化其他自定义元素，把对应依赖加入注册列表，例如分页中的每页条数选择器。构建后检查 `dist/npm/components/counter.js`、`dist/npm/vue/counter.js` 和 `dist/npm/react/counter.js`。

### 第三步，补充目录和 API

在 `docs/data/catalog.ts` 的表单分组插入 `{ slug: "counter", title: "计数器", name: "Counter" }`，再在 `docs/.vitepress/theme/gallery/preview.ts` 的 `art` 添加同名预览，例如 `counter: paper + txt("3   +1", 56, 20)`。预览只使用内置图形，避免把用户输入拼进 SVG。

在 `docs/data/api/form.ts` 里复用 `shared.ts` 的辅助函数，按需补入导入项。将以下条目加入 `form` 对象。

```ts
counter: control("number", "当前计数。", "0", [
  disabled,
  readonly,
  str("increment-label", "增加按钮的无障碍名称。", "增加"),
]),
```

`control` 自动补齐通用模型、值属性和三种值事件。仅用于实际提供这些行为的控件。新建展示组件时直接写 `props`、`slots` 等实际存在的字段。若主标签与文件名不同，例如布局主题对应 `csdn-row`，显式提供 `tag`。

### 第四步，添加运行示例

新建 `docs/examples/setup/counter.html`。下面的片段提供页面介绍和组合示例。`docs/examples/[slug].md` 会为所有组件生成页面骨架。另建 `docs/examples/scripts/counter.js`，内容为 `const count = 3;`。

```html
<p class="intro">设置计数初值，点击按钮后观察当前值。</p>
<section data-script="counter">
  <h2>点击增加计数</h2>
  <template>
    <csdn-counter v-model="count"></csdn-counter>
    <output>当前计数 <b v-text="count"></b></output>
  </template>
  <script setup src="../scripts/counter.js"></script>
</section>
```

参照同目录的 `input-number` 示例，分别创建以下三个文件。

| 文件 | 要点 |
| --- | --- |
| `docs/examples/html/counter.html` | 导入 `/csdn-ui/index.js`，监听 `update:modelValue` |
| `docs/examples/vue/counter.vue` | 导入 `CsdnCounter`，声明 `const count = ref(3)`，使用 `<CsdnCounter v-model="count" />` |
| `docs/examples/react/counter.jsx` | 导入 `CsdnCounter`，声明 `const [count, setCount] = useState(3)`，使用 `<CsdnCounter value={count} onValueChange={setCount} />` |

按照第 10 章在 `docs/examples/variants.mjs` 与 `docs/examples/usage.mjs` 增加至少两个标题不同的用法及对应说明。重启文档站后访问 `/examples/counter.html`，确认三种环境均能操作。

### 第五步，验证行为

- 给 `tests/catalog.html` 和 `tests/frameworks.html` 添加计数器的交互断言，并核对目录数量。检查初始值为 3，点击内部按钮后控件与外部输出都为 4，禁用后再点击仍为 4。
- 在 `tests/binding.html` 验证脚本赋值可更新组件、用户操作能回写，并检查销毁作用域之后没有回写。
- 运行 `pnpm run docs` 和 `pnpm run build`，再按第 12 章执行浏览器回归。只改样式时也要检查最窄布局和键盘导航。

## 10 维护示例与接口表

### 分项示例与三端源码

每个组件先讲单项用法，再展示组合场景，最后是可检索的 API 表。打开 `/examples/checkbox.html?framework=react#example-3` 可以直达 React 的第 3 个多选框示例。框架选择由查询参数保存，`#example-3` 对应本页第 3 个用法，`#examples` 定位组合示例，`#api` 定位接口表。

1. 在 `docs/examples/variants.mjs` 中找到主题。普通单控件用 `set`，每行依次填写小节名、属性、子内容、可选的初始模型。输入类使用 `field`，每行依次填写小节名、属性和初值。需要同时比较多个控件时，用 `sample` 包含多个 `c` 节点。弹窗类通过 `trigger` 创建独立的打开按钮和布尔状态。
2. 在 `docs/examples/usage.mjs` 中使用相同的主题和标题补充说明。先说明操作目标，再指出关键参数，最后给出可复现的点击步骤和期望值。反引号内的属性名会按所选框架展示。不要在多个相邻示例之间依赖隐式的状态或相同的元素 ID。
3. `docs/.vitepress/config.ts` 在开发启动和站点构建时调用 `scripts/variants.mjs`，写入 `docs/examples/.variants/主题名/`。`meta.json` 记录标题、描述和锚点。每个 Vue 和 React 小节拥有可编译的源文件，展示代码取自同一文件。HTML 的项目简写使用 `compileDemo()` 编译，原生 HTML 提供完整模块页面。这个目录是缓存，无需手改或提交。
4. 每节使用自己的状态。数组和对象通过静态变量传入，React 的静态选项放在组件函数外，避免重渲染后表格丢失原行对象。HTML 的 `v-text.json`、Vue 和 React 的 `JSON.stringify` 显式显示数组、对象和空值。只展示适合公开的演示数据，密码和验证码不在旁边回显。
5. `pnpm run docs:check` 会检查主题、标题和说明能否一一对应。`tests/usage.js` 在三种框架中逐节检查目录、描述、组件、源码与复制入口，并对表格、树、日期等做交互回归。新增可操作的示例后建议同步添加检查。

例如给日期选择器增加一个范围示例，在 `field` 的数组中添加这一项即可。

```js
["项目周期", { type: "daterange" }, ["2026-05-12", "2026-05-16"]]
```

在说明表里添加相同标题，明确左侧修改开始日期、右侧修改结束日期。打开该节切换 HTML、Vue、React，确认当前值为包含两个日期字符串的数组。HTML 的“原生 HTML”应含完整的文档和模块引用，不依赖 Vite 插件。图片类示例使用站点的 `/csdn.svg` 或 `/landscape.svg`，复制到业务页面时请换成实际资源路径。

### 复选框与树的选中规则

| 场景 | 推荐写法 | 应观察到的结果 |
| --- | --- | --- |
| 单个复选框 | `v-model="send"`，初始值为布尔值 | 用户点击切换真假。`indeterminate` 仅表示半选外观，点击后清除 |
| 组内全选 | `csdn-checkbox-group` 设置 `show-check-all`，模型为数组 | 可选项有一部分被选中时显示横线。全选跳过禁用项，并遵守 `min`、`max` |
| 树和虚拟树 | `show-checkbox` 搭配唯一的 `node-key` | 完整选中键用 `getCheckedKeys()`，半选键用 `getHalfCheckedKeys()`。`setCheckedKeys(keys)` 适合批量回显 |
| 树形下拉 | 给 `csdn-tree-select` 设置 `multiple` 或 `show-checkbox` | 勾选会双向联动。半选的父节点不写入结果。`check-strictly` 可改成父子独立 |
| 表格与穿梭框 | 表格使用选择列，穿梭框按两侧列表分别勾选 | 部分选择时表头或当前列表标题出现横线 |

`src/utils/treeSelection.ts` 在完整数据上先向下传递勾选意图，再向上统计可用子项。折叠、搜索及虚拟滚动仅改变显示范围。禁用子项不参与父节点的全选判定。数据中的 `id` 与绑定数组中的键要使用相同类型。只选择设计时，父级产品研发显示横线。再选择前端，已禁用的后端保持原状，产品研发变成全选。

### 日期、时间与下拉面板

- `src/utils/PopupElement.ts` 处理打开、定位、外部点击、焦点离开、Escape 和断开时的监听清理。支持 Popover 的浏览器使用顶层面板。共享外观位于 `src/styles/controls.css`，具体选择器的布局在 `Fields.css` 和 `Pickers.css`。
- `DateField.ts` 处理文本输入和日历，日期用 `YYYY-MM-DD`，月用 `YYYY-MM`，年用 `YYYY`，周用 ISO 周编号如 `2026-W21`。时间精确到分钟，日期时间用 `2026-05-12T14:20`。传入 `min` 和 `max` 时要与当前类型的格式一致。
- `daterange`、`monthrange`、`yearrange` 和 `datetimerange` 使用起止数组。时间范围用 `is-range`。先选左端再选右端，也可以直接编辑右端。若已存在结束值，选择开始值时不能晚于它。可先改结束值或清空后另选。日期点选即提交，含时间的面板通过确定提交草稿。取消或 Escape 会放弃尚未确认的修改。
- `csdn-time-select` 从 `start` 到 `end` 按 `step` 生成列表，`min-time` 和 `max-time` 决定其中哪些时刻可选。与可以逐分钟选择的 `csdn-time-picker` 适用于不同的输入习惯。
- 在 390 像素宽度检查日期时间面板的底部确认区，切换到宽屏检查左右排列。再验证清空、闰日、跨月、切换年、禁用、只读和时间边界。


### 一个主题的文件关系

分页组件的 `slug` 是 `pagination`，在浏览器中访问 [分页示例](/examples/pagination.html)。第二段组合示例使用 `data-script="pagination-native"` 对应 `pagination-native.js`，并通过 `id="native"` 提供直达锚点。独立作用域中的变量可以同名，DOM 的 `id` 仍应保持全页唯一。

```text
docs/data/catalog.ts                      分类、中文名、英文名、slug
docs/.vitepress/theme/gallery/preview.ts   首页卡片中的 SVG
docs/data/api/data.ts                      分页属性、事件和方法
docs/examples/[slug].paths.ts              按组件目录生成动态路由与页面数据
docs/examples/[slug].md                    组件页面共享模板
docs/examples/setup/pagination.html         页面介绍、HTML 片段和脚本引用
docs/examples/scripts/pagination.js         第一段组合示例的逻辑
docs/examples/scripts/pagination-native.js  第二段组合示例的逻辑
docs/examples/html/pagination.html          可单独运行的原生模块页面
docs/examples/vue/pagination.vue            Vue 单文件组件
docs/examples/react/pagination.jsx          React 默认导出组件
```

VitePress 通过 `docs/examples/[slug].paths.ts` 为每个组件及快速上手生成路由。脚本从 `setup/` 片段提取介绍，结合示例元数据写入页面标题、描述和 frontmatter。`[slug].md` 将当前 `slug` 交给 `ComponentPage.vue`，页面标题、示例说明和接口表可以在构建时渲染。

浏览器挂载后，`demos/DemoList.vue` 调用 `demos/loadDemos.ts`，按主题和当前框架加载示例模块。HTML 模式下，分项示例和首个组合示例都能切换到完整原生页面。Vue 和 React 模式各自加载对应包装组件，展示全部分项示例和一个组合示例。切换框架或离开页面时，示例会清除状态绑定或卸载应用。框架切换用 `?framework=vue` 或 `?framework=react`，跳转接口区时把 `#api` 放到查询参数之后。

### 维护组件示例和使用说明

首页支持按中文名、英文名或标签搜索组件，顶栏可以搜索站点文档。组件页左侧按分类列出其他组件，右侧列出当前页面的小节。在窄屏上使用 VitePress 的「组件目录」导航。切换框架会保留页面锚点。

1. 在 `docs/examples/variants.mjs` 写已有的基础形态，在 `docs/examples/usage.mjs` 为同名小节补充操作说明。说明中用反引号标记参数名。
2. 在 `docs/examples/guides/complete.mjs` 中使用 `add(slug, name, description, ...nodes)` 补充使用场景。单个组件可以用 `preview`，带触发按钮的弹层可以用 `scope`。同一组件内的示例标题必须唯一。
3. 节点由 `c(tag, props, children, model)` 描述。tag 去掉 csdn- 前缀。对象和数组由生成器声明为变量，model 是双向绑定初值。一个示例内部可以在后续节点的属性名前加冒号以引用前一节点的状态。例如进度条把 `:percentage` 绑定到滑块的 amount。添加字段时核对 `scripts/variants.mjs` 中的变量名。
4. 表单的配置在 `docs/examples/guides/form.mjs`，字段、规则和按钮由 `scripts/form-examples.mjs` 输出为各框架的原生写法。一个表单项的 prop 对应模型中一个键。使用数字边界时显式声明 number 或 integer。跨字段规则用 validator(value, model)，动态字段要给每行独立稳定的键。首次绑定的模型值用于重置。
5. 修改生成器、示例目录或清单后，重启 `pnpm dev` 使 VitePress 重新生成示例缓存。将新用法追加到末尾，可以保留已有的 `#example-N` 链接。
6. 运行 `pnpm run docs` 刷新接口文档和 `docs/EXAMPLES.md`。执行 `pnpm run docs:check` 校验示例标题、说明、组件导出和文档内容。再按第 12 章构建并验证站点，在预览服务中通过 `/tests/catalog.html?native=1` 逐段回放原生 HTML。实际交互断言集中在 `tests/usage.js`。

### API 数据结构

从[组件总览](/)进入组件页，或在仓库的 `docs/api/README.md` 中按分类查阅 API。修改公开接口时，同步更新参数表、示例与测试，核对默认值、状态回写和交互结果。

`docs/data/api/shared.ts` 定义 `Api` 和 `Row`。`basic.ts`、`form.ts`、`data.ts`、`navigation.ts`、`feedback.ts` 分别维护各组数据。`registry.ts` 合并为按 slug 查询的字典，网页表格和离线表都使用这份字典。

| 数据项 | 辅助方法 | 编写要求 |
| --- | --- | --- |
| `props` | `p`、`str`、`num`、`bool`、`model` | 写清类型、可选值、默认值、格式及继承条件 |
| `events` | `event(name, type, description)` | 说明触发时机和参数结构，区分原生事件与 detail |
| `methods` | `method(name, description, returnType)` | 名称包含参数签名，异步方法标明 Promise 结果 |
| `slots` | `slot(description, name)` | 指出默认内容与具名插槽放置位置 |
| `children` | 标签到 Api 的映射 | 写父组件如何消费子元素，区分实际组件与仅提供配置的标记 |
| `tag` | 完整的 `csdn-` 标签 | 只在默认推导不正确时覆盖 |

`pnpm run docs` 生成 `docs/api/README.md` 和各分类 Markdown。总表提供主标签、框架导出以及三套源码入口。分类表列出主标签与子标签，`—` 表示未列出固定默认值。不要只编辑生成的表格，下次生成会覆盖它。

`pnpm run docs:check` 比较目录与 API、四个示例目录、实际脚本引用、Vue 与 React 的标签和导出名，以及已经生成的 Markdown。它会发现失配和孤立脚本。该检查依赖入口使用现有的直接导出形式，调整适配器生成方式时同步修改 `scripts/build-docs.mjs`。它无法证明每个属性的行为都符合描述，改动交互时还要补浏览器断言。

## 11 独立图标库

`src/icons/glyphs.ts` 保存图标名字、中文标签、分类、主路径和可选细节路径。画布为 24 × 24，使用圆角描边。`getIcon` 查找时会忽略大小写、连字符和下划线，因此新增名称要避免归一化后重名。`iconSvg` 未找到名称时返回空字符串，默认线宽 1.8，范围限制在 0.5 到 4。双色只改变细节路径。

```html
<csdn-icon name="rocket" size="28" variant="duotone"
  color="#5754d9" accent="#0ba88f" label="启动"></csdn-icon>
<csdn-button icon="search" circle aria-label="搜索"></csdn-button>
```

图标没有 `label` 时按装饰处理。纯图标按钮应在按钮本身提供名称。加载图标可使用 `spin`，独立组件支持减少动态效果的系统偏好。

1. 在 `paths` 中新增一项，检查分类、中文搜索词、线宽和双色。主色与细节路径分开，单色图标可省略最后一项。
2. 在 [图标库](/icons.html) 预览浅色、深色、线框、双色和小尺寸。检查 `tests/binding.html` 的预期数量与图标唯一性。
3. 运行 `pnpm run build:icons`。模块 `dist/icons/csdn-icons.js` 可单独引入并注册 `csdn-icon`，同目录生成类型声明、使用说明、`svg/` 单文件及 `csdn-icons.svg` 符号集合。
4. 使用静态符号时写 `<svg width="24" height="24"><use href="/icons/csdn-icons.svg#csdn-rocket"></use></svg>`。发布时将最新的 `dist/icons` 复制到站点的 `icons` 目录。

## 12 测试与回归

### 单项测试与简写片段

运行 `pnpm run test:dev` 启动独立测试服务，使用终端打印的地址访问下列路径。`tests/vite.config.ts` 为这些 HTML 测试页提供简写编译和静态资源。`pnpm dev` 启动的是 VitePress 文档站，完整的组件目录和跨框架浏览器回归需要使用下文的构建产物。

| 路径 | 覆盖内容 | 通过条件 |
| --- | --- | --- |
| `/tests/feedback.html` | 消息与通知定位、自动关闭、合并、进度、输入校验、嵌套弹层、滚动锁 | 显示 PASS |
| `/tests/selection.html` | 半选传播、禁用、全选、日期区间、时间限制与键盘关闭 | 失败数为 0 |
| `/tests/setup.html` | 顶层变量、局部同名变量、赋值、类型与独立区域 | 失败数为 0 |
| `/tests/binding.html` | 指令、模型、动态插入和移除、作用域、图标 | 失败数为 0 |
| `/tests/button.html` | 主色、外观、禁用、加载、原生类型和键盘 | 自动项通过，再点击“测试取消提交”核对最后一项 |
| `/tests/.snippets/button-basic.html` | 从 HTML 模板和脚本提取的单段示例 | 先执行 `pnpm run test:snippets`，确认示例能独立挂载并响应交互 |

每次增删组合示例或修改绑定脚本后，重新运行 `pnpm run test:snippets`。脚本按 `data-script` 命名快照，例如 `button-basic` 对应 `tests/.snippets/button-basic.html`。修改表单、树或其他公开实例接口时，另执行 `pnpm run build` 和 `pnpm run test:instances`，检查 HTML、Vue 和 React 的导出、方法和状态同步。

### 检查闲置代码

运行 `pnpm exec tsc` 可以检查未使用的局部变量和参数。需要检查闲置模块、导出与依赖时，可选择在项目根目录执行下列命令。扫描工具使用独立版本的 TypeScript，不改动项目的编译器版本。

```sh
pnpm --package=typescript@5.9.3 --package=knip@5.64.0 dlx knip --config knip.json --no-progress
```

`knip.json` 显式标出动态加载的文档、测试和框架示例入口。新增入口时同步更新清单。判断是否删除时，再对照 `import.meta.glob`、自定义元素注册、声明文件、公共导出和 CSS 变量。只在仓库外使用的接口、模板中按字符串加载的文件，都可能没有直接的 TypeScript 引用。示例脚本是否有页面使用由 `pnpm run docs:check` 另行核对。

### 验证构建产物

```sh
pnpm run build:site
pnpm run test:consumer
pnpm preview
```

将下列路径接在 `pnpm preview` 打印的站点地址后面。测试页通过 iframe 逐页执行脚本，等到显示完成后再查看结果。

| 路径 | 核对内容 |
| --- | --- |
| `/tests/catalog.html` | 打开组件目录和 HTML 示例，检查 API、源码展示、交互与窄屏布局 |
| `/tests/catalog.html?native=1` | 额外切换到原生 HTML，并验证独立页面的挂载和初值 |
| `/tests/catalog.html?snippets=1` | 逐段回放 `test:consumer` 编译到 `dist/site/tests/snippets/` 的组合示例，可与 `native=1` 一起使用 |
| `/tests/frameworks.html` | 检查 Vue 和 React 文档的入口切换、示例及组件交互 |
| `/tests/frameworks.html?package=1` | 使用实际构建的组件包，验证独立应用的全量和按需入口 |

确认每个报告的失败数为 0。出现失败时先复制报告中的组件名，打开对应独立页面重现，再检查浏览器控制台的第一条错误。

`tests/build-consumer.mjs` 从 `docs/.vitepress/theme/reference/start-source.ts` 读取快速上手的代码，并建立三个临时项目。每个项目通过 `node_modules/csdn-ui` 解析同一份包的不同入口，静态 HTML 则直接引用站点文件。这能发现开发别名掩盖的导出、类型和相对路径问题。四种接入方式各检查全量与按需引入、按钮交互和无关组件的注册状态。

`pnpm run test:consumer` 会将测试页面写入 `dist/site/`。验证结束后停止预览，重新执行 `pnpm run build:site`，确保部署的站点中不含测试应用。

### 人工检查清单

- 从首页搜索一个中文名和一个英文名，切换网格、列表、收藏，刷新后检查偏好是否保留。切换框架进入示例，再通过顶栏返回组件总览。
- 在“快速上手”中切换框架和引入方式，确认安装命令一致、组件路径正确，点击“增加”后数量从 3 变为 4。在“分页”第二个示例中输入页码，确认第一组页码不变。
- 检查复制代码后的缩进、变量声明和脚本来源，确认默认主题在首次注册组件后生效。依次进入 API 属性、方法、事件及子组件锚点，用不存在的名称筛选后清空。
- 至少检查一次窄屏、放大文字、键盘 Tab 与 Enter、弹层 Escape、明暗主题和长内容。手册中的长代码块和表格可以内部横向滚动，页面整体不应被撑宽。
- 重新连接同一实例，检查监听器、提示浮层、定时器和对外事件是否成倍增加。上传与网络类控件另用受控测试接口验证成功、错误和中断。

## 13 打包与交付

### 了解包结构

仓库根目录的 `package.json` 保留 `private: true`。执行 `pnpm run build` 后，`scripts/build-library.mjs` 在 `dist/npm/` 写入发布包的 `package.json`，由其中的 `exports` 指向组件入口。三个入口共用底层组件、主题和类型声明。Vue 和 React 设为可选的对等依赖，框架适配器仅在使用对应入口时加载。安装阶段无需检测项目框架或修改用户文件。

| 公开路径 | 构建产物 | 用途 |
| --- | --- | --- |
| `csdn-ui` | `dist/npm/index.js` | 注册所有自定义元素，提供 `bindModel` 和公共服务 |
| `csdn-ui/components/button` | `dist/npm/components/button.js` | 注册原生按钮组件 |
| `csdn-ui/vue` | `dist/npm/vue/index.js` | Vue 插件、具名组件、服务和指令 |
| `csdn-ui/vue/button` | `dist/npm/vue/button.js` | Vue 按钮组件 |
| `csdn-ui/react` | `dist/npm/react/index.js` | React 组件集合、具名组件和服务 |
| `csdn-ui/react/button` | `dist/npm/react/button.js` | React 按钮组件 |
| `csdn-ui/style.css` | `dist/npm/style.css` | 可选，用于在组件注册前加载主题变量 |

带构建哈希的 JavaScript 文件是各入口实际引用的共享模块。类型声明由 TypeScript 和 `scripts/public-types.mjs` 生成。包内保留 `THIRD_PARTY_NOTICES.txt` 以及仓库的 `README.md`。更新安装步骤、样式路径或代码示例后，重新构建并核对 npm 首页展示的说明。

### 确认版本与预演发布

发布命令读取仓库根目录 `package.json` 的 `version`，不会自动递增。若已填写本次要发布的新版本，可直接使用。上一个版本发布成功后，准备下一次补丁更新时可运行一次 `npm version patch --no-git-tag-version`。已发布过的版本号即使撤包也无法复用。

在仓库根目录执行以下命令，可预览构建结果和发布选项。预演不上传文件，账号权限和版本冲突以正式发布时 npm 的响应为准。

```sh
pnpm run release --dry-run
```

检查清单中是否包含上表的入口、共享模块、类型声明、包描述、使用指南和第三方声明。文档站、测试、示例目录与独立 SVG 集单独交付。需要在三个独立项目验证安装时，先用 `pnpm run pack:prod` 生成本地压缩包，再运行 `pnpm run test:install`。

### 发布到公共 npm

在 npm 账号设置中[启用双重身份验证（2FA）](https://docs.npmjs.com/configuring-two-factor-authentication/)。在仓库根目录登录 npm，确认当前账号有权发布 `csdn-ui`。已登录时可直接运行第二行。

```sh
npm login --registry=https://registry.npmjs.org/
npm whoami --registry=https://registry.npmjs.org/
```

核对包名、版本和对外分发许可后，执行以下命令并按 npm 提示完成身份验证。

```sh
pnpm run release
```

命令先运行 `pnpm run build`。类型检查或构建失败时立即停止。成功后直接发布 `dist/npm/` 到 npm 官方注册表，无需手动生成压缩包。发布后查询版本标签。

```sh
npm dist-tag ls csdn-ui --registry=https://registry.npmjs.org/
```

确认 `latest` 指向本次发布的版本。在全新的应用中运行 `npm install csdn-ui` 和 `npm ls csdn-ui`，再用第 2 章的导入示例核对实际安装结果。

### 每个目录交付给谁

| 目录 | 用途 | 部署注意 |
| --- | --- | --- |
| `dist/site/` | VitePress 文档站 | 保留入口 HTML、`assets/`、`csdn-ui/` 和 `examples/`，默认按站点根路径部署 |
| `dist/npm/` | 统一的 npm 包 | `pnpm run release` 直接发布该目录。原生静态站点复制 `index.js` 和 `core/`，按需引入时另复制 `components/` |
| `dist/site/examples/html/` | 无需框架编译器的完整页面 | 同站点根目录需要有 `/csdn-ui/` |
| `dist/icons/` | 独立图标库 | 可以只部署图标模块，或按需取单个 SVG |
| `docs/` | VitePress 源码与离线参考 | 手册在 `developer.md`，离线索引在 `api/README.md` 和 `EXAMPLES.md` |

`docs/.vitepress/config.ts` 控制站点标题、导航、侧栏、站内搜索、开发别名及输出路径。VitePress 根据 Markdown 文件和动态路由生成页面。`docs/examples/html/` 的独立示例需要 `/csdn-ui/` 路径，配置中的 `buildEnd` 会把完整 HTML 和所需的原生入口、主题、共享模块复制到 `dist/site/`。`docs/api/` 和 `docs/EXAMPLES.md` 供离线阅读，不会生成重复页面。

组件库通过 `scripts/build-library.mjs` 单独构建，三个环境共享底层实现。Vue 和 React 保留为外部依赖，随后由 TypeScript 输出声明文件。其他应用通过 npm 包或已部署的静态文件解析模块，无需复制文档站的开发别名。

### 发布前检查

1. 更新源文件和 API 数据，运行 `pnpm run docs`。确认生成的差异只包含预期组件。
2. 运行类型检查、站点构建、独立片段和框架回归。变更图标时检查图标数、路径及类型文件。为兼容性变化记录旧写法、新写法和迁移步骤。
3. 需要交付版本时，核对 `dist/npm/package.json` 的包名、版本、`exports`、可选依赖和发布配置。构建只准备本地文件，不自动发布到外部注册表。
4. 发布前停止临时预览并重新运行 `pnpm run build:site`。核对没有测试应用，直接刷新一个深层示例 URL，检查控制台和网络面板中的资源请求。
5. 目前站点、图标和独立 HTML 使用绝对根路径。部署到子目录时统一调整 VitePress 的 `base`、文档链接、资源路径和服务器映射，再验证带查询参数和锚点的深层页面。

## 14 排错与边界

| 现象 | 排查顺序 |
| --- | --- |
| 标签出现但内容为空 | 在控制台运行 `customElements.get("csdn-button")`，检查入口返回码、首个模块错误、注册导入及 `shadowRoot` |
| TS 报基类上没有 state | 确认继承项目的 `CsdnComponent`。基类声明对象，子类使用具体字段初始化 `state`。独立导入了旧包时重新构建类型 |
| 改了特性但外观没变 | 核对选中的是宿主还是内部节点，再查 `observedAttributes`、缓存、`changed` 和视图读取的字段 |
| 按钮的 type 从 DOM 消失 | 宿主消费外观值，检查 `$0.type` 和 `$0.ref.className`。原生类型查看 `$0.ref.type` |
| 模型只显示初值 | 检查环境是否启用插件、路径第一段是否顶层声明、监听事件名是否准确，普通 JS 应更新返回的 `state` |
| 切换框架后空白 | 检查 slug、文件名、默认导出、框架入口导出和浏览器动态模块请求。用开发地址和产物地址分别重现 |
| 选择器的对象变成文本 | 确认使用动态 `:options` 或 JS 属性。检查标签键和模型值的数字、字符串类型是否一致 |
| 样式完全丢失 | 检查组件是否成功注册、页面上的主题变量和 Shadow Root 内的样式表。若主动提前加载主题，再核对 `style.css` 的请求路径和内容类型 |
| API 已改但构建失败 | 运行 `pnpm run docs`，查找缺失的示例、标签、重复 slug 或脚本标识。不要直接跳过文档检查 |
| 复制代码后失败 | 区分「项目简写」与「原生 HTML」，检查插件、HTTP 服务与静态目录。使用独立片段测试时，运行 `pnpm run test:snippets` 更新快照 |
| 浏览器报告重复注册 | 检查页面是否同时加载两份组件库，统一模块入口。更改注册逻辑后用完整刷新验证 |
| Windows 构建时文件占用 | 根据报错路径确认是 `dist/npm/`、`dist/site/` 还是 `dist/icons/`，停止相应预览后重新运行构建命令 |

### 能力边界

[API 清单](https://github.com/Xiaohaojei568/civic/blob/main/docs/api/README.md) 收录了组件、子组件和设计指南。部分子项只提供配置，由父组件统一渲染。日期和时间控件使用自定义面板，虚拟化表格可通过 `estimated-row-height` 启用动态行高。具体支持的事件、方法和作用域插槽请查阅对应的组件文档。浏览器回归覆盖核心路径，跨浏览器、触屏、辅助技术和后端协议仍需按业务环境验证。
