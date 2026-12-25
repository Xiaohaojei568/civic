import { html, render } from "lit-html";
import { icon, framework } from "../chrome";
import type { Api, Row } from "./shared";
import { reference } from "./registry";

const sections = [
  ["props", "属性", "类型 / 可选值"],
  ["events", "事件", "事件参数"],
  ["methods", "方法", "返回值"],
  ["slots", "插槽", ""],
] as const;

function table(rows: Row[], heading: string) {
  const hasType = !!heading;
  const hasDefault = rows.some((row) => row.initial !== undefined);
  return html`
    <div class="api-table">
      <table>
        <thead>
          <tr>
            <th scope="col">名称</th>
            ${hasType ? html` <th scope="col">${heading}</th> ` : null}${
              hasDefault ? html` <th scope="col">默认值</th> ` : null
            }
            <th scope="col">说明</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(
            (row) => html`
              <tr>
                <th scope="row"><code>${row.name}</code></th>
                ${hasType ? html` <td data-label=${heading}><code>${row.type}</code></td> ` : null}
                ${hasDefault ? html` <td data-label="默认值">${row.initial}</td> ` : null}
                <td>${row.description}</td>
              </tr>
            `,
          )}
        </tbody>
      </table>
    </div>
  `;
}
function groups(api: Api) {
  const items = [
    { name: api.tag!, spec: api },
    ...Object.entries(api.children ?? {}).map(([name, spec]) => ({ name, spec })),
  ];
  return items.flatMap(({ name, spec }, index) =>
    sections.flatMap(([kind, title, heading]) => {
      const rows = spec[kind] ?? [];
      if (!rows.length) return [];
      return [
        {
          name,
          rows,
          title,
          heading,
          id: "api-" + (index ? name + "-" : "") + kind,
          kind,
          child: !!index,
        },
      ];
    }),
  );
}

export function attachApi(main: HTMLElement, item: { title: string; name: string; slug: string }) {
  const mode = framework();
  const spec = reference[item.slug];
  if (!spec) throw Error("缺少组件文档 " + item.slug);
  const tag = spec.tag ?? "cv-" + item.slug;
  const list = groups({ ...spec, tag });
  const intro = main.querySelector(".intro")!;
  const first = main.querySelector("section[data-script]")!;
  first.id = "examples";
  const shortcuts = document.createElement("div");
  shortcuts.className = "doc-shortcuts";
  intro.after(shortcuts);
  const panel = document.createElement("section");
  panel.id = "api";
  main.append(panel);
  const targets = [tag, ...Object.keys(spec.children ?? {})];
  const template = first.querySelector("template")!;
  const bindings = new Set<string>();
  for (const node of template.content.querySelectorAll(targets.join(","))) {
    for (const attr of node.attributes) {
      if (/^(?:v-model|v-module|v-text|v-bind:|:)/.test(attr.name))
        bindings.add(attr.name + '="' + attr.value + '"');
    }
  }
  render(
    html`
      <div class="api-shortcuts">
        <a class="primary" href="#variants">用法示例</a>
        <a href="#examples">组合示例</a>
        <a class="primary" href="#api">${icon("list")} API 参考</a>
        ${list
          .filter((g) => !g.child)
          .map(
            (g) => html`
              <a href="${"#" + g.id}">
                ${g.title}
                <small>${g.rows.length}</small>
              </a>
            `,
          )}
        ${
          spec.children
            ? html`
              <a href=${"#" + list.find((g) => g.child)!.id}>
                子组件
                <small>${Object.keys(spec.children).length}</small>
              </a>
            `
            : null
        }
      </div>
    `,
    shortcuts,
  );
  if (bindings.size) {
    const note = document.createElement("div");
    note.className = "binding-note";
    first.querySelector("h2")!.after(note);
    render(
      html`
        <span>本例绑定</span>
        ${[...bindings].map((b) => html` <code>${b}</code> `)}
      `,
      note,
    );
  }
  let search = "";
  const update = () => {
    const query = search.trim().toLowerCase();
    const results = list
      .map((g) => ({
        ...g,
        rows: g.rows.filter((r) =>
          [g.name, g.title, r.name, r.type, r.description, r.initial]
            .join(" ")
            .toLowerCase()
            .includes(query),
        ),
      }))
      .filter((g) => g.rows.length);
    render(
      html`
        <div class="api-heading">
          <h2>${item.name} API</h2>
          <label class="search">
            ${icon("search")}
            <input
              type="search"
              aria-label="搜索当前组件 API"
              placeholder="搜索名称、类型或说明"
              .value=${search}
              @input=${(e: Event) => {
                search = (e.target as HTMLInputElement).value;
                update();
              }}
            />
          </label>
          <a href="#variants">回到示例 ↑</a>
        </div>
        <p class="api-help">
          ${
            mode === "react"
              ? html`
                React 属性使用驼峰命名。表中的
                <code>v-model</code>
                对应
                <code>value</code>
                和
                <code>onValueChange</code>
                ，具名绑定如
                <code>currentPage</code>
                和
                <code>onCurrentPageChange</code>
                。这些回调直接接收新值。
              `
              : mode === "vue"
                ? html`
                  在 Vue 中用
                  <code>:属性名</code>
                  传入动态值，用
                  <code>v-model</code>
                  双向绑定，通过
                  <code>@事件名</code>
                  监听事件。
                `
                : html`
                  在
                  <code>&lt;script setup&gt;</code>
                  中声明变量，用
                  <code>:属性名</code>
                  传入动态值。
                  <code>v-module</code>
                  与
                  <code>v-model</code>
                  等效。
                `
          }
          ${
            list.some((g) => g.kind === "events")
              ? html`
                自定义事件通过
                <code>event.detail</code>
                读取参数。
              `
              : null
          }
          ${
            list.some((g) => g.rows.some((r) => r.type.includes("Key")))
              ? html`
                <code>Key</code>
                表示字符串或数字键。
              `
              : null
          }
        </p>
        <div class="api-jumps">
          ${results.map(
            (g) => html` <a href=${"#" + g.id}>${g.child ? g.name + " " : ""}${g.title}</a> `,
          )}
        </div>
        ${
          results.length
            ? results.map(
                (g, index) => html`
                ${
                  g.child && results[index - 1]?.name !== g.name
                    ? html`<h2 class="api-group" id=${"api-" + g.name}>${g.name
                        .slice(3)
                        .split("-")
                        .map((t) => t[0].toUpperCase() + t.slice(1))
                        .join("")} API</h2>`
                    : null
                }
                <div id=${g.id} class="api-block" data-tag=${g.name} data-title=${g.title}>
                  <h3>
                    <code>${g.name}</code>
                    ${g.title}
                    <small>${g.rows.length}</small>
                  </h3>
                  ${table(g.rows, g.heading)}
                </div>
              `,
              )
            : html`
              <div class="no-results">
                没有匹配的 API。
                <button
                  class="more"
                  @click=${() => {
                    search = "";
                    update();
                  }}
                >
                  清空搜索
                </button>
              </div>
            `
        }
      `,
      panel,
    );
  };
  shortcuts.addEventListener("click", () => {
    if (search) {
      search = "";
      update();
    }
  });
  update();
}
