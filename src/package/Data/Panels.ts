import { renderIcon } from "../../icons/lit";
import { CvElement, html, define, type Row } from "../../utils/CvElement";
import css from "./Panels.css?inline";
class Panels extends CvElement {
  protected styles = this.css(css);
  private observer = new MutationObserver(() => this.refresh());
  private timer?: number;
  private paused = false;
  private get childrenList() {
    return Array.from(this.children) as HTMLElement[];
  }
  private get index() {
    const i = this.value;
    if (typeof i === "number") return i >= 0 && i < this.children.length ? i : 0;
    return Math.max(
      0,
      this.childrenList.findIndex((c, j) => String(c.getAttribute("name") ?? j) === String(i)),
    );
  }
  protected changed(name: string, val: string | null) {
    if (name === "active-name") this.value = val;
    if ((name === "autoplay" || name === "interval") && this.isConnected) this.play();
  }
  private play() {
    clearInterval(this.timer);
    if (this.localName === "cv-carousel" && this.str("autoplay") !== "false")
      this.timer = window.setInterval(
        () => {
          if (!this.paused && !document.hidden) this.next();
        },
        Math.max(300, this.num("interval", 3000)),
      );
  }
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["name", "label", "title", "disabled"],
    });
    this.addEventListener("mouseenter", () => (this.paused = true), { signal: this.signal });
    this.addEventListener("mouseleave", () => (this.paused = false), { signal: this.signal });
    this.play();
  }
  disconnectedCallback() {
    clearInterval(this.timer);
    this.observer.disconnect();
    super.disconnectedCallback();
  }
  setActiveItem(n: number | string) {
    if (typeof n === "string") {
      const index = this.childrenList.findIndex((child) => child.getAttribute("name") === n);
      if (index >= 0) this.commit(index);
      return;
    }
    const count = this.children.length;
    if (!count) return;
    if (this.str("loop") === "false" && (n < 0 || n >= count)) return;
    this.commit((n + count) % count);
  }
  next() {
    this.setActiveItem(this.index + 1);
  }
  prev() {
    this.setActiveItem(this.index - 1);
  }
  protected view() {
    const nodes = this.childrenList;
    const children = nodes.map((node, i) => {
      node.slot = "item" + i;
      return {
        id: node.getAttribute("name") ?? String(i),
        name: node.getAttribute("label") ?? node.getAttribute("title") ?? String(i + 1),
        disabled: node.hasAttribute("disabled"),
        slot: html`<slot name="item${i}"></slot>`,
      };
    });
    if (this.localName === "cv-carousel")
      return html`<div class="carousel" style="height:${this.str("height", "220px")}">
        ${children[this.index]?.slot}<button
          class="prev"
          aria-label="上一张"
          @click=${() => this.prev()}
        >
          ${renderIcon("arrow-left")}</button
        ><button class="next" aria-label="下一张" @click=${() => this.next()}>
          ${renderIcon("arrow-right")}
        </button>
        <div class="dots">
          ${children.map(
            (_, i) =>
              html`<button
                class=${this.index === i ? "on" : ""}
                aria-label="切换至第 ${i + 1} 张"
                @click=${() => this.setActiveItem(i)}
              ></button>`,
          )}
        </div>
      </div>`;
    if (this.localName === "cv-tabs") {
      const active = Math.max(
        0,
        children.findIndex((c) => c.id === String(this.value)),
      );
      return html`<div role="tablist" class="tabs">
          ${children.map(
            (c, i) =>
              html`<button
                  role="tab"
                  aria-selected=${i === active}
                  ?disabled=${c.disabled}
                  @click=${() => {
                    this.commit(c.id);
                    this.emit("tab-click", c.id);
                  }}
                >
                  ${c.name}</button
                >${
                  this.has("closable")
                    ? html`<button
                      aria-label="关闭 ${c.name}"
                      @click=${() => {
                        if (this.emit("tab-remove", c.id)) nodes[i].remove();
                      }}
                    >
                      ${renderIcon("close")}
                    </button>`
                    : null
                }`,
          )}
        </div>
        <div role="tabpanel">${children[active]?.slot}</div>`;
    }
    const ids: string[] = Array.isArray(this.value) ? this.value.map(String) : [String(this.value)];
    return html`<div class="collapse">
      ${children.map((c) => {
        const expanded = ids.includes(c.id);
        return html`<button
            aria-expanded=${expanded}
            ?disabled=${c.disabled}
            @click=${() => {
              const next = this.has("accordion")
                ? expanded
                  ? ""
                  : c.id
                : expanded
                  ? ids.filter((k) => k !== c.id)
                  : [...ids.filter(Boolean), c.id];
              this.commit(next);
            }}
          >
            ${c.name}<span>${this.str(expanded ? "collapse-icon" : "expand-icon") ? renderIcon(this.str(expanded ? "collapse-icon" : "expand-icon")) : expanded ? "−" : "+"}</span>
          </button>
          <div ?hidden=${!expanded}>${c.slot}</div>`;
      })}
    </div>`;
  }
}
for (const name of ["carousel", "collapse", "tabs"])
  define(
    name,
    class extends Panels {},
    "interval autoplay accordion loop active-name expand-icon collapse-icon icon-position show-arrow show-indicators",
  );
class Infinite extends CvElement {
  protected styles = this.css(css);
  private busy = false;
  protected view() {
    return html`<div
      class="infinite"
      style="height:${this.str("height", "200px")}"
      @scroll=${(e: Event) => {
        const el = e.currentTarget as HTMLElement;
        if (
          !this.disabled &&
          !this.busy &&
          el.scrollHeight - el.scrollTop - el.clientHeight <= this.num("distance", 12)
        ) {
          this.busy = true;
          this.emit("load");
          setTimeout(() => (this.busy = false), this.num("delay", 180));
        }
      }}
    >
      <slot></slot>
    </div>`;
  }
}
define("infinite-scroll", Infinite, "distance delay");
class Tour extends CvElement {
  protected styles = this.css(css);
  private index = 0;
  protected changed(key: string) {
    if (key === "value" && this.value === true) this.index = 0;
  }
  private target?: Element;
  start() {
    this.index = 0;
    this.setAttribute("open", "");
    this.emit("update:modelValue", true);
    this.refresh();
  }
  close() {
    this.removeAttribute("open");
    this.value = false;
    this.emit("update:modelValue", false);
    this.emit("close");
  }
  disconnectedCallback() {
    this.target?.removeAttribute("data-cv-tour");
    super.disconnectedCallback();
  }
  protected view() {
    const list: Row[] = this.read(
      "steps",
      this.data.length
        ? this.data
        : Array.from(this.children).map((el) => ({
            title: el.getAttribute("title"),
            target: el.getAttribute("target"),
            description: el.textContent,
          })),
    );
    const step = list[this.index];
    this.target?.removeAttribute("data-cv-tour");
    if (!step || (!this.has("open") && this.value !== true)) return html``;
    this.target = step.target ? (document.querySelector(step.target) ?? undefined) : undefined;
    this.target?.setAttribute("data-cv-tour", "");
    const rect = this.target?.getBoundingClientRect();
    const left = Math.max(8, Math.min(innerWidth - 324, rect?.left ?? innerWidth / 2 - 155));
    const top = rect
      ? rect.bottom + 15 < innerHeight - 180
        ? rect.bottom + 15
        : Math.max(8, rect.top - 180)
      : innerHeight / 2 - 90;
    return html`${this.str("mask", "true") === "false" ? null : html`<div class="veil" style="background:${this.str("mask-color")}" @click=${() => this.close()}></div>`}
      <section role="dialog" class="tour" style="left:${left}px;top:${top}px">
        <b>${step.title}</b>
        <p>${step.description}</p>
        <div class="row">
          <small>${this.index + 1} / ${list.length}</small
          ><button @click=${() => this.close()}>跳过</button
          ><button
            class="btn"
            ?disabled=${this.index === 0}
            @click=${() => {
              this.index--;
              this.refresh();
              this.emit("change", this.index);
            }}
          >
            上一步</button
          ><button
            class="btn primary"
            @click=${() => {
              if (this.index === list.length - 1) {
                this.emit("finish");
                this.close();
              } else {
                this.index++;
                this.refresh();
                this.emit("change", this.index);
              }
            }}
          >
            ${this.index === list.length - 1 ? "完成" : "下一步"}
          </button>
        </div>
      </section>`;
  }
}
define("tour", Tour, "steps mask mask-color");

declare global {
  interface HTMLElementTagNameMap {
    "cv-carousel": Panels;
    "cv-collapse": Panels;
    "cv-tabs": Panels;
    "cv-infinite-scroll": Infinite;
    "cv-tour": Tour;
  }
}
