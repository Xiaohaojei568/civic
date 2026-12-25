export function testChoices(assert) {
  const fixture = document.createElement("div");
  document.body.append(fixture);
  const mount = (name, attrs = {}) => {
    const el = document.createElement("cv-" + name);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    fixture.append(el);
    return el;
  };
  try {
    const transfer = mount("transfer", { "virtual-scroll": "", "item-size": 36, filterable: "" });
    transfer.format = { noChecked: "共 ${total}", hasChecked: "${checked} / ${total}" };
    transfer.data = Array.from({ length: 1000 }, (_, key) => ({ key, label: "项目" + key, disabled: !key }));
    transfer.value = [];
    const left = transfer.shadowRoot.querySelector("section");
    const main = left.querySelector("main");
    const summary = left.querySelector(".summary");
    assert.equal(summary.textContent, "共 1000");
    assert(main.querySelectorAll("label").length < 15);
    assert.equal(main.querySelector(".transfer-window").style.height, "36000px");
    main.scrollTop = 18000;
    main.dispatchEvent(new Event("scroll"));
    assert(main.textContent.includes("项目500"));
    main.querySelector('input[type="checkbox"]').click();
    assert.equal(summary.textContent, "1 / 1000");
    left.querySelector("header input").click();
    assert.equal(summary.textContent, "999 / 1000");
    transfer.shadowRoot.querySelector('[aria-label="添加"]').click();
    assert.equal(transfer.value.length, 999);
    assert(!transfer.value.includes(0));
    transfer.rightPanel.query = "项目999";
    assert.equal(transfer.shadowRoot.querySelectorAll(".summary")[1].textContent, "共 1");
    const slider = mount("slider", { "show-input": "", "input-size": "large", placement: "bottom-end",
      "tooltip-class": "cost", persistent: "false" });
    slider.formatTooltip = n => n + " 元";
    slider.value = 40;
    const root = slider.shadowRoot;
    const handle = root.querySelector('[type="range"]');
    assert(root.querySelector('input[type="number"].large'));
    assert(!root.querySelector('[role="tooltip"]'));
    handle.focus();
    const tip = root.querySelector(".cost");
    assert.equal(tip.textContent.trim(), "40 元");
    assert.equal(tip.dataset.side, "bottom");
    assert.equal(tip.dataset.align, "end");
    handle.blur();
    assert(!tip.isConnected);
    slider.removeAttribute("persistent");
    assert(root.querySelector(".cost").hidden);
    slider.setAttribute("show-tooltip", "false");
    assert(!root.querySelector(".cost"));
    const checkbox = mount("checkbox", { controls: "children", indeterminate: "" });
    const check = checkbox.shadowRoot.querySelector("input");
    assert.equal(check.getAttribute("aria-controls"), "children");
    check.click();
    assert(!check.hasAttribute("aria-controls"));
    const toggle = mount("switch", { "active-color": "red", "inactive-color": "gray", "border-color": "green" });
    const control = toggle.shadowRoot.querySelector("button");
    assert.equal(control.style.getPropertyValue("--switch-active"), "red");
    assert.equal(control.style.getPropertyValue("--switch-inactive"), "gray");
    assert.equal(control.style.getPropertyValue("--switch-border"), "green");
    control.click();
    assert.equal(control.getAttribute("aria-checked"), "true");
  } finally {
    fixture.remove();
  }
}
