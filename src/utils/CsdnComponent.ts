import { html, render, type TemplateResult } from "lit-html";
import { trackRender } from "./renderEffect";
import {
  isReactive,
  reactive,
  stop,
  type ReactiveEffectRunner,
} from "@vue/reactivity";

// 同一组件的实例共享编译后的样式表，动态样式仍按内容区分。
const sheets = new WeakMap<Function, { css: string; sheet: CSSStyleSheet }>();

export abstract class CsdnComponent extends HTMLElement {
  html = html;
  state: object = {};
  protected styles = "";
  private renderEffect?: ReactiveEffectRunner;
  private renderPart?: ReturnType<typeof render>;

  abstract render(): TemplateResult;

  private createRenderRoot() {
    const root = this.attachShadow({ mode: "open" });
    if (!this.styles) return root;

    if ("adoptedStyleSheets" in root && "replaceSync" in CSSStyleSheet.prototype) {
      let entry = sheets.get(this.constructor);
      if (entry?.css !== this.styles) {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(this.styles);
        entry = { css: this.styles, sheet };
        sheets.set(this.constructor, entry);
      }
      root.adoptedStyleSheets = [entry.sheet];
    } else {
      const style = document.createElement("style");
      style.textContent = this.styles;
      root.append(style);
    }
    return root;
  }

  connectedCallback() {
    // 重新挂载时复用已有的 Shadow DOM 和样式。
    const root = this.shadowRoot ?? this.createRenderRoot();
    if (!isReactive(this.state)) {
      this.state = reactive(this.state);
    }

    this.renderPart?.setConnected(true);
    this.renderEffect = trackRender(this, () => {
      this.renderPart = render(this.render(), root);
    });
  }

  disconnectedCallback() {
    this.renderPart?.setConnected(false);
    if (this.renderEffect) {
      stop(this.renderEffect);
      this.renderEffect = undefined;
    }
  }
}
