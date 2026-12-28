import { html } from "lit-html";
import { CsdnComponent } from "../../utils/CsdnComponent";
import { buttonSizes, buttonTypes, option } from "./buttonOptions";
import styles from "./ButtonGroup.css?inline";
import { declareElement } from "../../utils/registry";

export class ButtonGroup extends CsdnComponent {
  static observedAttributes = ["type", "size", "direction"];
  protected styles = styles;
  state = { type: "", size: "", vertical: false };

  get type() {
    return this.state.type;
  }

  set type(value: string) {
    this.state.type = option(value, buttonTypes);
  }

  get size() {
    return this.state.size;
  }

  set size(value: string) {
    this.state.size = option(value, buttonSizes);
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null) {
    if (name === "type" && value !== null) {
      this.type = value;
      this.removeAttribute("type");
    }
    if (name === "size") this.size = value ?? "";
    if (name === "direction") this.state.vertical = value === "vertical";
  }

  render() {
    return html`<div role="group" class=${this.state.vertical ? "vertical" : "horizontal"}>
      <slot></slot>
    </div>`;
  }
}

declareElement("csdn-button-group", ButtonGroup);

declare global {
  interface HTMLElementTagNameMap {
    "csdn-button-group": ButtonGroup;
  }
}
