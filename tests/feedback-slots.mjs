export async function testVueFeedbackSlots(assert, root, ui) {
  const { createApp, h, nextTick, ref } = await import("vue");
  const { CsdnPopconfirm, CsdnProgress, CsdnInputOtp, CsdnPopover } = ui;
  const actions = [];
  const progress = ref(0);
  const length = ref(4);
  const opened = ref(false), controlled = ref(false);
  const app = createApp({
    components: { CsdnPopconfirm, CsdnProgress, CsdnInputOtp, CsdnPopover },
    setup: () => ({
      actions, progress, length, opened, controlled,
      divider: h("em", "·"),
      renderDivider: index => h("strong", "间隔" + index),
    }),
    template: `
      <CsdnPopconfirm title="确定移除吗？" @confirm="actions.push('确认')" @cancel="actions.push('取消')">
        <template #reference><button>移除</button></template>
        <template #actions="{ confirm, cancel }">
          <button @click="cancel">保留</button>
          <button @click="confirm">移除记录</button>
        </template>
      </CsdnPopconfirm>
      <CsdnPopover v-model:visible="opened" trigger="click">
        <template #reference><button id="open-parent">操作</button></template>
        <CsdnPopover trigger="click" :visible="controlled" :auto-close="8">
          <template #reference><button id="open-child">核对</button></template>
          <input id="notes">
        </CsdnPopover>
      </CsdnPopover>
      <CsdnProgress :percentage="progress">
        <template #default="{ percentage }"><b>上传 {{ percentage }}%</b></template>
      </CsdnProgress>
      <CsdnProgress type="circle" :percentage="progress">
        <template #default="{ percentage }"><i>剩余 {{ 100 - percentage }}%</i></template>
      </CsdnProgress>
      <CsdnInputOtp :length="length" separator="-" />
      <CsdnInputOtp :length="length" :separator="renderDivider" />
      <CsdnInputOtp :length="length" :separator="divider" />
      <CsdnInputOtp :length="length" separator="默认">
        <template #separator="{ index }"><span>第 {{ index + 1 }} 处</span></template>
      </CsdnInputOtp>`,
  });
  app.mount(root);
  try {
    await nextTick();
    const popconfirm = root.querySelector("csdn-popconfirm");
    for (const index of [0, 1]) {
      popconfirm.querySelector("button").click();
      await nextTick();
      assert(popconfirm.popupVisible);
      const buttons = [...popconfirm.popperRef.querySelectorAll("footer button")];
      assert.deepEqual(buttons.map(el => el.textContent), ["保留", "移除记录"]);
      buttons[index].click();
      await nextTick();
      assert.equal(popconfirm.popupVisible, false, "操作按钮的点击不应再次触发确认框");
    }
    assert.deepEqual(actions, ["取消", "确认"]);
    const [outer, inner] = root.querySelectorAll("csdn-popover");
    const toggle = root.querySelector("#open-parent"), child = root.querySelector("#open-child");
    const esc = target => target.dispatchEvent(new window.KeyboardEvent("keydown",
      { key: "Escape", bubbles: true, composed: true, cancelable: true }));
    toggle.click();
    await nextTick();
    assert(opened.value);
    child.click();
    assert(!inner.popupVisible && outer.popupVisible);
    controlled.value = true;
    await nextTick();
    const notes = root.querySelector("#notes");
    notes.focus();
    esc(notes);
    await new Promise(resolve => window.setTimeout(resolve, 14));
    assert(inner.popupVisible && outer.popupVisible);
    controlled.value = false;
    await nextTick();
    assert.equal(document.activeElement, child);
    esc(child);
    await nextTick();
    assert(!opened.value && !outer.popupVisible);
    assert.equal(document.activeElement, toggle);
    const [line, circle] = root.querySelectorAll("csdn-progress");
    for (const value of [0, 42, 100]) {
      progress.value = value;
      await nextTick();
      assert.equal(line.shadowRoot.querySelector('[role="progressbar"] b').textContent, "上传 " + value + "%");
      assert.equal(circle.shadowRoot.querySelector(".ring-label i").textContent, "剩余 " + (100 - value) + "%");
    }
    const inputs = [...root.querySelectorAll("csdn-input-otp")];
    const sequence = el => [...el.shadowRoot.querySelector(".otp").children].map(
      node => node.matches("input") ? "输入" : node.textContent.trim(),
    );
    for (const count of [4, 1, 3]) {
      length.value = count;
      await nextTick();
      const expected = separator => Array.from({ length: count * 2 - 1 }, (_, i) =>
        i % 2 === 0 ? "输入" : separator((i - 1) / 2));
      assert.deepEqual(sequence(inputs[0]), expected(() => "-"));
      assert.deepEqual(sequence(inputs[1]), expected(index => "间隔" + index));
      assert.equal(inputs[1].shadowRoot.querySelectorAll(".otp strong").length, count - 1);
      assert.deepEqual(sequence(inputs[2]), expected(() => "·"));
      assert.deepEqual(sequence(inputs[3]), expected(index => "第 " + (index + 1) + " 处"));
    }
  } finally {
    app.unmount();
  }
}
