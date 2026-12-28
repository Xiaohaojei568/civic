import { name, version } from "../../../../package.json";

// 浏览器与组件适配器通过同一份 import map 加载框架。Vue 的浏览器版本包含模板编译器。
const imports = {
  vue: {
    vue: "https://unpkg.com/vue@3.5.48/dist/vue.esm-browser.prod.js",
  },
  react: {
    react: "https://esm.sh/react@19.3.1",
    "react-dom": "https://esm.sh/react-dom@19.3.1?external=react",
    "react-dom/client": "https://esm.sh/react-dom@19.3.1/client?external=react,react-dom",
  },
};

export function frameworkCdn(mode: "vue" | "react", partial: boolean): string {
  const base = `https://unpkg.com/${name}@${version}/${mode}`;
  const library = partial
    ? `import { CsdnInputNumber } from "${base}/input-number.js";
      import { CsdnButton } from "${base}/button.js";`
    : `import CsdnUI from "${base}/index.js";`;
  const prefix = partial ? "" : "CsdnUI.";
  const script = mode === "vue"
    ? `import { createApp, ref } from "vue";
      ${library}

      const app = createApp({${partial ? "\n        components: { CsdnInputNumber, CsdnButton }," : ""}
        setup() {
          const qty = ref(3);
          return { qty };
        },
        template: \`
          <CsdnInputNumber v-model="qty" :min="0" />
          <CsdnButton type="primary" @click="qty++">增加</CsdnButton>
          <output>数量 {{ qty }}</output>
        \`
      });${partial ? "" : "\n      app.use(CsdnUI);"}
      app.mount("#app");`
    : `import { createElement, useState } from "react";
      import { createRoot } from "react-dom/client";
      ${library}

      function App() {
        const [qty, setQty] = useState(3);
        return createElement("div", null,
          createElement(${prefix}CsdnInputNumber, {
            value: qty, min: 0, onValueChange: setQty
          }),
          createElement(${prefix}CsdnButton, {
            type: "primary", onClick: () => setQty(qty + 1)
          }, "增加"),
          createElement("output", null, "数量 " + qty)
        );
      }

      createRoot(document.querySelector("#app")).render(createElement(App));`;

  const map = JSON.stringify({ imports: imports[mode] }, null, 2).replaceAll("\n", "\n      ");
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${mode === "vue" ? "Vue 3" : "React 19"} · CSDN UI</title>
    <script type="importmap">
      ${map}
    </script>
  </head>
  <body>
    <div id="app"></div>
    <script type="module">
      ${script}
    </script>
  </body>
</html>`;
}
