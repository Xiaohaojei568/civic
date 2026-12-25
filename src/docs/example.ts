import { html, render } from "lit-html";
import "../main";
import { frameworkPicker, guide } from "./framework";
import { attachApi } from "./api";
import { navigation, supplement } from "./detail";
import { components, groups } from "./catalog";
import { header, icon, framework, url } from "./chrome";

const slug = location.pathname.split("/").at(-1)?.replace(".html", "");
const mode = framework();
const i = components.findIndex((c) => c.slug === slug);
const item = components[i];
const container = document.querySelector("main")!;
const banner = document.createElement("div");
banner.style.display = "contents";
document.body.prepend(banner);
function update() {
  render(header(update), banner);
}
update();
const intro = document.createElement("div");
container.prepend(intro);
const group = groups.find((g) => g.id === item?.group);
render(
  html`
    <div class="crumb">
      <a href=${url("/")}>组件总览</a>
      ${
        group
          ? html`
            ${icon("next")}
            <a href="${url("/")}#${group.id}">${group.name}</a>
          `
          : null
      }${icon("next")}${item?.title ?? "快速上手"}
    </div>
    <h1>
      ${item?.title ?? "快速上手"}
      <span>${item?.name ?? "Civic UI"}</span>
    </h1>
  `,
  intro,
);
if (item) {
  attachApi(container, item);
  navigation(container, item.slug);
  supplement(container, item.slug);
}
const bar = document.createElement("div");
bar.className = "framework-bar";
container.querySelector(".intro")!.after(bar);
render(
  html`${frameworkPicker()}${
    item ? guide() : html`<a class="guide-link" href="/developer.html">开发文档 ${icon("next")}</a>`
  }`,
  bar,
);
if (item && mode === "html") {
  const note = document.createElement("p");
  note.className = "setup-hint";
  render(html`项目简写使用 Civic UI 的 Vite 插件。无需编译时，请切换到“原生 HTML”。`, note);
  bar.after(note);
}

const paging = document.createElement("div");
paging.className = "paging";
container.append(paging);
render(
  [components[i - 1], components[i + 1]].map(
    (c, k) => html`
      <a href=${url(c ? `/examples/${c.slug}.html` : "/")}>
        ${k ? null : icon("back")}${c?.title ?? "组件总览"}${k ? icon("next") : null}
      </a>
    `,
  ),
  paging,
);
const nativePages = import.meta.glob<string>("/examples/html/*.html", {
  query: "?raw",
  import: "default",
});
const snippets = import.meta.glob<string>("/examples/scripts/*.js", {
  query: "?raw",
  import: "default",
});
// 高亮使用纯文本插值，保留示例的原始缩进和可复制内容。
function highlight(source: string) {
  const tokens = source.split(
    /(<\/?[\w-]+|"(?:[^"\\]|\\.)*"|'[^']*'|\b(?:import|from|const|let|function|return|async|await|true|false)\b|[\w-]+(?==))/g,
  );
  return tokens.map((token, i) => {
    if (i % 2 === 0) return token;
    const kind = token.startsWith("<") ? "tag" : /^["']/.test(token) ? "string" : "key";
    // prettier-ignore
    return html`<span class=${kind}>${token}</span>`;
  });
}
async function showSetup(template: HTMLTemplateElement, demo: HTMLElement, id: string) {
  const js = await snippets[`/examples/scripts/${id}.js`]();
  const raw = template.innerHTML
    .replace(/^ {8}/gm, "")
    .trim()
    .replace(
      /="([^"]*&quot;[^"]*)"/g,
      (_, s: string) => "='" + s.replaceAll("&quot;", '"').replaceAll("'", "&#39;") + "'",
    )
    .replace(/=""/g, "");
  const source =
    raw +
    "\n\n<script setup>\n" +
    js
      .trim()
      .split("\n")
      .map((line) => "  " + line)
      .join("\n") +
    "\n</script>";
  showCode(
    demo,
    source,
    !!item && demo.closest("section") === container.querySelector("section[data-script]"),
  );
}
const examples: Promise<void>[] = [];
for (const tpl of document.querySelectorAll<HTMLTemplateElement>("main section > template")) {
  const section = tpl.parentElement!;
  const demo = document.createElement("div");
  demo.className = "demo";
  tpl.replaceWith(demo);
  const frame = document.createElement("div");
  frame.className = "stage";
  demo.append(frame);
  frame.append(tpl.content.cloneNode(true));
  if (mode === "html") examples.push(showSetup(tpl, demo, section.dataset.script!));
  else section.hidden = true;
}
function showCode(demo: HTMLElement, original: string, first = false, native?: string) {
  const path = `/examples/html/${slug}.html`;
  const load = native ? async () => native : first ? nativePages[path] : undefined;
  let source = original;
  let highlighted = highlight(source);
  const controls = document.createElement("div");
  demo.append(controls);
  let copied = false,
    open = false;
  const draw = () =>
    render(
      html`
        <div class="code-bar">
          ${
            load
              ? html`
                <div class="source-choices">
                  ${["项目简写", "原生 HTML"].map(
                    (label, index) => html`
                      <button
                        aria-pressed=${index === Number(source !== original)}
                        @click=${async () => {
                          source = index ? (await load()).trim() : original;
                          highlighted = highlight(source);
                          open = true;
                          copied = false;
                          draw();
                        }}
                      >
                        ${label}
                      </button>
                    `,
                  )}
                </div>
              `
              : null
          }
          <button
            aria-expanded=${open}
            @click=${() => {
              open = !open;
              draw();
            }}
          >
            ${icon("code")}${open ? "收起代码" : "查看代码"}
          </button>
          <button
            @click=${async () => {
              try {
                await navigator.clipboard.writeText(source);
                copied = true;
                draw();
                setTimeout(() => {
                  copied = false;
                  draw();
                }, 1400);
              } catch {
                open = true;
                draw();
                const range = document.createRange();
                range.selectNodeContents(controls.querySelector("pre")!);
                window.getSelection()?.removeAllRanges();
                window.getSelection()?.addRange(range);
              }
            }}
          >
            ${icon("copy")}${copied ? "已复制" : "复制代码"}
          </button>
        </div>
        ${
          open && source !== original
            ? html`
              <p class="native-help">
                把构建后的
                <code>dist</code>
                放到网站根目录下的
                <code>civic-ui</code>
                ，即可用浏览器加载。
                ${native ? null : html`<a href=${path} target="_blank" rel="noopener">运行独立示例 ↗</a>`}
              </p>
            `
            : null
        }
        <pre class="snippet" ?hidden=${!open}>${highlighted}</pre>
      `,
      controls,
    );
  draw();
}
const gallery = container.querySelector<HTMLElement>("#variants");
const htmlSamples = import.meta.glob<{ code: string; native: string }[]>(
  "/examples/.variants/*/html.js",
  { import: "default" },
);
if (gallery && mode !== "html") gallery.hidden = true;

async function showVariants() {
  if (!gallery) return;
  const cells = [...gallery.querySelectorAll<HTMLElement>(".variant-cell")];
  if (mode === "html") {
    const rows = await htmlSamples[`/examples/.variants/${slug}/html.js`]();
    cells.forEach((cell, i) =>
      showCode(cell.querySelector(".demo")!, rows[i].code, false, rows[i].native),
    );
    return;
  }
  const adapter = await (mode === "vue" ? import("./mount-vue") : import("./mount-react"));
  const mounts = cells.map((cell) => {
    const mount = document.createElement("div");
    mount.className = "variant-preview";
    cell.querySelector(".variant-preview")!.replaceWith(mount);
    // 用当前框架的属性名解释上方的用法。
    if (mode === "react") {
      for (const code of cell.querySelectorAll("p code")) {
        code.textContent = code.textContent!.replace(
          /^(?!aria-)([a-z]+(?:-[a-z]+)+)(?==|$)/,
          (name) => name.replace(/-([a-z])/g, (_, c) => c.toUpperCase()),
        );
      }
    }
    return mount;
  });
  gallery.hidden = false;
  const sources = await adapter.mountSamples(slug!, mounts);
  cells.forEach((cell, i) => showCode(cell.querySelector(".demo")!, sources[i].trim()));
}

function outline() {
  if (!gallery) return;
  const rail = document.createElement("div");
  rail.className = "page-index";
  rail.setAttribute("aria-label", "本页目录");
  const items: Array<{ id: string; title: string; depth?: boolean }> = [];
  for (const section of container.querySelectorAll<HTMLElement>(
    ".variant-cell, .detail > section:not(#api)",
  )) {
    if (!section.id) section.id = "demo-" + items.length;
    const heading = section.querySelector("h2")!;
    const title = heading.textContent!.trim();
    items.push({ id: section.id, title });
    if (section.classList.contains("variant-cell")) {
      const anchor = document.createElement("a");
      anchor.href = "#" + section.id;
      anchor.setAttribute("aria-label", "定位到" + title);
      heading.append(anchor);
    }
  }
  const nameOf = (tag: string) =>
    tag
      .replace(/^cv-/, "")
      .split("-")
      .map((x) => x[0].toUpperCase() + x.slice(1))
      .join("");
  let previous = "";
  for (const el of container.querySelectorAll<HTMLElement>("#api .api-block")) {
    const tag = el.dataset.tag!;
    if (previous !== tag) {
      items.push({ id: previous ? "api-" + tag : "api", title: nameOf(tag) + " API" });
      previous = tag;
    }
    items.push({ id: el.id, title: el.dataset.title!, depth: true });
  }
  items.push(
    { id: "types", title: "类型声明" },
    { id: "source", title: "组件源码" },
    { id: "reference", title: "示例对照" },
  );
  const clearFilter = (id: string) => {
    if (!id.startsWith("api")) return;
    const input = container.querySelector<HTMLInputElement>("#api input");
    if (input?.value) {
      input.value = "";
      input.dispatchEvent(new Event("input"));
    }
  };
  render(
    html`
  <div class="index-inner">
   <strong>本页目录</strong>
   ${items.map(({ id, title, depth }) => html`<a class=${depth ? "sub" : ""} href=${"#" + id} @click=${() => clearFilter(id)}>${title}</a>`)}
  </div>
  <select aria-label="跳转到示例" @change=${(e: Event) => {
    const id = (e.target as HTMLSelectElement).value;
    clearFilter(id);
    location.hash = id;
  }}>
    ${items.map(({ id, title, depth }) => html`<option value=${id}>${depth ? "　" : ""}${title}</option>`)}
  </select>`,
    rail,
  );
  container.querySelector(".doc-shortcuts")!.after(rail);
  const anchors = rail.querySelectorAll("a"),
    picker = rail.querySelector("select")!;
  let current = -1;
  const sync = () => {
    const index = items.findLastIndex(({ id }) => {
      const node = document.getElementById(id);
      return node && node.getClientRects().length && node.getBoundingClientRect().top <= 142;
    });
    const active = Math.max(0, index);
    if (current === active) return;
    anchors[current]?.removeAttribute("aria-current");
    anchors[active].setAttribute("aria-current", "location");
    picker.selectedIndex = active;
    current = active;
    const pane = anchors[active].parentElement!;
    const top = anchors[active].offsetTop;
    if (top < pane.scrollTop + 32 || top + 36 > pane.scrollTop + pane.clientHeight)
      pane.scrollTop = top - pane.clientHeight / 2;
  };
  window.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("hashchange", () => render(html`${frameworkPicker()}${guide()}`, bar));
  sync();
}
const sources = import.meta.glob<string>(["/examples/vue/*.vue", "/examples/react/*.jsx"], {
  query: "?raw",
  import: "default",
});
function ready() {
  outline();
  delete document.documentElement.dataset.docPending;
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  document.documentElement.dataset.ready = "true";
}
function showFailure(error: unknown) {
  const message = document.createElement("p");
  message.setAttribute("role", "alert");
  message.textContent = "示例加载失败，请刷新后重试。";
  bar.after(message);
  delete document.documentElement.dataset.docPending;
  console.error(error);
}

// 入口在 head 中，后续的模块脚本还要初始化每个示例的绑定。
const bindingsReady =
  document.readyState === "complete"
    ? Promise.resolve()
    : new Promise<void>((resolve) => {
        document.addEventListener("DOMContentLoaded", () => resolve(), { once: true });
      });

async function showFramework() {
  const original = container.querySelector("section[data-script]")!;
  const section = document.createElement("section");
  const vue = mode === "vue";
  const extension = vue ? "vue" : "jsx";
  const source = sources[`/examples/${mode}/${slug}.${extension}`];
  const title = original.querySelector("h2")!.textContent;
  original.before(section);
  container.querySelectorAll("section[data-script]").forEach((el) => el.remove());
  section.id = "examples";
  render(
    html`
      <h2>${title}</h2>
      <div class="binding-note">
        <span>${vue ? "Vue 3" : "React 19"}</span>
        <code>${slug}.${extension}</code>
        <span>${vue ? "通过组件 ref 的 .el 访问原生元素" : "通过 ref.current 访问原生元素"}</span>
      </div>
      <div class="demo"><div class="stage" aria-busy="true">正在加载示例…</div></div>
    `,
    section,
  );
  const stage = section.querySelector<HTMLElement>(".stage")!;
  const [code, adapter] = await Promise.all([
    source(),
    vue ? import("./mount-vue") : import("./mount-react"),
  ]);
  showCode(section.querySelector(".demo")!, code.trim());
  stage.textContent = "";
  await Promise.all([adapter.mount(slug!, stage), showVariants()]);
  stage.removeAttribute("aria-busy");
}
if (slug === "start") {
  const advanced = container.querySelector("details")!;
  if (mode !== "html") {
    advanced.hidden = true;
    void bindingsReady.then(() => advanced.remove());
  } else if (location.hash === "#models") advanced.open = true;
  const guide = import("./start").then(({ quickStart }) =>
    quickStart(document.getElementById("getting-started")!, highlight),
  );
  void Promise.all([bindingsReady, ...examples, guide]).then(ready).catch(showFailure);
} else if (mode === "html") {
  void Promise.all([bindingsReady, ...examples, showVariants()])
    .then(ready)
    .catch(showFailure);
} else {
  void bindingsReady.then(showFramework).then(ready).catch(showFailure);
}
document.documentElement.dataset.docPending = "samples";
