# Civic UI 开发手册

这份手册面向两类开发者。接入现有项目时，先按第 1～5 章选入口，再看第 6 章的数据约定。维护组件库时，从第 7 章了解渲染流程，跟着第 9 章写一个控件，最后用第 12～14 章的步骤验证和交付。

[组件总览](../index.html) · [快速上手](../examples/start.html) · [共享状态示例](../examples/start.html#models) · [分页联动示例](../examples/pagination.html#native) · [图标库](../icons.html)

## 01 环境与运行

### 第一次启动

在包含 `package.json`、`pnpm-lock.yaml`、`vite.config.ts` 的项目根目录执行。下面是本机验证使用的 Node.js 20.19.5、pnpm 12.23.0 环境。换环境时先核对锁文件和命令实际使用的版本。

```sh
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm dev
```

浏览器打开终端打印的地址，一般是 `http://localhost:5173/`。端口被占用时以实际输出为准。开发服务会处理 TS、CSS、单文件组件和 HTML 中的 setup 语法。双击源文件无法完成这些步骤。

| 任务 | 执行命令 | 检查结果 |
| --- | --- | --- |
| 只做类型检查 | `pnpm exec tsc` | 检查组件源码及 `vite.config.ts`，正常时无输出 |
| 生成组件文档 | `pnpm run docs` | 更新 `docs/api` 中的 API 表和 `docs/EXAMPLES.md` 示例索引 |
| 比较文档与实现清单 | `pnpm run docs:check` | 不写文件，发现缺项、重复或内容过期时退出 |
| 复制示例做回归 | `pnpm test:snippets` | 生成 `tests/.snippets`。还需打开测试页运行 |
| 只构建组件包 | `pnpm run build:lib` | 分别生成 `dist/html`、`dist/vue`、`dist/react` |
| 只构建独立图标 | `pnpm run build:icons` | `icons-dist` 的模块、类型、SVG 和使用说明 |
| 默认构建 | `pnpm run build` | 检查类型，只生成 `dist` 中的组件包 |
| 预检 npm 包 | `pnpm run pack:check` | 查看文件清单与体积，不上传 |
| 生成 npm 发布包 | `pnpm run pack:prod` | 检查类型、构建组件库，在仓库根目录生成三个独立的 `.tgz` 文件 |
| 检查公开实例 | `pnpm run test:instances` | 先执行 `pnpm run build:lib`，再检查成品包的公开成员和三个环境的表单校验、重置与引用 |
| 验证发布标签 | `pnpm run test:tags` | 使用本地注册表验证压缩包、安装命令、锁文件重装和框架版固定版本更新 |
| 构建站点 | `pnpm run build:site` | 构建组件包、检查文档、生成独立的 `site-dist` |
| 预览产物 | `pnpm preview` | 在浏览器检查 `site-dist`，不重新构建 |

### 从目录找到实现

| 想做的事 | 先读这里 | 再看这里 |
| --- | --- | --- |
| 修改目录、搜索、收藏 | `src/docs/catalog.ts`、`catalog-page.ts` | `preview.ts` 的缩略图、`catalog.css` |
| 修改导航、框架切换 | `src/docs/chrome.ts`、`framework.ts` | `example.ts`、`mount-vue.ts`、`mount-react.ts` |
| 修改控件 | `src/package` 对应分类 | `src/elements.ts` 构造函数清单、`src/utils` 基类 |
| 接入新的双向模型 | `src/utils/model.ts`、`src/utils/bindModel.ts` | `src/adapters/bridge.ts` 与两个框架入口 |
| 修改 HTML 编译 | `scripts/civic-setup.mjs` | `tests/setup.html` 与 `tests/prepare-snippets.mjs` |
| 查看某个组件接口 | 示例页的 API 参考 | `src/docs/api` 源数据和 `docs/api/README.md` 索引 |
| 改主题或图标 | `src/styles/theme.css`、`controls.css` | `src/icons/glyphs.ts` 与各组件局部 CSS |
| 修改本手册 | `docs/DEVELOPMENT.md` | `scripts/handbook.mjs`、`developer.html`、`src/docs/developer.*` |

## 02 选择接入方式

核心使用浏览器自定义元素、Shadow DOM、`lit-html` 和 `@vue/reactivity`。应用可以只使用原生入口。Vue 和 React 的包装组件把属性与回调传给相同的自定义元素。在组件目录中选择主题，即可查看 Civic UI 的交互示例、API、类型声明和源码。

| 环境 | 应用导入 | 推荐状态写法 | 可直接运行的代码位置 |
| --- | --- | --- | --- |
| 仓库中的 Vite HTML 页面 | setup 编译时自动引入 `/src/main.ts` | 顶层变量和 `v-model` | `examples/start.html` |
| 普通静态站点 | `/civic-ui/index.js` 和 `/civic-ui/style.css` | DOM 属性与事件，或 `bindModel` | `examples/html/start.html` |
| Vue 3.5 | `civicui/vue` 和 `civicui/style.css` | `ref`、`v-model` | `examples/vue/start.vue` |
| React 19 | `civicui/react` 和 `civicui/style.css` | `useState`、`onValueChange` | `examples/react/start.jsx` |

### 复制或安装本地包

在仓库运行 `pnpm run pack:prod`，把目标环境的压缩包复制到应用根目录。以下命令以 0.1.0 为例，选择对应环境的一行即可。静态站点也可以直接复制 `dist/html/` 根目录的 JS 文件、`style.css` 和 `components/` 到网站的 `/civic-ui/` 目录。

| 环境 | 安装本地包 | 发布后从 npm 安装 |
| --- | --- | --- |
| 原生 HTML | `npm install ./civicui-0.1.0.tgz` | `npm install civicui` |
| Vue | `npm install ./civicui-0.1.0-vue.0.tgz` | `npm install civicui@vue` |
| React | `npm install ./civicui-0.1.0-react.0.tgz` | `npm install civicui@react` |

三种环境的包名都是 `civicui`。npm 按发布标签选择版本，并将对应的压缩包安装到 `node_modules/civicui`。一个项目只选择一种环境。如果项目已安装旧版本，按当前框架重新安装即可，导入路径保持不变。样式从 `civicui/style.css` 引入一次。库依赖浏览器 DOM，在服务端渲染项目中，把导入和渲染放到客户端执行。

**框架项目建议锁定精确版本。** 例如 npm 10 默认把 Vue 版保存为 `^0.1.0-vue.0`，此范围也包含原生版 `0.1.0`。直接运行 `npm update civicui` 或删除锁文件重新安装都有可能切换环境。安装和升级 Vue 版用 `npm install civicui@vue --save-exact`，React 版用 `npm install civicui@react --save-exact`。提交 `package.json` 和锁文件，持续集成环境使用 `npm ci`。可用 `npm ls civicui` 核对实际版本。

### 选择全量或按需引入

在“快速上手”中先选 HTML、Vue 或 React，再切换“全量引入”和“按需引入”。同一个数量选择器在每个环境中都从 3 开始。将完整代码复制进空项目，点击“增加”后应显示 4。页面底部的组件选择器可以查询其他组件的实际入口。

| 应用 | 全量入口 | 按需入口示例 |
| --- | --- | --- |
| HTML，使用构建工具 | `import "civicui"` | `import "civicui/components/input-number"` |
| HTML，静态部署 | `import "/civic-ui/index.js"` | `import "/civic-ui/components/input-number.js"` |
| Vue | `import civicui from "civicui/vue"`，在挂载前执行 `app.use(civicui)` | `import { CvButton } from "civicui/vue"` |
| React | `import civicui from "civicui/react"`，在 JSX 中使用 `<civicui.CvButton />` | `import { CvButton } from "civicui/react"` |

Vue 的默认导出是插件。在 `src/main.js` 创建应用后调用 `app.use(civicui)`，再调用 `app.mount("#app")`。插件注册全部包装组件和 `v-loading`，各组件的模板可以直接使用 `<CvButton>`。React 的默认导出是完整组件集合，首次访问集合中的组件时注册全部自定义元素。

按需使用时从同一框架入口具名导入组件或服务，例如 `import { CvForm, CvFormItem, notify } from "civicui/vue"`。组件在首次渲染时注册对应的自定义元素，服务在调用时注册。安装时下载当前环境的全部组件，生产构建工具可根据 ES 模块导出和 `sideEffects` 配置移除无关组件。部分控件共用实现模块。静态网页按需使用时保留 `components/` 子目录。

### 原生 HTML 最小闭环

```html
<link rel="stylesheet" href="/civic-ui/style.css" />
<cv-input-number id="qty" min="0" value="3"></cv-input-number>
<cv-button id="add" type="primary">增加</cv-button>
<output id="total"></output>
<script type="module">
  import "/civic-ui/index.js";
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

在本项目的 HTML 入口内，可以直接放下面的内容。试着修改名称、输入数量和切换锁定，最后点重置。

```html
<div id="order">
  <cv-input v-model.trim="user.name" :disabled="locked"></cv-input>
  <cv-input-number v-module.number="qty" min="0" :disabled="locked"></cv-input-number>
  <cv-switch v-model="locked" active-text="锁定"></cv-switch>
  <output><b v-text="user.name"></b> 的数量是 <span v-text="qty"></span></output>
  <cv-button id="clear-order">重置</cv-button>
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

只需接收控件回写时可以直接声明 `const a = ""`，并使用 `<cv-input v-model="a"></cv-input>`。脚本需要显式执行 `a = ...` 或 `a++` 时建议声明为 `let`，这样普通编辑器也能正确理解赋值。`const user` 仍可更新 `user.name`。上述能力来自本项目的编译插件，直接在普通 JS 模块里声明一个字符串常量不会自动建立绑定。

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

模板变量可用 `user.name`、`items[0].title` 等字段路径。模板中不执行函数、三元表达式和运算，`:disabled="!ready"`、`v-text="qty * price"` 都不会按 JS 求值。需要派生值时在脚本里声明独立变量并绑定它，参考 `examples/scripts/infinite-scroll.js`。不要用 `constructor`、`prototype`、`__proto__` 作为字段名。

### 作用域与编译过程

1. `vite.config.ts` 注册 `civicSetup()`。插件在 HTML 转换前用 parse5 查找 `<script setup>`。放在 head 或 body 下时管理整页，放在普通容器里时管理该容器。同一作用域只能有一个 setup 脚本，兄弟容器可以使用同名变量。
2. 插件收集绑定路径的第一段。嵌套区域由最近的脚本管理。模板用到的根变量需要在脚本顶层独立声明，避免把绑定名放进解构、函数参数、导入别名或条件块。
3. Babel 按词法作用域把匹配的变量初始化为响应式引用，并重写同一声明的读取和赋值。函数中的同名局部变量不会被替换。最后一个参与绑定的声明之后会插入 `bindModel` 调用。
4. 外部脚本使用 `<script setup src="./scripts/order.js"></script>`。文件需为本地路径，不能带查询串或片段。编译后的请求中可以看到 `?cv-setup=`。普通业务页面可直接写元素，文档站的 `<template>` 专用于展示和复制源码。
5. 插件依赖仓库入口 `/src/main.ts` 和编译工具链，`dist` 只提供运行时代码。在其他静态项目中使用下面的 `bindModel` 就能保留 HTML 指令。

## 04 运行时绑定与清理

不使用编译插件时，可给整个表单或页面绑定一次。根节点可以是选择器、HTMLElement、Document 或 ShadowRoot。

```html
<div id="profile">
  <cv-input v-model="person.name" :disabled="locked"></cv-input>
  <cv-switch v-model="locked" active-text="锁定"></cv-switch>
  <output v-text="person.name"></output>
</div>
<script type="module">
  import { bindModel } from "/civic-ui/index.js";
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
import { CvPagination, CvButton } from "civicui/vue";
import "civicui/style.css";

const page = ref(3);
const size = ref(20);
const pager = ref(null);
function reset() {
  page.value = 1;
}
</script>

<template>
  <CvPagination
    ref="pager"
    :total="326"
    v-model:current-page="page"
    v-model:page-size="size"
    layout="total,sizes,prev,pager,next,jumper"
  />
  <CvButton @click="reset">回到第一页</CvButton>
  <output>第 {{ page }} 页，每页 {{ size }} 条</output>
</template>
```

在 Vue 中使用导入的 PascalCase 包装组件，无需在模板编译器里声明 `isCustomElement`。这里的 `<script setup>` 由 Vue 编译，使用 Vue 自己的 `ref` 和 `v-model`。项目 HTML 的 `v-module` 别名不会注册成 Vue 指令。模板引用支持直接调用组件方法，例如 `inputRef.value?.focus()`。需要宿主元素时仍可使用 `.el`。默认插槽直接成为子节点，具名插槽由包装器创建带 `slot` 的容器。普通事件使用 `@change="handler"`，读取传入事件的 `detail`。

### React 函数组件

```jsx
import { useRef, useState } from "react";
import { CvPagination, CvButton } from "civicui/react";
import "civicui/style.css";

export default function ProductList() {
  const [page, setPage] = useState(3);
  const [size, setSize] = useState(20);
  const pager = useRef(null);
  return (
    <>
      <CvPagination
        ref={pager}
        total={326}
        currentPage={page}
        onCurrentPageChange={setPage}
        pageSize={size}
        onPageSizeChange={setSize}
        layout="total,sizes,prev,pager,next,jumper"
      />
      <CvButton onClick={() => setPage(1)}>回到第一页</CvButton>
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

两个框架都通过 `src/adapters/bridge.ts` 将属性转换到同一套映射。每次同步时先注销上一轮监听，再应用普通属性和模型值，清理本轮删除的旧属性，最后监听模型事件。Vue 在挂载、更新时同步，卸载前释放。React 在 `useLayoutEffect` 同步，卸载时调用 `release`。新增回调应同时检查 `src/adapters/react.ts` 的 `CivicProps` 类型和 `bridge.ts` 中的模型映射。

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
| 上传 | `fileList` | 浏览器 `File[]`，上传完成事件另行监听 |
| 分隔面板 | `sizes` | 拖动后回写各面板的像素尺寸数组 |
| 对话框、抽屉、消息框、引导 | `open` | 布尔值，底层写入元素的 `value` |
| 消息、通知、提示、气泡弹出与确认 | `popupVisible` | 布尔值，监听 `visible-change` |
| 进度、步骤、加载、骨架 | `percentage`、`active`、`loading` | 优先单向传值，由交互控件驱动显示 |

展示型组件也能通过 `:属性名` 接收动态数据。使用双向绑定前先确认组件有对应的用户操作和回写事件。给颜色、边框或文字传值时直接绑定目标属性即可。

### 字符串、布尔值和对象

- HTML 特性总是文本。`value="3"` 最初是文本，数值控件可能在内部转换。要保证选项值为数字，传 `[{ label: "北京", value: 1 }]` 这样的对象数组，模型也初始化为数字。
- `CvElement.has` 识别字符串 `"false"`，按钮的布尔解析也支持这种写法。原生 HTML 控件采用布尔特性的存在性规则，`<button disabled="false">` 仍禁用。切换原生按钮可写 `button.disabled = false` 或移除特性。
- `:disabled="locked"` 为假时通常移除特性。若外层 `cv-config-provider` 或 `cv-form` 设置了禁用，需要同时核对继承状态。默认开启的 `controls`、`show-close` 等配置由绑定器写入显式 `"false"` 以关闭。
- `data`、`options`、`columns`、`rules` 等复杂值应走 JS 属性或动态绑定。在普通 JS 中用 `table.data = [...rows]` 刷新。JSON 字符串无法携带函数或 File。含自定义校验器的规则对象要通过 JS 传入。
- `cv-button` 消费外观 `type` 后会移除宿主上的同名特性。`button.type` 仍可读取外观，内部原生按钮默认使用 `type="button"`。要提交表单设置 `native-type="submit"`。排查时可在控制台对已选中的宿主检查 `$0.type`、`$0.nativeType`、`$0.ref`。

### 处理事件与服务调用

```js
import { message, notify, messageBox } from "civicui";
const field = document.querySelector("cv-input");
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

`message` 和 `notify` 都接收字符串、DOM 节点、内容函数或 `Notice` 对象，返回可调用 `close()` 的实例。也可以从 `civicui/vue` 或 `civicui/react` 引入这些服务。选择调用方式时，先看界面上是否要同时保留多条反馈。

| 需求 | 写法 | 默认位置 | 自动关闭 | 关闭图标 |
| --- | --- | --- | --- | --- |
| 保存、复制等操作的简短结果 | `message.success("已保存")` | 顶部居中 | 3000 毫秒 | 隐藏 |
| 带标题、正文或进度的提醒 | `notify({ title: "下载完成", message: "已保存文件" })` | 右上角 | 4500 毫秒 | 显示 |
| 由表单变量控制单个浮层 | `<cv-message v-model="open" :message="result"></cv-message>` | 沿用对应服务 | 沿用对应服务 | 使用 `show-close` 调整 |

每次调用服务都可新增一条反馈。标签的 `v-model` 则对应当前实例，关闭时向模型写回 `false`。声明式用法的标签留在原处，内容放在浮层中，所以插槽、事件与框架引用都能继续工作。浏览器支持 Popover API 时，浮层进入浏览器顶层。旧浏览器回退到固定定位，带 transform 或裁剪的上层容器可能限制定位。

```js
import { message, notify } from "civicui";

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
- `progress` 显示自动关闭的剩余时间。鼠标移入暂停，移出后继续。`duration: 0` 会保持显示并隐藏计时进度条。展示实际上传进度时，可在 `cv-notification` 默认插槽内放置绑定上传百分比的 `cv-progress`。
- 内容默认按纯文本渲染。只有自己编写的固定 HTML 才能显式使用 `dangerouslyUseHTMLString`，不要直接传入用户输入或远程数据。需要复杂内容时优先使用节点、插槽或返回节点的函数。
- `appendTo` 控制服务宿主挂载位置。使用 `customClass` 给宿主添加类名后，外部样式可通过 `.my-notice::part(panel)`、`::part(title)` 和 `::part(close)` 调整外观。

### 确认、输入和加载

`messageBox(text, title, mode)` 保留原有结果。确认返回 `true`，输入模式确认后返回文本，取消返回 `false`。请用严格比较区分空文本和取消。快捷方法 `messageBox.alert`、`messageBox.confirm` 和 `messageBox.prompt` 支持选项对象，取消时需要捕获拒绝结果。

```js
import { loading, messageBox, message } from "civicui";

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
<cv-switch v-model="busy" active-text="加载中"></cv-switch>
<section v-loading="busy" element-loading-text="正在读取报表" style="min-height: 120px">
  上月销售报表
</section>
<script setup>
  const busy = false
</script>
```

在 Vue 的 `<script setup>` 中从 `civicui/vue` 导入 `vLoading`，再用 `ref(false)` 声明状态。Vue 会把 `vLoading` 识别为本地指令。原生 HTML 可以调用 `loading({ target: element })` 并在请求结束时调用返回值的 `close()`。React 可以使用 `<CvLoading loading={busy}>…</CvLoading>`。

默认遮罩放到当前容器中。`.body` 将它挂在文档上并跟随目标移动，`.fullscreen.lock` 覆盖视口并锁定滚动。指令实例由各自的绑定管理，移除时不会关闭另一个正在使用的全屏服务。提示文本、背景色和图标可用 `element-loading-text`、`element-loading-background`、`element-loading-spinner` 设置。传入 `element-loading-svg` 时只支持基本几何图形，可用 `element-loading-svg-view-box` 指定坐标系。

### 异步确认与外部触发器

在 Message Box 的 `beforeClose(action, instance, done)` 中设置 `instance.confirmButtonLoading = true` 和 `instance.confirmButtonText = "正在保存"`，可防止重复提交。保存成功后调用 `done()`。失败时将加载状态设为 `false` 并恢复按钮文字，让用户重试。取消操作可以直接调用 `done()`。

当提示框和触发按钮分属不同容器时，给 `cv-tooltip` 或 `cv-popover` 添加 `virtual-triggering`，再把目标元素赋给 `.virtualRef`。替换参照对象时旧元素上的事件会自动解绑。Popover 默认保留隐藏面板，设置 `persistent="false"` 可在关闭后销毁它。

`CvElement.emit` 创建冒泡、可穿过 Shadow DOM 的自定义事件。监听嵌套控件时检查 `event.target`，不要把子控件的更新重复当成父控件的更新。普通点击接收 MouseEvent。`commit` 引发的模型事件区分大小写，在原生 JS 里保持 `update:modelValue` 的拼写。

### 表单和上传联调

在 [表单示例](../examples/form.html) 的「提交与重置」中，选择 Vue 可查看 [完整的 TypeScript 写法](../examples/vue/form.vue)。在模板中指定 `<CvForm ref="formRef" :model="profile" :rules="rules">`，用 `@click="submitForm(formRef)"` 触发业务提交。每个 `CvFormItem` 的 `prop` 对应一个模型字段，支持 `contacts.0.email` 这样的嵌套路径。

```ts
import { ref } from "vue"
import type { FormInstance } from "civicui/vue"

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

在 [上传示例](../examples/upload.html) 中，先验证 `accept`、`multiple` 和 `limit`。未指定 `action` 时可在本地管理文件列表。配置地址后调用 `submit()`，或开启 `auto-upload`。每个文件使用单独的 POST 请求，表单字段名取 `name`，默认 `file`。成功事件包含 `file`、`response`，请求失败事件包含 `file`、`error`，格式不支持时可能收到字符串。`abort()` 取消进行中的请求。调试时使用自己的测试接口。

## 07 组件生命周期

### 选择基类

`CvComponent` 负责创建开放的 Shadow Root、共享样式和响应式渲染。按钮和按钮组直接继承它，自行维护状态和观察列表。普通表单、展示、导航和反馈控件推荐继承 `CvElement`，复用属性读取、值提交、外部点击和资源清理。`cv-icon` 有独立实现，可以单独分发。

1. 浏览器完成自定义元素注册后，已有标签升级。初始特性的回调可能早于连接发生，此时不能依赖 `shadowRoot` 已存在。
2. `connectedCallback` 首次创建渲染根。支持构造样式表时按构造函数和样式内容复用 CSSStyleSheet，否则插入 `<style>`。重新接入同一个元素时复用原有根节点。
3. 基类把 `state` 包成响应式对象，`effect` 执行 `render()`，由 Lit 将模板渲染到 Shadow Root。`CvElement.render()` 还会读取内部版本号并调用 `view()`。
4. 特性变化会清掉对应缓存，调用 `changed(name, value)` 并触发刷新。JS 属性走 `write` 时也会调用 `changed`，其第二个参数为 `null`，可用 getter 读取最新内容。普通私有字段变化后需要 `refresh()` 或使用响应式状态。
5. `disconnectedCallback` 停止渲染副作用，`CvElement` 同时中止由 `this.signal` 注册的监听。覆写生命周期时调用基类方法，自行清除定时器、观察器和请求。断开并重新插入元素是验证监听是否重复的好方法。

### CvElement 常用接口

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

`define(name, Constructor, extra)` 自动添加 `cv-` 前缀，并合并共享的 `observedAttributes` 与用空格分隔的扩展特性。把影响渲染的新 HTML 特性加入观察列表。只加 getter 而遗漏观察时，首次读取经常正确，后续调用 `setAttribute` 却看不到刷新。

## 08 命名、样式与主题

### 组合类名

`useNamespace("button")` 默认使用 `cv` 前缀。传入第二个参数可指定其他前缀，也能传入响应式引用。修改类名前缀不会自动改动已经注册的元素名或 CSS 选择器。以 `const ns = useNamespace("button")` 为例。

| 调用 | 结果 |
| --- | --- |
| `ns.b()`、`ns.b("group")` | `cv-button`、`cv-button-group` |
| `ns.e("icon")` | `cv-button__icon` |
| `ns.m("primary")` | `cv-button--primary` |
| `ns.be("group", "icon")` | `cv-button-group__icon` |
| `ns.bm("group", "small")` | `cv-button-group--small` |
| `ns.em("icon", "small")` | `cv-button__icon--small` |
| `ns.bem("group", "icon", "small")` | `cv-button-group__icon--small` |
| `ns.is("disabled", true)` | `is-disabled` |
| `ns.is("disabled", false)` | 空字符串 |
| `ns.cssVarName("color-primary")` | `--cv-color-primary` |
| `ns.cssVarBlockName("color")` | `--cv-button-color` |

`ns.is("active")` 省略第二个参数会生成状态类，显式传入 `undefined` 会返回空字符串。拼接时常用 `[ns.b(), ns.m(this.type), ns.is("disabled", this.disabled)].filter(Boolean).join(" ")`。`ns.cssVar` 和 `ns.cssVarBlock` 将键值对象转换为带前缀的 CSS 变量对象，会略过空值。

### 按作用范围复用样式

1. `src/styles/theme.css` 定义跨组件共享的主色、文本、边框、背景、尺寸、圆角和阴影。业务主题在外部祖先节点覆写这些变量。
2. `src/styles/controls.css` 维护 `CvElement` 通用外观，例如 `--accent`、`--height`、`--surface`、`--line`、`--radius`、`--halo` 和 `.btn`。先检查这里是否已有相同规则。
3. 组件专用的布局和状态写在对应目录的 CSS，使用 `import styles from "./Example.css?inline"` 获取文本。继承 `CvElement` 时写 `protected styles = this.css(styles)`，直接继承 `CvComponent` 时按需自行组合。定义样式要早于首次挂载。
4. 组件外的普通选择器不会直接命中 Shadow Root 内的元素。局部覆盖优先选择 CSS 变量或组件明确暴露的 `::part`。调试时展开 Shadow Root，检查计算值从哪个祖先继承。

```css
.order-panel {
  --cv-color-primary: #146c61;
  --cv-fill-color-light: #eef8f5;
  --cv-component-size: 38px;
  --cv-border-radius-base: 10px;
}
.order-panel cv-button::part(button) {
  font-weight: 600;
}
```

默认主色为 `#5754d9`，小号、默认、大号的基准高度分别是 28、36、40 像素。文档站深色配置在 `src/docs/docs.css` 的 `:root.dark`，会同步覆盖背景、文本、边框和强调色。独立应用需要自行提供对应变量。检查悬停、键盘焦点、只读、禁用、加载、长文本、窄屏和深色模式，避免只改变默认状态。

## 09 新增一个组件

下面使用教学用的 `cv-counter` 说明完整修改路径。当前目录中没有注册这个标签。先约定它接收数值，点击增加 1，可通过 `increment-label` 自定义按钮提示，禁用或只读时不能增加。

### 第一步，实现自定义元素

创建 `src/package/Form/Counter.ts`。使用函数监听时保留实例上下文，原生按钮显式指定 `type="button"`，避免在表单中意外提交。

```ts
import { CvElement, define, html } from "../../utils/CvElement";
import { useNamespace } from "../../utils/useNamespace";
import styles from "./Counter.css?inline";

const ns = useNamespace("counter");

class Counter extends CvElement {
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
    "cv-counter": Counter;
  }
}
```

在同一目录创建 `Counter.css`。共享按钮状态、交互颜色和控件高度由 `this.css` 引入，局部样式仅负责排列和数值宽度。

```css
:host { display: inline-block; }
.cv-counter { display: inline-flex; align-items: center; gap: 10px; }
.cv-counter output {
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
export const CvCounter = vueComponent("cv-counter");
```

在 `src/adapters/react-components.ts` 添加 React 包装组件。`src/react.ts` 会同时提供具名导出和默认组件集合。

```ts
export const CvCounter = reactComponent("cv-counter");
```

两个包装组件分别位于不同模块，因此可以使用同一个导出名。默认 `value` 加 `update:modelValue` 已覆盖这里的模型。如果要新增 `v-model:range` 这样的具名模型，还需要决定目标属性、空值、具体回写事件及 React 回调名，逐一检查第 6 章列出的映射和测试。

`scripts/component-entries.mjs` 读取 API 分组、`HTMLElementTagNameMap` 声明和包装组件名，生成原生组件路径、框架入口的具名导出和类型声明。实现文件要为标签声明元素类型。若内部模板还需实例化其他自定义元素，把对应依赖加入注册列表，例如分页的每页条数选择器。构建后检查 `dist/html/components/counter.js`、`dist/vue/components/counter.js` 和 `dist/react/components/counter.js`。

### 第三步，补充目录和 API

在 `src/docs/catalog.ts` 的表单分组插入 `{ slug: "counter", title: "计数器", name: "Counter" }`，再在 `src/docs/preview.ts` 的 `art` 添加同名预览，例如 `counter: paper + txt("3   +1", 56, 20)`。预览只使用内置图形，不应把用户输入拼进 SVG。

在 `src/docs/api/form.ts` 里复用 `shared.ts` 的辅助函数，按需补入导入项。将以下条目加入 `form` 对象。

```ts
counter: control("number", "当前计数。", "0", [
  disabled,
  readonly,
  str("increment-label", "增加按钮的无障碍名称。", "增加"),
]),
```

`control` 自动补齐通用模型、值属性和三种值事件。仅用于实际提供这些行为的控件。新建展示组件时直接写 `props`、`slots` 等实际存在的字段。若主标签与文件名不同，例如布局主题对应 `cv-row`，显式提供 `tag`。

### 第四步，添加运行示例

以 `examples/input-number.html` 的头部、页面骨架和文档入口为基础，新建 `examples/counter.html`。保留 `main.detail` 与 `p.intro`，把以下内容放到介绍文字后。另建 `examples/scripts/counter.js`，内容为 `const count = 3;`。

```html
<section data-script="counter">
  <h2>点击增加计数</h2>
  <template>
    <cv-counter v-model="count"></cv-counter>
    <output>已点击后的数值 <b v-text="count"></b></output>
  </template>
  <script setup src="./scripts/counter.js"></script>
</section>
```

三套独立示例沿用相应目录中 `input-number` 的完整结构。原生页的模块导入 `/civic-ui/index.js` 后监听 `update:modelValue`。Vue 页导入 `CvCounter` 并使用 `<CvCounter v-model="count" />`，声明 `const count = ref(3)`。React 页导入 `CvCounter` 并使用 `<CvCounter value={count} onValueChange={setCount} />`，声明 `const [count, setCount] = useState(3)`。务必保留每个示例自己的样式导入。

### 第五步，验证行为

- 在 `tests/catalog.html` 和 `tests/frameworks.html` 更新预期目录数量，给计数器加分支。检查启动时为 3，点击内部按钮后控件与外部输出都为 4，禁用后再点击仍为 4。
- 在 `tests/binding.html` 验证脚本赋值可更新组件、用户操作能回写，并检查销毁作用域之后没有回写。
- 运行 `pnpm run docs` 和 `pnpm run build`，再按第 12 章执行浏览器回归。只改样式时也要检查最窄布局和键盘导航。

## 10 维护示例与接口表

### 分项示例与三端源码

每个组件先讲单项用法，再展示组合场景，最后是可检索的 API 表。右侧目录在窄屏下变成下拉导航。打开 `/examples/checkbox.html?framework=react#example-3` 可以直达 React 的半选与全选示例。框架选择由查询参数保存，`#example-3` 对应本页第 3 个用法，`#examples` 定位组合示例，`#api` 定位接口表。

1. 在 `examples/variants.mjs` 中找到主题。普通单控件用 `set`，每行依次填写小节名、属性、子内容、可选的初始模型。输入类使用 `field`，每行依次填写小节名、属性和初值。需要同时比较多个控件时，用 `sample` 包含多个 `c` 节点。弹窗类通过 `trigger` 创建独立的打开按钮和布尔状态。
2. 在 `examples/usage.mjs` 中使用相同的主题和标题补充说明。先说明操作目标，再指出关键参数，最后给出可复现的点击步骤和期望值。反引号内的属性名会按所选框架展示。不要在多个相邻示例之间依赖隐式的状态或相同的元素 ID。
3. `scripts/variants.mjs` 在开发启动和文档构建阶段写入 `examples/.variants/主题名/`。每个 Vue 和 React 小节各自拥有独立的可编译源文件，显示代码使用同一文件的原文。HTML 的项目简写经过 `civicSetup` 编译，原生 HTML 使用完整模块页面。此目录为本地生成的缓存，修改源清单后会重新生成，无需手改、提交或打进 npm 包。
4. 每节使用自己的状态。数组和对象通过静态变量传入，React 的静态选项放在组件函数外，避免重渲染后表格丢失原行对象。HTML 的 `v-text.json`、Vue 和 React 的 `JSON.stringify` 显式显示数组、对象和空值。只展示适合公开的演示数据，密码和验证码不在旁边回显。
5. `pnpm run docs:check` 会检查主题、标题和说明能否一一对应。`tests/usage.js` 在三种框架中逐节检查目录、描述、组件、源码与复制入口，并对表格、树、日期等做交互回归。新增可操作的示例后建议同步添加检查。

例如给日期选择器增加一个范围示例，在 `field` 的数组中添加这一项即可。

```js
["项目周期", { type: "daterange" }, ["2026-05-12", "2026-05-16"]]
```

在说明表里添加相同标题，明确左侧修改开始日期、右侧修改结束日期。打开该节切换 HTML、Vue、React，确认当前值为包含两个日期字符串的数组。HTML 的“原生 HTML”应含完整的文档和模块引用，不依赖 Vite 插件。图片类示例使用站点的 `/civic.svg` 或 `/landscape.svg`，复制到业务页面时请换成实际资源路径。

### 复选框与树的选中规则

| 场景 | 推荐写法 | 应观察到的结果 |
| --- | --- | --- |
| 单个复选框 | `v-model="send"`，初始值为布尔值 | 用户点击切换真假。`indeterminate` 仅表示半选外观，点击后清除 |
| 组内全选 | `cv-checkbox-group` 设置 `show-check-all`，模型为数组 | 可选项有一部分被选中时显示横线。全选跳过禁用项，并遵守 `min`、`max` |
| 树和虚拟树 | `show-checkbox` 搭配唯一的 `node-key` | 完整选中键用 `getCheckedKeys()`，半选键用 `getHalfCheckedKeys()`。`setCheckedKeys(keys)` 适合批量回显 |
| 树形下拉 | 给 `cv-tree-select` 设置 `multiple` 或 `show-checkbox` | 勾选会双向联动。半选的父节点不写入结果。`check-strictly` 可改成父子独立 |
| 表格与穿梭框 | 表格使用选择列，穿梭框按两侧列表分别勾选 | 部分选择时表头或当前列表标题出现横线 |

`src/utils/treeSelection.ts` 在完整数据上先向下传递勾选意图，再向上统计可用子项。折叠、搜索及虚拟滚动仅改变显示范围。禁用子项不参与父节点的全选判定。数据中的 `id` 与绑定数组中的键要使用相同类型。只选择设计时，父级产品研发显示横线。再选择前端，已禁用的后端保持原状，产品研发变成全选。

### 日期、时间与下拉面板

- `src/utils/PopupElement.ts` 处理打开、定位、外部点击、焦点离开、Escape 和断开时的监听清理。支持 Popover 的浏览器使用顶层面板。共享外观位于 `src/styles/controls.css`，具体选择器的布局在 `Fields.css` 和 `Pickers.css`。
- `DateField.ts` 处理文本输入和日历，日期用 `YYYY-MM-DD`，月用 `YYYY-MM`，年用 `YYYY`，周用 ISO 周编号如 `2026-W21`。时间精确到分钟，日期时间用 `2026-05-12T14:20`。传入 `min` 和 `max` 时要与当前类型的格式一致。
- `daterange`、`monthrange`、`yearrange` 和 `datetimerange` 使用起止数组。时间范围用 `is-range`。先选左端再选右端，也可以直接编辑右端。若已存在结束值，选择开始值时不能晚于它。可先改结束值或清空后另选。日期点选即提交，含时间的面板通过确定提交草稿。取消或 Escape 会放弃尚未确认的修改。
- `cv-time-select` 从 `start` 到 `end` 按 `step` 生成列表，`min-time` 和 `max-time` 决定其中哪些时刻可选。与可以逐分钟选择的 `cv-time-picker` 适用于不同的输入习惯。
- 在 390 像素宽度检查日期时间面板的底部确认区，切换到宽屏检查左右排列。再验证清空、闰日、跨月、切换年、禁用、只读和时间边界。


### 一个主题的文件关系

以分页为例。目录中的 slug 为 `pagination`，文档页为 `examples/pagination.html`，外部脚本是 `examples/scripts/pagination.js`。同页第二段独立示例用 `pagination-native` 作为标识，脚本与 `data-script` 对应。重复示例的作用域可以同名，DOM 的 `id` 仍要全页唯一。

```text
src/docs/catalog.ts                  分类、中文名、英文名、slug
src/docs/preview.ts                  首页卡片中的 SVG
src/docs/api/data.ts                 分页属性、事件和方法
examples/pagination.html             页面说明、模板、脚本引用
examples/scripts/pagination.js       项目简写运行逻辑
examples/html/pagination.html        浏览器原生模块示例
examples/vue/pagination.vue          Vue 单文件组件
examples/react/pagination.jsx        React 默认导出组件
```

`src/docs/example.ts` 根据 URL 确定主题。HTML 模式把模板挂到预览区，加载对应脚本的原文并组合为可复制的代码。分项示例和第一个组合示例都可以切换到原生完整 HTML。Vue 和 React 模式按路径动态导入对应组件和挂载器。框架切换用 `?framework=vue` 或 `?framework=react`，跳转接口区时把 `#api` 放在查询参数之后。

### 维护组件示例和使用说明

每个主题页共用左侧组件导航和右侧分级目录。左栏按中文名、英文名或 slug 搜索，右栏对应示例、主组件和子组件的接口组、类型声明及源码。窄屏使用“组件目录”和跳转选择框。切换框架会保留当前锚点。

1. 在 `examples/variants.mjs` 写已有的基础形态，在 `examples/usage.mjs` 为同名小节补充操作说明。说明中用反引号标记参数名。
2. 在 `examples/guides/complete.mjs` 中使用 `add(slug, name, description, ...nodes)` 补充使用场景。单个组件可以用 `preview`，带触发按钮的弹层可以用 `scope`。同一组件内的示例标题必须唯一。
3. 节点由 `c(tag, props, children, model)` 描述。tag 去掉 cv- 前缀。对象和数组由生成器声明为变量，model 是双向绑定初值。一个示例内部可以在后续节点的属性名前加冒号以引用前一节点的状态。例如进度条把 `:percentage` 绑定到滑块的 amount。添加字段时核对 `scripts/variants.mjs` 中的变量名。
4. 表单的配置在 `examples/guides/form.mjs`，字段、规则和按钮由 `scripts/form-examples.mjs` 输出为各框架的原生写法。一个表单项的 prop 对应模型中一个键。使用数字边界时显式声明 number 或 integer。跨字段规则用 validator(value, model)，动态字段要给每行独立稳定的键。首次绑定的模型值用于重置。
5. Vite 启动时在 `examples/.variants` 生成 Vue、React 的源文件和两种 HTML 字符串。这个目录属于构建缓存。修改生成器或配置后重启开发服务即可更新。将新用法追加在末尾，可以保留已有的 example-N 页面链接。
6. 运行 `pnpm run docs` 刷新接口文档和 `docs/EXAMPLES.md`。执行 `pnpm run docs:check` 校验示例标题、说明、组件导出和文档内容。再按第 12 章执行浏览器测试。原生 HTML 的逐段回放入口为 `/tests/catalog.html?native=1`，需要先构建独立库。实际交互断言集中在 `tests/usage.js`。

### API 数据结构

从[组件总览](../index.html)进入组件页，或在仓库的 `docs/api/README.md` 中按分类查阅 API。修改公开接口时，同步更新参数表、示例与测试，核对默认值、状态回写和交互结果。

`src/docs/api/shared.ts` 定义 `Api` 和 `Row`。`basic.ts`、`form.ts`、`data.ts`、`navigation.ts`、`feedback.ts` 分别维护各组数据。`registry.ts` 合并为按 slug 查询的字典，网页表格和离线表都使用这份字典。

| 数据项 | 辅助方法 | 编写要求 |
| --- | --- | --- |
| `props` | `p`、`str`、`num`、`bool`、`model` | 写清类型、可选值、默认值、格式及继承条件 |
| `events` | `event(name, type, description)` | 说明触发时机和参数结构，区分原生事件与 detail |
| `methods` | `method(name, description, returnType)` | 名称包含参数签名，异步方法标明 Promise 结果 |
| `slots` | `slot(description, name)` | 指出默认内容与具名插槽放置位置 |
| `children` | 标签到 Api 的映射 | 写父组件如何消费子元素，区分实际组件与仅提供配置的标记 |
| `tag` | 完整的 `cv-` 标签 | 只在默认推导不正确时覆盖 |

`pnpm run docs` 生成 `docs/api/README.md` 和各分类 Markdown。总表提供主标签、框架导出以及三套源码入口。分类表列出主标签与子标签，`—` 表示未列出固定默认值。不要只编辑生成的表格，下次生成会覆盖它。

`pnpm run docs:check` 比较目录与 API、四个示例目录、实际脚本引用、Vue 与 React 的标签和导出名，以及已经生成的 Markdown。它会发现失配和孤立脚本。该检查依赖入口使用现有的直接导出形式，调整适配器生成方式时同步修改 `scripts/build-docs.mjs`。它无法证明每个属性的行为都符合描述，改动交互时还要补浏览器断言。

## 11 独立图标库

`src/icons/glyphs.ts` 保存图标名字、中文标签、分类、主路径和可选细节路径。画布为 24 × 24，使用圆角描边。`getIcon` 查找时会忽略大小写、连字符和下划线，因此新增名称要避免归一化后重名。`iconSvg` 未找到名称时返回空字符串，默认线宽 1.8，范围限制在 0.5 到 4。双色只改变细节路径。

```html
<cv-icon name="rocket" size="28" variant="duotone"
  color="#5754d9" accent="#0ba88f" label="启动"></cv-icon>
<cv-button icon="search" circle aria-label="搜索"></cv-button>
```

图标没有 `label` 时按装饰处理。纯图标按钮应在按钮本身提供名称。加载图标可使用 `spin`，独立组件支持减少动态效果的系统偏好。

1. 在 `paths` 中新增一项，检查分类、中文搜索词、线宽和双色。主色与细节路径分开，单色图标可省略最后一项。
2. 在 [图标库](../icons.html) 预览浅色、深色、线框、双色和小尺寸。检查 `tests/binding.html` 的预期数量与图标唯一性。
3. 运行 `pnpm run build:icons`。模块 `icons-dist/civic-icons.js` 可单独引入并注册 `cv-icon`，同目录生成类型声明、使用说明、`svg/` 单文件及 `civic-icons.svg` 符号集合。
4. 使用静态符号时写 `<svg width="24" height="24"><use href="/icons/civic-icons.svg#cv-rocket"></use></svg>`。发布时将最新的 `icons-dist` 复制到站点的 `icons` 目录，历史压缩包不会随该命令自动更新。

## 12 测试与回归

### 开发环境

先运行 `pnpm test:snippets` 生成可独立编译的片段，再运行 `pnpm dev`。通过浏览器访问以下路径。脚本只生成文件，断言在浏览器里执行。每次增删示例或修改绑定脚本后重新生成片段。

| 路径 | 覆盖内容 | 通过条件 |
| --- | --- | --- |
| `/tests/feedback.html` | 消息与通知定位、自动关闭、合并、进度、输入校验、嵌套弹层、滚动锁 | 显示 PASS |
| `/tests/selection.html` | 半选传播、禁用、全选、日期区间、时间限制与键盘关闭 | 失败数为 0 |
| `/tests/setup.html` | 顶层变量、局部同名变量、赋值、类型与独立区域 | 失败数为 0 |
| `/tests/binding.html` | 指令、模型、动态插入和移除、作用域、图标 | 失败数为 0 |
| `/tests/button.html` | 主色、外观、禁用、加载、原生类型和键盘 | 自动项通过，再点击“测试取消提交”核对最后一项 |
| `/tests/catalog.html?snippets=1` | 组件导航、HTML 示例、API 搜索、交互、窄屏和独立片段 | 完成后失败页数为 0，片段数等于当前示例数 |
| `/tests/frameworks.html` | Vue 和 React 页面、入口切换、目录布局和关键交互 | 等待“结束”，失败数为 0 |

目录页通过 iframe 逐页加载。第一次启动或浏览器负载较高时要等到进度完成。遇到失败先复制报告中的主题名，在对应独立标签页重现，再看控制台的首个报错。开发服务器的测试入口和面向用户的示例页分别位于 `tests` 和 `examples`。

### 检查闲置代码

运行 `pnpm exec tsc` 可以检查未使用的局部变量和参数。需要检查闲置模块、导出与依赖时，可选择在项目根目录执行下列命令。扫描工具使用独立版本的 TypeScript，不改动项目的编译器版本。

```sh
pnpm --package=typescript@5.9.3 --package=knip@5.64.0 dlx knip --config knip.json --no-progress
```

`knip.json` 显式标出动态加载的文档、测试和框架示例入口。新增入口时同步更新清单。判断是否删除时，再对照 `import.meta.glob`、自定义元素注册、声明文件、公共导出和 CSS 变量。只在仓库外使用的接口、模板中按字符串加载的文件，都可能没有直接的 TypeScript 引用。示例脚本是否有页面使用由 `pnpm run docs:check` 另行核对。

### 验证构建产物

```sh
pnpm run build:site
node tests/build-consumer.mjs
pnpm preview --host 127.0.0.1 --port 4197 --strictPort
```

先打开 `http://127.0.0.1:4197/tests/catalog.html?native=1`，逐节切换到原生 HTML，在独立页面验证挂载和初始值。打开 `http://127.0.0.1:4197/tests/frameworks.html`，验证构建后的框架文档。再打开 `http://127.0.0.1:4197/tests/frameworks.html?package=1`，确认独立应用可以使用生成包，原生 HTML 页可加载真实构建文件。测试应用绕开开发时指向源码的别名，能发现缺失的分块、错误导出和相对路径问题。

成品包测试还会从 `src/docs/start-source.ts` 读取快速上手的代码，分别建立三个临时项目，每个项目只复制对应环境的包到 `node_modules/civicui`。静态 HTML 直接引用站点文件。四种运行方式各检查全量与按需引入、按钮交互和无关组件的注册状态。

结束预览服务后重新运行 `pnpm run build:site`，输出干净的文档站。`tests/build-consumer.mjs` 会在 `site-dist` 内放入测试页面，避免把这次测试用的输出直接部署到公开站点。

### 人工检查清单

- 从首页搜索一个中文名和一个英文名，切换网格、列表、收藏，刷新后检查选择是否保留。切换框架进入示例，再通过面包屑返回。
- 在“快速上手”中改动名称和进度，打开预览，切换锁定并重置。在“分页”第二个示例中输入页码，确认第一组页码不变。
- 检查代码复制后的缩进、变量声明、样式导入和脚本来源。依次进入 API 属性、方法、事件及子组件锚点，用不存在的名称筛选后清空。
- 至少检查一次窄屏、放大文字、键盘 Tab 与 Enter、弹层 Escape、明暗主题和长内容。手册中的长代码块和表格可以内部横向滚动，页面整体不应被撑宽。
- 重新连接同一实例，检查监听器、提示浮层、定时器和对外事件是否成倍增加。上传与网络类控件另用受控测试接口验证成功、错误和中断。

## 13 打包与交付

### 检查 npm 的文件清单

`pnpm run build` 负责类型检查和生成三个组件包。`pnpm run pack:check` 使用 npm 的模拟打包结果查看成品。运行 `npm pack ./dist/html ./dist/vue ./dist/react --dry-run --json` 还能得到 `entryCount`、`size`、`unpackedSize` 和 `files`，分别对应文件数量、压缩字节数、解压字节数及文件列表。安装时解析的其他依赖不计入压缩包体积。

根目录的 `package.json` 标记为私有。构建脚本对每个环境分别运行一次 Vite，在各自的输出目录写入 `package.json`。每个包独立提供样式和组件，不相互依赖。TypeScript 先输出到 `dist/.types`，`scripts/public-types.mjs` 从每个环境的公开入口追踪引用，只复制可达的声明，再清理临时目录。共享模块文件名带构建哈希，不要手动删除。

原生包能直接部署到静态站点，JS 内嵌模板渲染和响应式逻辑，类型声明通过 `lit-html` 解析模板类型。框架包直接引用 `lit-html`，且只声明本框架的 `peerDependencies`。Vue 包从宿主 Vue 复用响应式函数。React 包内嵌基类需要的独立响应式逻辑，安装时不会拉取 Vue。内嵌依赖的许可文本保留在 `THIRD_PARTY_NOTICES.txt`。

每份 npm 使用指南从仓库 `README.md` 的“快速上手”中提取对应环境的示例，再加上本包的安装说明。修改“原生 HTML”“Vue 3”“React 19”三级标题时，同步更新 `scripts/build-library.mjs` 中的标题映射。

### 版本与发布标签

`scripts/release.mjs` 根据根目录的基础版本生成每份产物的版本号、标签和文件名。构建脚本将标签写入每份 `package.json` 的 `publishConfig.tag`。下面以基础版本 `0.1.0` 为例。

| 环境 | npm 发布标签 | 版本号 | 对应入口 |
| --- | --- | --- | --- |
| HTML | `latest` | `0.1.0` | `civicui` |
| Vue | `vue` | `0.1.0-vue.0` | `civicui/vue` |
| React | `react` | `0.1.0-react.0` | `civicui/react` |

同一个包名和版本号只能发布一次。常规发版时更新根目录的基础版本，并将 `scripts/release.mjs` 中两个修订号归零。若只修复某个框架版，可单独调高对应的修订号。例如将 `vue` 从 0 调为 1 会生成 `0.1.0-vue.1`，这时只发布 Vue 版。原生版修复需要新的基础版本。

### 生成与验证发布包

1. 在根目录的 `package.json` 确认包名和目标版本。执行 `pnpm run pack:prod`，用新生成的压缩包进行验证。
2. 执行 `pnpm run pack:check`，确认清单中只有组件入口、共享模块、公共样式、类型声明、包描述、使用指南和第三方声明。文档站、测试、示例与独立 SVG 集不应出现在清单中。
3. 执行 `pnpm run test:tags`。测试启动只监听本机的临时注册表，从真实压缩包提供三个版本，分别执行安装和 `npm ci`，并检查框架项目锁定版本后执行更新仍使用正确产物。测试结束自动清理临时目录。
4. 按第 2 章的本地安装命令，在仓库外为每个环境建立独立空项目。检查 `npm ls --all`、样式与类型解析，并运行各自的 README 示例。原生项目不应安装 Vue、React，框架项目只应出现选中的框架。
5. 使用目标注册表预演发布。以下命令以 `0.1.0` 为例，后续版本请替换文件名。预演不会上传文件，也无法确认包名归属或账号的发布权限。

```sh
npm publish ./civicui-0.1.0.tgz --tag latest --dry-run --registry=https://registry.npmjs.org/
npm publish ./civicui-0.1.0-vue.0.tgz --tag vue --dry-run --registry=https://registry.npmjs.org/
npm publish ./civicui-0.1.0-react.0.tgz --tag react --dry-run --registry=https://registry.npmjs.org/
```

### 发布到公共 npm

确认使用的账号、包名、版本和对外分发许可后，在压缩包所在目录执行以下命令。已登录的用户可以跳过第一行。首次发布先上传原生版，再上传两个框架版。后续按实际需要选择产物，显式指定对应的 `--tag`，确保 `latest` 始终指向原生版。

```sh
npm login --registry=https://registry.npmjs.org/
npm whoami --registry=https://registry.npmjs.org/
npm publish ./civicui-0.1.0.tgz --tag latest --registry=https://registry.npmjs.org/
npm publish ./civicui-0.1.0-vue.0.tgz --tag vue --registry=https://registry.npmjs.org/
npm publish ./civicui-0.1.0-react.0.tgz --tag react --registry=https://registry.npmjs.org/
npm dist-tag ls civicui --registry=https://registry.npmjs.org/
```

最后一条命令列出远端标签。逐项确认 `latest`、`vue` 和 `react` 对应本次发版计划中的版本。仓库根目录保持私有。请始终使用已验证的 `.tgz` 文件发布，避免把工作目录中的其他文件一起交付。


### 每个目录交付给谁

| 目录 | 用途 | 部署注意 |
| --- | --- | --- |
| `site-dist/` | 完整的组件文档站 | 保留入口 HTML、静态资源、分块和 examples，默认按站点根路径部署 |
| `dist/html/` | 原生版 `civicui@latest` | 支持 npm 或静态站点，保留共享模块及样式 |
| `dist/vue/` | Vue 版 `civicui@vue` | 只包含 Vue 适配器及所需的组件实现 |
| `dist/react/` | React 版 `civicui@react` | 只包含 React 适配器及所需的组件实现 |
| `site-dist/examples/html/` | 无需框架编译器的完整页面 | 同站点根目录需要有 `/civic-ui/` |
| `icons-dist/` | 独立图标库 | 可以只部署图标模块，或按需取单个 SVG |
| `docs/` | 仓库内离线开发手册与组件参考 | 从 `DEVELOPMENT.md` 和 `api/README.md` 开始阅读 |

站点构建使用 `vite.config.ts` 的多入口列表，包括首页、图标库、开发手册和 `examples` 下的一级 HTML。`scripts/build-library.mjs` 单独以库模式构建原生入口、框架默认导出和按组件拆分的模块，将 Vue 和 React 标为外部依赖并生成本地包描述。随后 TypeScript 输出声明文件。开发别名不会自动出现在其他应用里，外部应用必须能解析生成包或实际静态路径。

### 发布前检查

1. 更新源文件和 API 数据，运行 `pnpm run docs`。确认生成的差异只包含预期组件。
2. 运行类型检查、站点构建、独立片段和框架回归。变更图标时检查图标数、路径及类型文件。为兼容性变化记录旧写法、新写法和迁移步骤。
3. 需要交付版本时，核对三个目录的包名、版本和 `publishConfig.tag`。构建只准备本地文件，不自动发布到外部注册表。
4. 发布前停止临时预览并重新运行 `pnpm run build:site`。核对没有测试应用，直接刷新一个深层示例 URL，检查控制台和网络面板中的资源请求。
5. 当前入口和多处链接使用绝对根路径。部署到子目录时统一调整 Vite base、文档跳转、独立示例的资源路径和服务器映射，随后重新做深链刷新测试。

## 14 排错与边界

| 现象 | 排查顺序 |
| --- | --- |
| 标签出现但内容为空 | 在控制台运行 `customElements.get("cv-button")`，检查入口返回码、首个模块错误、注册导入及 `shadowRoot` |
| TS 报基类上没有 state | 确认继承项目的 `CvComponent`。基类声明对象，子类使用具体字段初始化 `state`。独立导入了旧包时重新构建类型 |
| 改了特性但外观没变 | 核对选中的是宿主还是内部节点，再查 `observedAttributes`、缓存、`changed` 和视图读取的字段 |
| 按钮的 type 从 DOM 消失 | 宿主消费外观值，检查 `$0.type` 和 `$0.ref.className`。原生类型查看 `$0.ref.type` |
| 模型只显示初值 | 检查环境是否启用插件、路径第一段是否顶层声明、监听事件名是否准确，普通 JS 应更新返回的 `state` |
| 切换框架后空白 | 检查 slug、文件名、默认导出、框架入口导出和浏览器动态模块请求。用开发地址和产物地址分别重现 |
| 选择器的对象变成文本 | 确认使用动态 `:options` 或 JS 属性。检查标签键和模型值的数字、字符串类型是否一致 |
| 样式完全丢失 | 核对 `style.css` 请求路径与内容类型，再检查主题变量、组件的 `?inline` 导入以及 Shadow Root 内样式表 |
| API 已改但构建失败 | 运行 `pnpm run docs`，查找缺失的示例、标签、重复 slug 或脚本标识。不要直接跳过文档检查 |
| 复制代码后失败 | 区分“项目简写”和“原生 HTML”，检查插件、HTTP 服务与静态目录。测试快照过期时重新运行 `pnpm test:snippets` |
| 浏览器报告重复注册 | 检查页面是否同时加载两份组件库，统一模块入口。更改注册逻辑后用完整刷新验证 |
| Windows 构建时文件占用 | 确认占用的是 `dist`、`site-dist` 还是 `icons-dist`，停止相应预览后重新运行对应命令 |

### 能力边界

当前目录有 82 个主题，其中包含边框、色彩和排版等设计指南。106 个标签包含子项、容器和供父组件读取的配置标签，部分子项由父组件统一渲染。日期和时间控件使用自定义日历和时间面板，虚拟化列表依赖固定行高。复杂表格编辑、树节点拖放、完整 Vue 模板表达式和作用域插槽等需求应逐一核对当前组件的接口和演示。浏览器回归覆盖核心路径，跨浏览器、触屏、辅助技术和后端协议仍需按业务环境验证。
