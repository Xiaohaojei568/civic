import { html, render } from "lit-html";
import { groups, components } from "./catalog";
import { header, icon, url } from "./chrome";
import { preview } from "./preview";
import { frameworkPicker, guide } from "./framework";

const root = document.querySelector<HTMLElement>("#catalog")!;
let search = "";
let list = localStorage.getItem("cv:layout") === "list";
const stars = new Set<string>(JSON.parse(localStorage.getItem("cv:stars") ?? "[]"));
const menu = [
  { id: "all", name: "全部组件", items: components },
  ...groups,
  { id: "star", name: "我的收藏", items: [] },
];
function update() {
  const cur = menu.find((g) => g.id === location.hash.slice(1)) ?? menu[0];
  menu.at(-1)!.items = components.filter((x) => stars.has(x.slug));
  const results = cur.items.filter((x) =>
    (x.title + x.name + x.slug)
      .toLowerCase()
      .replace(/[ -]/g, "")
      .includes(search.toLowerCase().replace(/[ -]/g, "")),
  );
  const visible = new Set(results.map((item) => item.slug));
  const searchBox = html`<label class="search"
    >${icon("search")}<input
      aria-label="搜索组件"
      placeholder="搜索组件名称"
      .value=${search}
      @input=${(e: Event) => {
        search = (e.target as HTMLInputElement).value;
        update();
      }}
    />${search
      ? html`<button
          aria-label="清空搜索"
          @click=${() => {
            search = "";
            update();
          }}
        >
          ${icon("close")}
        </button>`
      : html`<kbd>Ctrl K</kbd>`}</label
  >`;
  render(
    html`${header(update, searchBox)}
      <div class="layout">
        <aside aria-label="组件分类">
          <h3>组件分类</h3>
          ${menu.map(
            (g) =>
              html`<a
                aria-current=${g === cur ? "page" : "false"}
                class=${g === cur ? "active" : ""}
                href="#${g.id}"
                @click=${() => {
                  search = "";
                  update();
                }}
                >${icon(g.id)}${g.name}<small>${g.items.length}</small></a
              >`,
          )}
        </aside>
        <main class="catalog">
          <div class="catalog-banner">
            <div class="heading">
              <h1>${search ? "搜索结果" : cur.id === "all" ? "组件总览" : cur.name}</h1>
              <span class="total" aria-live="polite">${results.length} 个组件</span>
            </div>
            <div class="catalog-modes">${frameworkPicker(update)}${guide()}</div>
          </div>
          <div class="body-groups">
            <div class="toggle" role="group" aria-label="切换布局">
              ${[false, true].map(
                (v) =>
                  html`<button
                    aria-label=${v ? "列表视图" : "网格视图"}
                    aria-pressed=${v === list}
                    @click=${() => {
                      list = v;
                      localStorage.setItem("cv:layout", list ? "list" : "grid");
                      update();
                    }}
                  >
                    ${icon(v ? "list" : "all")}
                  </button>`,
              )}
            </div>
            ${groups.map((group) => {
              const items = group.items.filter((i) => visible.has(i.slug));
              if (!items.length) return null;
              return html`<section>
                <h2>${icon(group.id)}${group.name} <small>${items.length}</small></h2>
                <div class=${list ? "entries list" : "entries"}>
                  ${items.map(
                    (i) =>
                      html`<article>
                        <a href=${url(`/examples/${i.slug}.html`)}
                          ><div class="mini" aria-hidden="true">${preview(i.slug)}</div>
                          <div class="caption"><b>${i.title}</b><span>${i.name}</span></div></a
                        >
                        <a
                          class="api-link"
                          href=${url(`/examples/${i.slug}.html`) + "#api"}
                          aria-label="${i.title} API"
                          >API ${icon("next")}</a
                        >
                        <button
                          class="star"
                          title=${stars.has(i.slug) ? "取消收藏" : "收藏"}
                          aria-label="收藏${i.title}"
                          aria-pressed=${stars.has(i.slug)}
                          @click=${() => {
                            if (stars.has(i.slug)) stars.delete(i.slug);
                            else stars.add(i.slug);
                            localStorage.setItem("cv:stars", JSON.stringify([...stars]));
                            update();
                          }}
                        >
                          ${icon("star")}
                        </button>
                      </article>`,
                  )}
                </div>
              </section>`;
            })}
            ${!results.length
              ? html`<div class="no-results">
                  ${search ? "没有匹配的组件" : "点击组件旁的星标，即可在这里找到它。"}<a
                    href="#all"
                    @click=${() => {
                      search = "";
                      update();
                    }}
                    >查看全部组件</a
                  >
                </div>`
              : null}
          </div>
        </main>
      </div>`,
    root,
  );
}
window.addEventListener("hashchange", () => {
  window.scrollTo(0, 0);
  update();
});
window.addEventListener("popstate", update);
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    document.querySelector("input")?.focus();
  }
  if (e.key === "Escape") {
    search = "";
    update();
    document.querySelector("input")?.blur();
  }
});
update();
