import { html, render } from "lit-html";
import { groups } from "./catalog";
import { framework, icon, url } from "./chrome";

export function navigation(main: HTMLElement, slug: string) {
  const side = document.createElement("aside");
  side.className = "doc-side";
  side.setAttribute("aria-label", "组件导航");
  const toggle = document.createElement("button");
  toggle.className = "doc-menu";
  toggle.setAttribute("aria-expanded", "false");
  render(html`${icon("list")} 组件目录`, toggle);
  main.prepend(side, toggle);
  let q = "";
  const draw = () => {
    const list = groups
      .map((group) => ({
        ...group,
        items: group.items.filter((c) =>
          [c.title, c.name, c.slug].join("").toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.items.length);
    render(
      html`<label>${icon("search")}<input type="search" placeholder="搜索组件" aria-label="查找组件" @input=${(
        e: Event,
      ) => {
        q = (e.target as HTMLInputElement).value.trim().toLowerCase();
        draw();
        side.querySelector(".side-content")!.scrollTop = 0;
      }} /></label>
      <div class="side-content">${list.map(
        (group) => html`<div class="side-group">
        <strong>${group.name}</strong>
        ${group.items.map((c) => html`<a aria-current=${slug === c.slug ? "page" : "false"} href=${url("/examples/" + c.slug + ".html")}>${c.name} <span>${c.title}</span></a>`)}
      </div>`,
      )}
      ${list.length ? null : html`<p>没有找到组件</p>`}
    </div>`,
      side,
    );
  };
  draw();
  const reveal = () => {
    const a = side.querySelector<HTMLElement>('[aria-current="page"]')!;
    const pane = side.querySelector(".side-content")!;
    if (a) pane.scrollTop = a.offsetTop - pane.clientHeight * 0.34;
  };
  requestAnimationFrame(reveal);
  const setOpen = (open: boolean) => {
    toggle.setAttribute("aria-expanded", String(open));
    side.classList.toggle("is-open", open);
    if (open) {
      reveal();
      side.querySelector("input")?.focus({ preventScroll: true });
    }
  };
  toggle.onclick = () => setOpen(!side.classList.contains("is-open"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && side.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener("pointerdown", (e) => {
    if (!e.composedPath().includes(side) && !e.composedPath().includes(toggle)) setOpen(false);
  });
}

const files = import.meta.glob<string>("/src/{package/*,icons}/*.ts", {
  query: "?raw",
  import: "default",
});
function sourcePath(slug: string) {
  const group = groups.find((group) => group.items.some((c) => c.slug === slug))!.id;
  const paths: Record<string, string> = {
    button: "Button/Button",
    splitter: "Basic/Splitter",
    watermark: "Basic/Other",
    divider: "Basic/Other",
    icon: "../icons/element",
    "date-picker-panel": "Form/DateField",
    "date-picker": "Form/DateField",
    "datetime-picker": "Form/DateField",
    "time-picker": "Form/DateField",
    "time-select": "Form/Pickers",
    calendar: "Form/Pickers",
    form: "Form/Form",
    upload: "Form/Upload",
    pagination: "Data/Table",
  };
  const name =
    paths[slug] ??
    (slug === "segmented"
      ? "Form/Choices"
      : group === "data"
        ? /^tree/.test(slug)
          ? "Data/Tree"
          : /^table/.test(slug)
            ? "Data/Table"
            : /^(carousel|collapse|tabs|infinite-scroll|tour)$/.test(slug)
              ? "Data/Panels"
              : "Data/Display"
        : group === "form"
          ? /^input/.test(slug)
            ? "Form/Inputs"
            : /^(select|select-v2|tree-select|cascader|mention|autocomplete)$/.test(slug)
              ? "Form/Select"
              : slug.includes("picker")
                ? "Form/Pickers"
                : "Form/Choices"
          : group === "feedback"
            ? ["message", "notification"].includes(slug)
              ? "Feedback/Toast"
              : ["popover", "popconfirm", "tooltip"].includes(slug)
                ? "Feedback/Floating"
                : ["dialog", "drawer", "message-box"].includes(slug)
                  ? "Feedback/Modal"
                  : "Feedback/Feedback"
            : group === "navigation"
              ? slug === "tabs"
                ? "Data/Panels"
                : "Navigation/Navigation"
              : "Basic/Basic");
  return "/src/" + (name.startsWith("../") ? name.slice(3) : "package/" + name) + ".ts";
}
export function supplement(main: HTMLElement, slug: string) {
  const path = sourcePath(slug);
  if (!files[path]) throw Error("缺少组件源码 " + path);
  const source = document.createElement("div");
  source.className = "doc-extra";
  const tag =
    slug === "layout"
      ? "cv-row"
      : slug === "checkbox" || slug === "radio"
        ? "cv-" + slug + "-group"
        : "cv-" + slug;
  const type = tag
    .slice(3)
    .split("-")
    .map((t) => t[0].toUpperCase() + t.slice(1))
    .join("");
  const mode = framework();
  const entry = mode === "html" ? "civicui" : "civicui/" + mode;
  const declaration = mode === "vue"
    ? `import { ref } from "vue";\nimport type { ${type}Instance } from "${entry}";\n\nconst componentRef = ref<${type}Instance>();`
    : mode === "react"
      ? `import { useRef } from "react";\nimport type { ${type}Instance } from "${entry}";\n\n// 在函数组件中声明\nconst componentRef = useRef<HTMLElementTagNameMap["${tag}"]>(null);\nconst instance: ${type}Instance | null = componentRef.current;`
      : `import type { ${type}Instance } from "${entry}";\n\nconst element: ${type}Instance | null = document.querySelector("${tag}");`;
  const rule =
    slug === "form"
      ? `\n\nimport type { FormRule } from "${entry}";\n\nconst rules: Record<string, FormRule[]> = {\n  count: [{ type: "integer", min: 1, max: 50, message: "请输入 1 至 50 的整数" }]\n};`
      : "";
  render(
    html`<div id="types"><h2>类型声明</h2>
 <p>从当前环境的入口导入实例类型，挂载后通过引用调用公开方法。</p>
 <pre class="snippet">${declaration + rule}</pre></div>
 <div id="source"><h2>组件源码</h2>
 <details @toggle=${async (e: Event) => {
   const el = e.target as HTMLDetailsElement;
   const pre = el.querySelector("pre")!;
   if (el.open && !pre.textContent) pre.textContent = await files[path]();
 }}><summary>${icon("code")} ${path.slice(1)}</summary><pre class="snippet"></pre></details></div>`,
    source,
  );
  main.querySelector("#api")!.after(source);
}
