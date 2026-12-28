import { nothing } from "lit-html";
import { html, literal } from "lit-html/static.js";
import { styleMap } from "lit-html/directives/style-map.js";
import { CsdnComponent } from "../../utils/CsdnComponent";
import { useNamespace } from "../../utils/useNamespace";
import { ButtonGroup } from "./ButtonGroup";
import { declareElement } from "../../utils/registry";
import { buttonTypes, buttonSizes, flag, nativeTypes, option } from "./buttonOptions";
import { renderIcon } from "../../icons/lit";
import styles from "./Button.css?inline";

const ns = useNamespace("button");
const tags = {
  button: literal`button`,
  a: literal`a`,
  span: literal`span`,
  div: literal`div`,
};
const flags = {
  disabled: undefined as boolean | undefined,
  loading: false,
  plain: false,
  round: false,
  circle: false,
  dashed: false,
  text: false,
  link: false,
  bg: false,
  dark: false,
  autofocus: false,
  "auto-insert-space": false,
};
const strings = {
  icon: "",
  "loading-icon": "",
  color: "",
  "aria-label": "",
  href: "",
  target: "",
  rel: "",
};

export class Button extends CsdnComponent {
  static observedAttributes = [
    "type",
    "size",
    "native-type",
    "tag",
    ...Object.keys(flags),
    ...Object.keys(strings),
  ];

  protected styles = styles;
  state = {
    ...flags,
    ...strings,
    type: "",
    size: "",
    nativeType: "button",
    tag: "button" as keyof typeof tags,
    expand: false,
    inheritedSize: "",
    inheritedType: "",
    inheritedDisabled: false,
  };

  private get group() {
    return this.parentElement instanceof ButtonGroup ? this.parentElement : null;
  }

  get type() {
    return this.state.type || this.group?.type || this.state.inheritedType;
  }

  set type(value: string) {
    this.state.type = option(value, buttonTypes);
  }

  get size() {
    return this.state.size || this.group?.size || this.state.inheritedSize || "default";
  }

  set size(value: string) {
    this.state.size = option(value, buttonSizes);
  }

  get nativeType() {
    return this.state.nativeType;
  }

  set nativeType(value: string) {
    this.state.nativeType = option(value, nativeTypes) || "button";
  }

  get disabled() {
    return this.state.disabled ?? this.state.inheritedDisabled;
  }
  set disabled(value: boolean) {
    if (value == null) this.removeAttribute("disabled");
    else this.setAttribute("disabled", value ? "" : "false");
  }

  get loading() {
    return this.state.loading;
  }
  set loading(value: boolean) {
    if (value) this.setAttribute("loading", "");
    else this.removeAttribute("loading");
  }

  get ref() {
    return this.shadowRoot?.querySelector<HTMLElement>('[part="button"]');
  }

  get shouldAddSpace() {
    return this.state["auto-insert-space"] && this.state.expand;
  }

  focus(options?: FocusOptions) {
    this.ref?.focus(options);
  }

  click() {
    if (!this.disabled && !this.loading) this.ref?.click();
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null) {
    if (name === "disabled") {
      this.state.disabled = value === null ? undefined : flag(value);
    } else if (Object.hasOwn(flags, name)) {
      this.state[name as keyof typeof flags] = flag(value);
      if (value === null && this.isConnected && ["plain", "round", "text", "dashed", "auto-insert-space"].includes(name))
        this.syncButtonDefaults();
    } else if (Object.hasOwn(strings, name)) {
      this.state[name as keyof typeof strings] = value ?? "";
    } else if (name === "type" && value !== null) {
      // 消费样式类型后移除宿主属性，原生按钮单独使用 native-type。
      this.type = value;
      this.removeAttribute("type");
    } else if (name === "size") {
      this.size = value ?? "";
    } else if (name === "native-type") {
      this.nativeType = value ?? "";
    } else if (name === "tag") {
      this.state.tag = option(value, ["button", "a", "span", "div"] as const) || "button";
    }
    if (name === "auto-insert-space" && this.isConnected) this.observeLabel();
  }

  private labelObserver?: MutationObserver;

  private observeLabel() {
    this.labelObserver?.disconnect();
    if (!this.state["auto-insert-space"]) return;
    const update = () => {
      const content = Array.from(this.childNodes).filter(node =>
        node instanceof Element ? !node.slot : node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
      this.state.expand = content.length === 1 && content[0].nodeType === Node.TEXT_NODE &&
        /^\p{Unified_Ideograph}{2}$/u.test(content[0].textContent!.trim());
    };
    update();
    this.labelObserver = new MutationObserver(update);
    this.labelObserver.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributeFilter: ["slot"],
    });
  }

  private syncButtonDefaults() {
    const config = this.closest("csdn-config-provider")?.button ?? {};
    this.state.inheritedType = option(String(config.type ?? ""), buttonTypes);
    for (const key of ["plain", "round", "text", "dashed", "auto-insert-space"] as const) {
      if (this.hasAttribute(key)) continue;
      const value = config[key === "auto-insert-space" ? "autoInsertSpace" : key];
      this.state[key] = value === true || value === "true";
    }
  }

  private syncConfig = () => {
    this.syncButtonDefaults();
    this.observeLabel();
    const provider = this.closest("csdn-form-item[size],csdn-form[size],csdn-config-provider[size]");
    this.state.inheritedSize = option(provider?.getAttribute("size") ?? "", buttonSizes);
    this.state.inheritedDisabled = !!this.closest(
      'csdn-form[disabled]:not([disabled="false"]), csdn-config-provider[disabled]:not([disabled="false"])',
    );
  };

  connectedCallback() {
    this.syncConfig();
    this.addEventListener("csdn-config", this.syncConfig);
    super.connectedCallback();
  }

  disconnectedCallback() {
    this.removeEventListener("csdn-config", this.syncConfig);
    this.labelObserver?.disconnect();
    super.disconnectedCallback();
  }

  private handleClick = (event: MouseEvent) => {
    if (this.disabled || this.loading) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    // Shadow DOM 内的原生按钮无法自动关联外层表单。
    const action = this.nativeType;
    if (this.state.tag !== "button" || action === "button") return;
    const form = this.closest("form");
    if (!form) return;
    // 等待原生点击冒泡结束，允许宿主或祖先调用 preventDefault()。
    setTimeout(() => {
      if (event.defaultPrevented || !this.isConnected || form !== this.closest("form")) return;
      if (action === "submit") form.requestSubmit();
      if (action === "reset") form.reset();
    });
  };

  private handleKey = (event: KeyboardEvent) => {
    if (this.state.tag === "button" || (this.state.tag === "a" && this.state.href)) return;
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (event.repeat) return;
    if (event.type === (event.key === " " ? "keyup" : "keydown")) this.click();
  };

  private renderIcon() {
    if (this.loading) {
      return html`<slot name="loading">
        ${this.state["loading-icon"]
          ? html`<span class=${ns.e("loading-icon")}
              >${renderIcon(this.state["loading-icon"])}</span
            >`
          : html`<span class=${ns.e("spinner")} aria-hidden="true"></span>`}
      </slot>`;
    }
    return this.state.icon ? renderIcon(this.state.icon) : html`<slot name="icon"></slot>`;
  }

  render() {
    const s = this.state;
    const tag = tags[s.tag];
    const isButton = s.tag === "button";
    const isAnchor = s.tag === "a" && !!s.href;
    const blocked = this.disabled || s.loading;
    const color = globalThis.CSS?.supports("color", s.color) ? s.color : undefined;
    const classes = [
      ns.b(),
      ns.m(this.type),
      ns.m(this.size === "default" ? "" : this.size),
      ns.is("colored", (!!this.type && this.type !== "default") || !!color),
      ns.is("dark", s.dark),
      ns.is("disabled", this.disabled),
      ns.is("loading", s.loading),
      ns.is("plain", s.plain),
      ns.is("round", s.round),
      ns.is("circle", s.circle),
      ns.is("dashed", s.dashed),
      ns.is("text", s.text),
      ns.is("has-bg", s.bg),
      ns.is("link", s.link || this.type === "text"),
    ]
      .filter(Boolean)
      .join(" ");

    return html`
      <${tag}
        part="button" class=${classes}
        style=${styleMap({ "--csdn-button-color": color })}
        type=${isButton ? this.nativeType : nothing}
        ?disabled=${isButton && blocked}
        ?autofocus=${s.autofocus}
        role=${isButton || isAnchor ? nothing : "button"}
        tabindex=${isButton ? nothing : blocked ? -1 : 0}
        aria-label=${s["aria-label"] || nothing}
        aria-disabled=${blocked ? "true" : nothing}
        aria-busy=${s.loading ? "true" : nothing}
        href=${isAnchor && !blocked ? s.href : nothing}
        target=${isAnchor && s.target ? s.target : nothing}
        rel=${isAnchor && s.rel ? s.rel : nothing}
        @click=${this.handleClick}
        @keydown=${this.handleKey}
        @keyup=${this.handleKey}
      >
        ${this.renderIcon()}
        <slot class=${this.shouldAddSpace ? ns.em("text", "expand") : nothing}></slot>
      </${tag}>
    `;
  }
}

declareElement(ns.b(), Button);

declare global {
  interface HTMLElementTagNameMap {
    "csdn-button": Button;
  }
}
