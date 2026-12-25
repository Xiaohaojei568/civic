import { html, render, nothing } from "lit-html";
import { version } from "../../package.json";
import { componentImport, entryPath, sample } from "./start-source";
import { groups } from "./catalog";
import { componentName, componentTags } from "./api/registry";
import { framework, icon, url } from "./chrome";

const environments = {
  html: { label: "HTML", file: "index.html", template: "vanilla", hint: "支持 Vite 项目和静态网页，无需安装框架。" },
  vue: { label: "Vue", file: "src/App.vue", template: "vue", hint: "适用于 Vue 3.5 及以上的 3.x 项目，无需配置自定义标签。" },
  react: { label: "React", file: "src/App.jsx", template: "react", hint: "请使用 React 19 和对应版本的 react-dom。" },
};
const commands = {
  npm: "npm install civicui",
  pnpm: "pnpm add civicui",
  Yarn: "yarn add civicui",
  本地包: `npm install ./civicui-${version}.tgz`,
};
export async function quickStart(root: HTMLElement, highlight: (source: string) => unknown) {
  const mode = framework();
  const env = environments[mode];
  let manager: keyof typeof commands = "npm";
  let partial = false;
  let staticSite = false;
  let selected = "input";
  const choice = (label: string, active: boolean, action: () => void) =>
    html`<button type="button" aria-pressed=${active} @click=${() => { action(); draw(); }}>${label}</button>`;
  function copy(source: string) {
    return html`<button class="guide-copy" type="button" @click=${async (e: Event) => {
      const button = e.currentTarget as HTMLButtonElement;
      const status = button.querySelector("span")!;
      try {
        await navigator.clipboard.writeText(source);
        status.textContent = "已复制";
      } catch {
        const pre = button.closest(".guide-code")!.querySelector("pre")!;
        const range = document.createRange();
        range.selectNodeContents(pre);
        window.getSelection()?.removeAllRanges();
        window.getSelection()?.addRange(range);
        status.textContent = "已选中，请复制";
      }
      setTimeout(() => { status.textContent = "复制"; }, 1600);
    }}>${icon("copy")}<span aria-live="polite">复制</span></button>`;
  }
  const command = (source: string) =>
    html`<div class="guide-code install-line">${icon("terminal")}<pre>${source}</pre>${copy(source)}</div>`;
  function draw() {
    const source = sample(mode, partial, staticSite);
    const entry = entryPath(mode, staticSite);
    const examplePath = entryPath(mode, staticSite, "button");
    const runner = manager === "pnpm" ? "pnpm dev" : manager === "Yarn" ? "yarn dev" : "npm run dev";
    const single = componentImport(mode, staticSite, selected);
    const tags = componentTags(selected);
    render(html`
      <section id="install">
        <div class="guide-heading">
          <h2><span>1</span>安装组件库</h2>
          <div class="guide-options" role="group" aria-label="安装方式">
            ${(Object.keys(commands) as (keyof typeof commands)[]).map(key =>
              choice(key, manager === key, () => { manager = key; }))}
          </div>
        </div>
        <p>${manager === "本地包"
            ? html`将 <code>civicui-${version}.tgz</code> 放在项目的 package.json 同级目录，再运行以下命令。`
            : html`${env.hint} 在项目根目录执行安装命令。`}</p>
        ${command(commands[manager])}
        <details class="create-project">
          <summary>还没有项目？使用 Vite 创建 ${env.label} 项目</summary>
          ${command(`npm create vite@latest civic-demo -- --template ${env.template}\ncd civic-demo\nnpm install`)}
          <p>完成后在 <code>civic-demo</code> 目录执行上面的组件库安装命令。</p>
        </details>
      </section>
      <section id="import">
        <div class="guide-heading">
          <h2><span>2</span>引入与使用</h2>
          <div class="guide-options import-options" role="group" aria-label="引入方式">
            ${choice("全量引入", !partial, () => { partial = false; })}
            ${choice("按需引入", partial, () => { partial = true; })}
          </div>
        </div>
        <p>${partial
          ? html`按组件路径引入，例如 <code>${examplePath}</code>。本例只注册数字输入框、按钮及配套子组件。`
          : html`从 <code>${entry}</code> 一次注册全部组件。${mode === "html" ? "在页面中直接使用 cv- 标签。" : "在各个文件中按名称导入要使用的组件。"}`}
          ${staticSite ? "在页面头部加载公共样式。" : html`公共样式 <code>civicui/style.css</code> 只需引入一次。`}</p>
        ${mode === "html" ? html`
          <div class="guide-options html-options" role="group" aria-label="HTML 运行方式">
            ${choice("Vite 项目", !staticSite, () => { staticSite = false; })}
            ${choice("静态网页", staticSite, () => { staticSite = true; })}
          </div>` : nothing}
        ${staticSite ? html`<p>将 <code>node_modules/civicui</code> 中的根目录 JS 文件、<code>components/</code> 和
          <code>style.css</code> 复制到网站的 <code>/civic-ui/</code> 目录，保留目录结构。通过 HTTP 服务打开网页。</p>` : nothing}
        <div class="guide-code starter-example">
          <div class="guide-preview">
            <span class="preview-name">运行效果</span>
            <div class=${mode === "html" ? "counter-demo" : "stage"}></div>
          </div>
          <div class="code-bar"><strong>${icon("code")}${env.file}</strong>${copy(source)}</div>
          <pre class="snippet">${highlight(source)}</pre>
        </div>
        <p class="run-note">将代码放入 <code>${env.file}</code>${staticSite ? "，打开已部署的页面" : html`，在项目目录运行 <code>${runner}</code>`}。点击“增加”，数量应从 3 变为 4。</p>
      </section>
      <section id="component-import">
        <div class="guide-heading">
          <h2><span>3</span>查找组件的按需入口</h2>
          <select aria-label="选择要引入的组件" @change=${(e: Event) => {
            selected = (e.target as HTMLSelectElement).value;
            draw();
          }}>
            ${groups.map(group => html`<optgroup label=${group.name}>
              ${group.items.map(item => html`<option value=${item.slug} ?selected=${item.slug === selected}>${item.name} · ${item.title}</option>`)}
            </optgroup>`)}
          </select>
        </div>
        <p>${mode === "html" ? "引入后即可使用下方标签。" : "代码包含同组的子组件和可用服务，保留实际用到的名称即可。"}按需使用时，请移除项目中的全量入口。</p>
        <div class="guide-code entry-line"><pre>${highlight(single)}</pre>${copy(single)}</div>
        <div class="guide-exports">
          ${tags.map(tag => html`<code>${mode === "html" ? tag : componentName(tag)}</code>`)}
          <a href=${url("/examples/" + selected + ".html")}>查看示例与 API ${icon("next")}</a>
        </div>
      </section>
    `, root);
  }
  draw();
  if (mode !== "html") {
    const adapter = await (mode === "vue" ? import("./mount-vue") : import("./mount-react"));
    await adapter.mount("start", root.querySelector(".stage")!);
  } else {
    const preview = root.querySelector<HTMLElement>(".counter-demo")!;
    let qty = 3;
    const update = () => render(html`
      <cv-input-number min="0" .value=${qty} @change=${(e: CustomEvent) => {
        qty = Number(e.detail);
        update();
      }}></cv-input-number>
      <cv-button type="primary" @click=${() => { qty++; update(); }}>增加</cv-button>
      <output>数量 ${qty}</output>
    `, preview);
    update();
  }
}
