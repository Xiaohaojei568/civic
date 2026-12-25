import { html, render } from "lit-html";
import { icons, iconSvg, type IconOptions } from "../icons";
import { header, icon } from "./chrome";
const root = document.querySelector<HTMLElement>("#gallery")!;
const categories = ["全部", ...new Set(icons.map((i) => i.category))];
let current = categories[0],
  query = "",
  selected = icons.find((i) => i.name === "rocket")!;
let size = 40,
  width = 1.8,
  duo = true,
  color = "#6663e7",
  accent = "#0ba88f",
  status = "";
let timer = 0;
const feedback = (msg: string) => {
  status = msg;
  update();
  clearTimeout(timer);
  timer = window.setTimeout(() => {
    status = "";
    update();
  }, 1900);
};
async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    feedback("已复制到剪贴板");
  } catch {
    const area = root.querySelector("textarea")!;
    area.value = text;
    area.focus();
    area.select();
    feedback("已选中，请手动复制");
  }
}
function save(text: string) {
  const a = document.createElement("a");
  const url = URL.createObjectURL(new Blob([text], { type: "image/svg+xml" }));
  a.href = url;
  a.download = selected.name + ".svg";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const value = (e: Event) => (e.target as HTMLInputElement).value;
const clean = (s: string) => s.replace(/[-_ ]/g, "").toLowerCase();
function update() {
  const results = icons.filter(
    (i) =>
      (current === "全部" || i.category === current) &&
      clean(i.name + i.label).includes(clean(query)),
  );
  const options: IconOptions = {
    size,
    strokeWidth: width,
    color,
    accent,
    variant: duo ? "duotone" : "line",
    label: selected.label,
  };
  const tag = `<cv-icon name="${selected.name}" size="${size}" color="${color}"${duo ? ' variant="duotone" accent="' + accent + '"' : ""} stroke-width="${width}" label="${selected.label}"></cv-icon>`;
  const svg = iconSvg(selected.name, options);
  render(
    html`${header(
        update,
        html`<label class="search"
          >${icon("search")}<input
            placeholder="搜索中文或英文"
            aria-label="搜索图标"
            .value=${query}
            @input=${(e: Event) => {
              query = value(e);
              update();
            }}
          />${query
            ? html`<button
                aria-label="清空搜索"
                @click=${() => {
                  query = "";
                  update();
                }}
              >
                ${icon("close")}
              </button>`
            : null}</label
        >`,
      )}
      <main class="library">
        <div class="lib-intro">
          <div>
            <h1>Civic Icons <small>${icons.length}</small></h1>
            <p>24 × 24 网格 · 支持线性与双色 · 可独立使用</p>
          </div>
          <div class="modes">
            ${["线性", "双色"].map(
              (label, i) =>
                html`<button
                  aria-pressed=${duo === !!i}
                  @click=${() => {
                    duo = !!i;
                    update();
                  }}
                >
                  ${label}
                </button>`,
            )}
          </div>
        </div>
        <div class="categories">
          ${categories.map(
            (c) =>
              html`<button
                aria-pressed=${c === current}
                @click=${() => {
                  current = c;
                  update();
                }}
              >
                ${c}
              </button>`,
          )}
        </div>
        <div class="lib-layout">
          <div>
            ${results.length
              ? html`<div class="glyphs">
                  ${results.map(
                    (i) =>
                      html`<button
                        title=${i.label}
                        aria-pressed=${selected === i}
                        @click=${() => {
                          selected = i;
                          status = "";
                          update();
                          if (matchMedia("(max-width: 780px)").matches)
                            root.querySelector(".inspector")?.scrollIntoView({ block: "start" });
                        }}
                      >
                        <cv-icon
                          name=${i.name}
                          variant=${options.variant}
                          size="30"
                          accent=${accent}
                          stroke-width=${width}
                        ></cv-icon
                        ><span>${i.name}</span>
                      </button>`,
                  )}
                </div>`
              : html`<div class="no-results">
                  没有找到匹配图标
                  <button
                    class="more"
                    @click=${() => {
                      query = "";
                      current = "全部";
                      update();
                    }}
                  >
                    重置搜索
                  </button>
                </div>`}
          </div>
          <div class="inspector">
            <h2>${selected.name} <small>${selected.label}</small></h2>
            <div class="canvas">
              <cv-icon
                name=${selected.name}
                label=${selected.label}
                variant=${options.variant}
                color=${color}
                accent=${accent}
                size=${size}
                stroke-width=${width}
              ></cv-icon>
            </div>
            <label
              >尺寸
              <input
                type="range"
                min="16"
                max="96"
                step="2"
                .value=${String(size)}
                @input=${(e: Event) => {
                  size = +value(e);
                  update();
                }}
              /><output>${size}px</output></label
            >
            <label
              >线宽
              <input
                type="range"
                min="1"
                max="3"
                step=".1"
                .value=${String(width)}
                @input=${(e: Event) => {
                  width = +value(e);
                  update();
                }}
              /><output>${width.toFixed(1)}</output></label
            >
            <div class="swatches">
              <label
                >主色<input
                  type="color"
                  .value=${color}
                  @input=${(e: Event) => {
                    color = value(e);
                    update();
                  }}
              /></label>
              ${duo
                ? html`<label
                    >辅色<input
                      type="color"
                      .value=${accent}
                      @input=${(e: Event) => {
                        accent = value(e);
                        update();
                      }}
                  /></label>`
                : null}
              <button
                class="more"
                @click=${() => {
                  size = 40;
                  width = 1.8;
                  color = "#6663e7";
                  accent = "#0ba88f";
                  duo = true;
                  update();
                }}
              >
                重置
              </button>
            </div>
            <textarea readonly aria-label="图标标签" .value=${tag}></textarea>
            <div class="export">
              <button @click=${() => copy(tag)}>${icon("copy")}复制标签</button
              ><button @click=${() => copy(svg)}>复制 SVG</button
              ><button aria-label="下载 SVG" title="下载 SVG" @click=${() => save(svg)}>
                ${icon("download")}
              </button>
            </div>
            <div class="notice" role="status">
              ${status || html`<a class="more" href="/examples/icon.html">组件用法 →</a>`}
            </div>
          </div>
        </div>
      </main>`,
    root,
  );
}
update();
