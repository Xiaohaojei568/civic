import { renderIcon } from "../../icons/lit";
import { CvElement, define, html, nothing, type Row } from "../../utils/CvElement";
import css from "./Navigation.css?inline";

class Navigation extends CvElement {
  protected styles = this.css(css);
  private open = false;
  get popupVisible() {
    return this.open;
  }
  set popupVisible(value: boolean) {
    this.toggle(value);
  }
  private scrollTarget?: Element | Window;
  private visible = false;
  private observer = new MutationObserver(() => this.refresh());
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [
        "title",
        "label",
        "description",
        "command",
        "icon",
        "index",
        "href",
        "disabled",
      ],
    });
    if (this.localName === "cv-dropdown") this.watchOutside(() => this.toggle(false));
    if (this.localName === "cv-backtop") this.trackScroll();
  }
  protected changed(key: string) {
    if (!this.isConnected || this.localName !== "cv-backtop") return;
    if (key === "target") this.trackScroll();
    if (key === "visibility-height") this.updateScroll();
  }
  private updateScroll = () => {
    const top = this.scrollTarget instanceof Element ? this.scrollTarget.scrollTop : window.scrollY;
    this.visible = top >= this.num("visibility-height", 200);
    this.refresh();
  };
  private trackScroll() {
    this.scrollTarget?.removeEventListener("scroll", this.updateScroll);
    const selector = this.str("target");
    this.scrollTarget = (selector && document.querySelector(selector)) || window;
    this.scrollTarget.addEventListener("scroll", this.updateScroll, {
      passive: true,
      signal: this.signal,
    });
    this.updateScroll();
  }
  disconnectedCallback() {
    this.observer.disconnect();
    super.disconnectedCallback();
  }
  private toggle(v: boolean) {
    if (v === this.open) return;
    this.open = v;
    this.refresh();
    this.emit("visible-change", v);
  }
  private entries(): Row[] {
    if (this.options.length) return this.items;
    return Array.from(this.children).map((el, i) => ({
      label: el.getAttribute("title") ?? el.getAttribute("label") ?? el.textContent,
      description: el.getAttribute("description"),
      icon: el.getAttribute("icon"),
      value: el.getAttribute("index") ?? el.getAttribute("command") ?? i,
      href: el.getAttribute("href"),
      disabled: el.hasAttribute("disabled"),
    }));
  }
  private renderMenu(items: Row[]): ReturnType<typeof html> {
    return html`${items.map((o) =>
      o.children?.length
        ? html`<details>
            <summary>${o.label}</summary>
            ${this.renderMenu(o.children)}
          </details>`
        : html`<button
            class="item ${this.value == o.value ? "selected" : ""}"
            ?disabled=${o.disabled}
            @click=${() => {
              this.commit(o.value);
              this.emit("select", o.value);
            }}
          >
            ${o.label}
          </button>`,
    )}`;
  }
  protected view() {
    const items = this.entries();
    switch (this.localName) {
      case "cv-menu":
        return html`<nav class=${this.str("mode", "vertical")}>${this.renderMenu(items)}</nav>`;
      case "cv-steps":
        return html`<ol class=${this.str("direction", "horizontal")}>
          ${items.map((o, i) => {
            const n = this.num("active", +this.value || 0);
            return html`<li class=${n > i ? "done" : n === i ? "current" : ""}>
              <b>${n > i ? renderIcon("check") : o.icon ? renderIcon(o.icon) : i + 1}</b>
              <div><strong>${o.label}</strong><small>${o.description}</small></div>
            </li>`;
          })}
        </ol>`;
      case "cv-breadcrumb":
        return html`<nav class="row" aria-label="面包屑">
          ${items.map(
            (o, i) =>
              html`${i ? html`<span class="muted">${this.str("separator-icon") ? renderIcon(this.str("separator-icon")) : this.str("separator", "/")}</span>` : nothing}<a
                  href=${o.href || nothing}
                  @click=${() => this.emit("select", o.value)}
                  >${o.label}</a
                >`,
          )}
        </nav>`;
      case "cv-dropdown":
        return html`<div
          class="dropdown"
          @mouseenter=${() => {
            if (this.str("trigger") === "hover") this.toggle(true);
          }}
          @mouseleave=${() => {
            if (this.str("trigger") === "hover") this.toggle(false);
          }}
        >
          <button
            class="btn ${this.size}"
            aria-expanded=${this.open}
            ?disabled=${this.disabled}
            @click=${() => this.toggle(!this.open)}
          >
            ${this.str("label", "更多操作")} ${renderIcon("arrow-down")}
          </button>
          ${
            this.open
              ? html`<div class="popup" role="menu">
                ${items.map(
                  (item) =>
                    html`<button
                      role="menuitem"
                      class="item"
                      ?disabled=${item.disabled}
                      @click=${() => {
                        this.commit(item.value);
                        this.emit("command", item.value);
                        if (this.str("hide-on-click", "true") !== "false") this.toggle(false);
                      }}
                    >
                      ${item.label}
                    </button>`,
                )}
              </div>`
              : null
          }
        </div>`;
      case "cv-page-header":
        return html`<div class="row">
          <button @click=${() => this.emit("back")}>
            ${this.str("icon") === "none" ? nothing : renderIcon(this.str("icon", "back"))} ${this.str("title", "返回")}</button
          ><strong>${this.str("content")}<slot></slot></strong><slot name="extra"></slot>
        </div>`;
      case "cv-anchor":
        return html`<nav class="links ${this.str("direction", "vertical")}">
          ${items.map(
            (o) =>
              html`<a
                href=${o.href ?? o.value}
                class=${this.value === (o.href ?? o.value) ? "selected" : ""}
                @click=${() => this.commit(o.href ?? o.value)}
                >${o.label}</a
              >`,
          )}
        </nav>`;
      case "cv-affix":
        this.style.setProperty("--offset", this.num("offset", 0) + "px");
        return html`<slot></slot>`;
      case "cv-backtop":
        return html`${
          this.visible
            ? html`<button
              class="backtop"
              style="right:${this.num("right", 40)}px;bottom:${this.num("bottom", 40)}px"
              aria-label="回到顶部"
              @click=${() => this.scrollTarget?.scrollTo({ top: 0, behavior: "smooth" })}
            >
              <slot>${renderIcon("top")}</slot>
            </button>`
            : nothing
        }`;
      default:
        return html`<slot></slot>`;
    }
  }
}
for (const tag of [
  "affix",
  "anchor",
  "backtop",
  "breadcrumb",
  "dropdown",
  "menu",
  "page-header",
  "steps",
])
  define(
    tag,
    class extends Navigation {},
    "hide-on-click trigger mode icon separator-icon separator content offset position target right bottom visibility-height",
  );

declare global {
  interface HTMLElementTagNameMap {
    "cv-affix": Navigation;
    "cv-anchor": Navigation;
    "cv-backtop": Navigation;
    "cv-breadcrumb": Navigation;
    "cv-dropdown": Navigation;
    "cv-menu": Navigation;
    "cv-page-header": Navigation;
    "cv-steps": Navigation;
  }
}
