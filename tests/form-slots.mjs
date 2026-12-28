export async function testVueFormSlots(assert, root, ui) {
  const { createApp, nextTick, reactive, ref } = await import("vue");
  const { CsdnForm, CsdnFormItem, CsdnInput } = ui;
  const label = ref("姓名"), error = ref(""), show = ref(true);
  const fieldName = ref("name");
  const model = reactive({ name: "", contact: "李女士", department: "开发" });
  const resets = [];
  const app = createApp({
    components: { CsdnForm, CsdnFormItem, CsdnInput },
    setup: () => ({ label, error, show, model, resets, fieldName }),
    template: `
      <CsdnForm label-suffix=" *" :model="model" @reset="resets.push($event.detail)">
        <CsdnFormItem :prop="fieldName" :label="label" required message="请填写姓名"
          :show-message="show" :error="error">
          <template #label="{ label }"><strong>{{ label }}</strong></template>
          <CsdnInput v-model="model[fieldName]" />
          <template #error="{ error }"><em>{{ error }}</em></template>
        </CsdnFormItem>
        <CsdnFormItem prop="department"><CsdnInput v-model="model.department" /></CsdnFormItem>
      </CsdnForm>`,
  });
  app.mount(root);
  try {
    await nextTick();
    const form = root.querySelector("csdn-form");
    const item = form.getField("name");
    const caption = () => item.shadowRoot.querySelector(".caption strong")?.textContent;
    const message = () => item.shadowRoot.querySelector('[role="alert"] em')?.textContent;
    assert.equal(caption(), "姓名 *");
    assert.equal(message(), undefined);
    assert.equal(await form.validate(() => {}), false);
    await nextTick();
    assert.equal(message(), "请填写姓名");
    form.clearValidate();
    await nextTick();
    assert.equal(message(), undefined);
    label.value = "联系人";
    error.value = "联系人已存在";
    await nextTick();
    assert.equal(caption(), "联系人 *");
    assert.equal(message(), error.value);
    show.value = false;
    await nextTick();
    assert.equal(message(), undefined);
    show.value = true;
    error.value = "";
    model.name = "小李";
    model.department = "设计";
    await nextTick();
    assert.equal(await form.validate(), true);
    await nextTick();
    assert.equal(message(), undefined);
    item.setInitialValue("小王");
    item.resetField();
    await nextTick();
    assert.equal(model.name, "小王");
    assert.equal(model.department, "设计");
    assert.equal(item.validateState, "");
    assert.equal(item.control.value, model.name);
    assert.equal(resets.length, 1);
    form.resetFields();
    await nextTick();
    assert.equal(model.department, "开发");
    assert.equal(resets.length, 2, "整表重置只通知一次");
    fieldName.value = "contact";
    await nextTick();
    model.contact = "王先生";
    await nextTick();
    form.resetFields();
    await nextTick();
    assert.equal(model.contact, "李女士", "复用表单项后应恢复新字段的初始值");
    assert.equal(model.name, "小王");
  } finally {
    app.unmount();
  }
  const { CsdnInputTag, CsdnCalendar, CsdnUpload, CsdnDatePickerPanel } = ui;
  const slots = createApp({
    components: { CsdnInput, CsdnInputTag, CsdnCalendar, CsdnUpload, CsdnDatePickerPanel },
    setup: () => ({ files: [new File([], "a.txt"), new File([], "b.txt")] }),
    template: `
      <CsdnInput show-password>
        <template #password-icon="{ visible }"><b>{{ visible ? "隐藏" : "显示" }}</b></template>
      </CsdnInput>
      <CsdnInputTag :model-value="['甲', '乙']">
        <template #tag="{ value, index }"><b>{{ index }}{{ value }}</b></template>
      </CsdnInputTag>
      <CsdnCalendar model-value="2026-04-18"><template #header="{ date }"><b>{{ date }}</b></template></CsdnCalendar>
      <CsdnUpload :file-list="files"><template #file="{ file, index }"><b>{{ index }}{{ file.name }}</b></template></CsdnUpload>
      <CsdnDatePickerPanel model-value="2026-04" type="month">
        <template #default="{ text, isCurrent }"><b>{{ text + 1 }}月{{ isCurrent ? "已选" : "" }}</b></template>
      </CsdnDatePickerPanel>
    `,
  });
  slots.mount(root);
  try {
    await nextTick();
    const shadow = tag => root.querySelector("csdn-" + tag).shadowRoot;
    const list = tag => [...shadow(tag).querySelectorAll("b")].map(el => el.textContent);
    assert.deepEqual(list("input"), ["显示"]);
    shadow("input").querySelector("button").click();
    await nextTick();
    assert.deepEqual(list("input"), ["隐藏"]);
    assert.deepEqual(list("input-tag"), ["0甲", "1乙"]);
    assert.deepEqual(list("calendar"), ["2026 年 4 月"]);
    assert.deepEqual(list("upload"), ["0a.txt", "1b.txt"]);
    assert.equal(list("date-picker-panel")[3], "4月已选");
  } finally {
    slots.unmount();
  }
}
