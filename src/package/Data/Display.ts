import { progressColor, type ProgressColor } from "../../utils/progress";
import { renderIcon } from "../../icons/lit";
import { CvElement, html, define, nothing, clamp } from "../../utils/CvElement";
import css from "./Display.css?inline";

class Display extends CvElement {
  protected styles = this.css(css);
  get format(): ((percentage: number) => string) | undefined {
    return this.read("format", undefined);
  }
  set format(value: (percentage: number) => string) {
    this.write("format", value);
  }
  get color(): ProgressColor {
    return this.read("color");
  }
  set color(value: ProgressColor) {
    this.write("color", value);
  }
  private failed = false;
  private dismissed = false;
  private showPreview = false;
  protected changed(name: string) {
    if (name === "src") this.failed = false;
  }
  openPreview() {
    if (this.localName !== "cv-image" || !this.str("src") || this.failed) return;
    this.showPreview = true;
    this.refresh();
    this.shadowRoot?.querySelector("dialog")?.showModal();
  }
  close() {
    if (this.emit("close")) {
      this.dismissed = true;
      this.refresh();
    }
  }
  protected view() {
    const src = this.str("src"),
      v = this.value,
      label = this.str("label"),
      title = this.str("title");
    switch (this.localName) {
      case "cv-avatar":
      case "cv-image": {
        const avatar = this.localName === "cv-avatar",
          size =
            ({ small: 24, large: 56 } as Record<string, number>)[this.size] || this.num("size", 40);
        const preview = !avatar && (this.has("preview") || this.has("preview-src-list"));
        return html`<div
            class="${avatar ? "avatar" : ""} ${this.str("shape", "circle")}"
            style="${avatar ? `width:${size}px;height:${size}px` : "width:100%;height:100%"}"
          >
            ${
              src && !this.failed
                ? html`<img
                  src=${src}
                  alt=${this.str("alt")}
                  loading=${this.has("lazy") ? "lazy" : "eager"}
                  style="object-fit:${this.str("fit", "cover")};cursor:${
                    preview ? "zoom-in" : "inherit"
                  }"
                  @load=${() => this.emit("load", src)}
                  @error=${() => {
                    this.failed = true;
                    this.refresh();
                    this.emit("error", src);
                  }}
                  @click=${() => {
                    if (preview) this.openPreview();
                  }}
                />`
                : html`<slot>${avatar ? "U" : "图片加载失败"}</slot>`
            }
          </div>
          ${
            this.showPreview
              ? html`<dialog
                @click=${(e: Event) => (e.currentTarget as HTMLDialogElement).close()}
                @close=${() => {
                  this.showPreview = false;
                  this.refresh();
                }}
              >
                <img src=${src} alt=${this.str("alt")} />
              </dialog>`
              : null
          }`;
      }
      case "cv-badge":
        return html`<span class="badge"
          ><slot></slot>${
            this.has("hide") || (!this.has("is-dot") && v === "")
              ? null
              : html`<sup
                style="background:${this.str(
                  "color",
                  this.hasAttribute("type") ? "var(--accent)" : "var(--cv-color-danger)",
                )}"
                >${
                  this.has("is-dot")
                    ? ""
                    : +v > this.num("max", Infinity)
                      ? this.str("max") + "+"
                      : v
                }</sup
              >`
          }</span
        >`;
      case "cv-card":
        return html`<div class="card ${this.str("shadow", "always")}">
          <header><slot name="header">${this.str("header")}</slot></header>
          <main><slot></slot></main>
          <footer><slot name="footer">${this.str("footer")}</slot></footer>
        </div>`;
      case "cv-tag":
        return this.dismissed
          ? html``
          : html`<span class="tag ${this.str("effect", "light")} ${this.size}"
              ><slot>${label}</slot>${
                this.has("closable")
                  ? html`<button aria-label="关闭" @click=${() => this.close()}>
                    ${renderIcon("close")}
                  </button>`
                  : null
              }</span
            >`;
      case "cv-progress": {
        const p = clamp(this.num("percentage", Number(v)), 0, 100),
          round = this.str("type") === "circle" || this.str("type") === "dashboard",
          stroke = this.num("stroke-width", round ? 7 : 8);
        const color =
          progressColor({ color: this.color, status: this.str("status") }, p) || "var(--accent)";
        const indeterminate = this.has("indeterminate");
        const label = typeof this.format === "function" ? this.format(p) : p + "%";
        const show = this.str("show-text") !== "false";
        const inside = this.has("text-inside") && show;
        const info = html`<slot>${label}</slot>`;
        const len = this.str("type") === "dashboard" ? 75 : 100;
        return html`<div
          class="progress"
          role="progressbar"
          aria-valuenow=${indeterminate ? nothing : p} aria-valuemin="0" aria-valuemax="100"
          style="--bar:${color};--duration:${Math.max(0.05, this.num("duration", 3))}s"
        >
          ${
            round
              ? html`<svg width=${this.num("width", 122)} viewBox="0 0 100 100">
                <g
                  transform="rotate(${len === 75 ? 135 : -90} 50 50)"
                  fill="none"
                  stroke-width=${stroke}
                  stroke-linecap=${this.str("stroke-linecap", "round")}
                >
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    stroke="var(--cv-fill-color)"
                    pathLength="100"
                    stroke-dasharray="${len} 100"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    stroke="var(--bar)"
                    pathLength="100"
                    stroke-dasharray="${(p * len) / 100} 100"
                  />
                </g>
                ${
                  show
                    ? html`<text x="50" y="55" fill="currentColor" text-anchor="middle">${label}</text>`
                    : null
                }
              </svg>`
              : html`<div class="track" style="height:${stroke}px">
                  <div style="width:${indeterminate ? Math.max(15, Math.min(85, p || 35)) : p}%">${inside ? info : nothing}</div>
                </div>
                ${show && !inside ? info : nothing}`
          }
        </div>`;
      }
      case "cv-result":
      case "cv-empty": {
        const status = this.str("icon", "success"),
          empty = this.localName === "cv-empty";
        return html`<div class="result">
          <slot name="icon"
            >${
              empty
                ? html`<svg
                  width="100"
                  viewBox="0 0 100 80"
                  fill="var(--cv-fill-color)"
                  stroke="var(--line)"
                >
                  <path d="M10 30 50 10 90 30 50 52Z" />
                  <path d="M10 30v30l40 18 40-18V30L50 52Z" />
                  <path d="M50 52v26M10 30 2 12l40 19 8 21 12-21 36-19-8 18" />
                </svg>`
                : html`<b style="background:var(--cv-color-${status === "error" ? "danger" : status})"
                  >${renderIcon(status === "danger" ? "error" : status)}</b
                >`
            }</slot
          ><strong>${title}</strong
          ><span class="muted"
            >${this.str("description", this.str("sub-title", empty ? "暂无数据" : ""))}</span
          ><slot></slot><slot name="extra"></slot>
        </div>`;
      }
      case "cv-skeleton":
        return this.str("loading", "true") === "false"
          ? html`<slot></slot>`
          : html`<slot name="template"
              ><div class="stack skeleton">
                ${Array.from(
                  { length: clamp(this.num("rows", 3) + 1, 1, 50) },
                  () => html`<i></i>`,
                )}
              </div></slot
            >`;
      case "cv-statistic":
        return html`<div>${title}</div>
          <div class="stat">
            <slot name="prefix">${this.str("prefix")}</slot>${new Intl.NumberFormat("zh-CN", {
              minimumFractionDigits: clamp(this.num("precision", 0), 0, 15),
              maximumFractionDigits: clamp(this.num("precision", 0), 0, 15),
            }).format(Number(v))}<slot name="suffix">${this.str("suffix")}</slot>
          </div>`;
      case "cv-descriptions":
        return html`<strong>${title}</strong>
          <div
            class="descriptions"
            style="grid-template-columns:repeat(${this.num("column", 3)},minmax(0,1fr))"
          >
            <slot></slot>
          </div>`;
      case "cv-descriptions-item":
        return html`<div class="description">
          <b>${label}</b><span><slot></slot></span>
        </div>`;
      case "cv-timeline-item":
        return html`<div class="event" style="--dot:${this.str("color", "var(--accent)")}">
          <small>${this.str("timestamp")}</small><slot></slot>
        </div>`;
      default:
        return html`<slot></slot>`;
    }
  }
}
for (const name of [
  "avatar",
  "image",
  "badge",
  "card",
  "tag",
  "progress",
  "result",
  "empty",
  "skeleton",
  "statistic",
  "descriptions",
  "descriptions-item",
  "timeline",
  "timeline-item",
])
  define(
    name,
    class extends Display {},
    "src alt fit shape lazy preview preview-src-list hide is-dot header footer shadow effect percentage stroke-width status stroke-linecap indeterminate duration striped striped-flow show-text text-inside icon description sub-title rows precision prefix suffix column timestamp",
  );

declare global {
  interface HTMLElementTagNameMap {
    "cv-avatar": Display;
    "cv-image": Display;
    "cv-badge": Display;
    "cv-card": Display;
    "cv-tag": Display;
    "cv-progress": Display;
    "cv-result": Display;
    "cv-empty": Display;
    "cv-skeleton": Display;
    "cv-statistic": Display;
    "cv-descriptions": Display;
    "cv-descriptions-item": Display;
    "cv-timeline": Display;
    "cv-timeline-item": Display;
  }
}
