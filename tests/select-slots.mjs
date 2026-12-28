export async function testVueSelectSlots(assert, root, ui) {
  const { createApp, ref, nextTick } = await import("vue");
  const { CsdnSelect, CsdnSelectV2, CsdnOption } = ui;
  const options = Array.from({ length: 120 }, (_, value) => ({
    value, label: "城市" + value, code: "C" + value, disabled: value === 1,
  }));
  const values = ref([2, 1, 0]);
  const disabled = ref(false);
  const app = createApp({
    components: { CsdnSelect, CsdnSelectV2, CsdnOption },
    setup: () => ({ options, values, disabled }),
    template: `
      <CsdnSelect multiple collapse-tags v-model="values" :disabled="disabled" :options="options">
        <template #tag="{ data, selectDisabled, deleteTag }">
          <button v-for="item in data" :key="item.value" :disabled="selectDisabled"
            @click="deleteTag($event, item)">{{ item.index }}-{{ item.currentLabel }}</button>
        </template>
      </CsdnSelect>
      <CsdnSelectV2 multiple v-model="values" :options="options" height="100" item-height="25">
        <template #label="{ label, index, value }"><b>{{ index }}-{{ label }}-{{ value }}</b></template>
        <template #default="{ item, index, selected, disabled }">
          <em>{{ index }}-{{ item.code }}-{{ selected }}-{{ disabled }}</em>
        </template>
      </CsdnSelectV2>
      <CsdnSelectV2>
        <CsdnOption value="a" label="保留直接声明的子项" />
      </CsdnSelectV2>`,
  });
  app.mount(root);
  try {
    await nextTick();
    const select = root.querySelector("csdn-select");
    const [virtual, direct] = root.querySelectorAll("csdn-select-v2");
    const tags = () => [...select.shadowRoot.querySelectorAll(".tags button")];
    const labels = () => [...virtual.shadowRoot.querySelectorAll(".pill b")].map(el => el.textContent);
    const removed = [];
    select.addEventListener("remove-tag", e => removed.push(e.detail));
    assert.deepEqual(tags().map(b => b.textContent), ["2-城市2", "1-城市1", "0-城市0"]);
    assert.deepEqual(labels(), ["2-城市2-2", "1-城市1-1", "0-城市0-0"]);
    tags()[1].click();
    assert.deepEqual(removed, [], "禁用选项不能通过标签回调移除");
    tags()[0].click();
    await nextTick();
    assert.deepEqual(removed, [2]);
    assert.equal(select.popupVisible, false, "移除标签不展开面板");
    assert.deepEqual([...values.value], [1, 0]);
    assert.deepEqual(labels(), ["1-城市1-1", "0-城市0-0"]);
    disabled.value = true;
    await nextTick();
    assert(tags().every(button => button.disabled));
    virtual.handleOpen();
    await nextTick();
    const list = virtual.contentRef.querySelector(".virtual");
    const option = i => list.querySelector('[data-index="' + i + '"] em');
    assert.equal(option(1).textContent.trim(), "1-C1-true-true");
    assert.equal(option(2).textContent.trim(), "2-C2-false-false");
    assert(list.querySelectorAll("em").length < 16);
    list.scrollTop = 2500;
    list.dispatchEvent(new window.Event("scroll"));
    await nextTick();
    assert.equal(option(0), null);
    assert.equal(option(100).textContent.trim(), "100-C100-false-false");
    option(100).click();
    await nextTick();
    assert.deepEqual([...values.value], [1, 0, 100]);
    assert.equal(option(100).textContent.trim(), "100-C100-true-false");
    virtual.handleClose();
    direct.handleOpen();
    await nextTick();
    assert.equal(direct.contentRef.querySelector(".item").textContent.trim(), "保留直接声明的子项");
  } finally {
    app.unmount();
  }
  await testOptionTemplates(assert, root, ui);
  await testDetachedSearch(assert, root);
  await testFocusAfterPick(assert, root);
  await testAutoComposition(assert, root);
  await testTreeTemplates(assert, root, ui);
  await testVueOptionValues(assert, root, ui);
}

async function testFocusAfterPick(assert, root) {
  for (const name of ["select", "select-v2", "tree-select"]) {
    for (const detached of [false, true]) {
      const picker = document.createElement("csdn-" + name);
      if (detached) {
        picker.appendTo = document.body;
        picker.setAttribute("automatic-dropdown", "");
      }
      picker.setAttribute("filterable", "");
      picker.options = [{ label: "研发", value: "r" }];
      root.append(picker);
      try {
        picker.handleOpen();
        enterText(picker.input, "研");
        picker.contentRef.querySelector(".item").click();
        await Promise.resolve();
        assert.equal(picker.value, "r");
        assert.equal(picker.popupVisible, false);
        assert.equal(document.activeElement, picker);
        assert.equal(picker.shadowRoot.activeElement, picker.shadowRoot.querySelector(".field"));
      } finally { picker.remove(); }
    }
  }
  const auto = document.createElement("csdn-autocomplete");
  auto.appendTo = document.body;
  auto.fetchSuggestions = ["北京"];
  root.append(auto);
  try {
    auto.input.focus();
    auto.contentRef.querySelector(".item").click();
    await Promise.resolve();
    assert.equal(auto.shadowRoot.activeElement, auto.input);
    assert(!auto.popupVisible, "选择候选后不应重复触发聚焦搜索");
  } finally { auto.remove(); }
}

async function testVueOptionValues(assert, root, ui) {
  const { createApp, nextTick, ref, shallowRef } = await import("vue");
  const values = ref([]);
  const record = shallowRef({ id: 9, code: "old" });
  const app = createApp({
    components: { CsdnSelect: ui.CsdnSelect, CsdnOption: ui.CsdnOption },
    setup: () => ({ record, values }),
    template: `<CsdnSelect multiple v-model="values" value-key="id">
      <template #tag="{ data }"><b>{{ data.length }}</b></template>
      <CsdnOption label="静态" value="123" />
      <CsdnOption label="数量" :value="0" />
      <CsdnOption label="对象" :value="record"><strong>{{ record.code }}</strong></CsdnOption>
    </CsdnSelect>`,
  });
  app.mount(root);
  try {
    await nextTick();
    const select = root.querySelector("csdn-select");
    assert.equal(select.shadowRoot.querySelector(".tags b").textContent, "0");
    select.handleOpen();
    const choose = i => select.contentRef.querySelectorAll(".item")[i].click();
    choose(1);
    choose(0);
    record.value = { id: 5, code: "new" };
    await nextTick();
    choose(2);
    await nextTick();
    assert.deepEqual([...values.value], [0, "123", { id: 5, code: "new" }]);
    assert.equal(select.shadowRoot.querySelector(".tags b").textContent, "3");
    select.handleClose();
    select.handleOpen();
    assert.equal(select.highlightedIndex, 2, "重开后定位到最后选中的选项");
    record.value = false;
    await nextTick();
    choose(2);
    await nextTick();
    assert.equal(values.value.at(-1), false);
  } finally { app.unmount(); }
}

export async function testReactSelectSlots(assert, root, ui) {
  const { createElement: h } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { flushSync } = await import("react-dom");
  const app = createRoot(root);
  const changes = [];
  const render = value => flushSync(() => app.render(
    h(ui.CsdnSelectV2, { valueKey: "id", onValueChange: next => changes.push(next) },
      h(ui.CsdnOption, { label: "自定义", value }, h("b", {}, "内容"))),
  ));
  try {
    render(0);
    const picker = root.querySelector("csdn-select-v2");
    const choose = () => picker.contentRef.querySelector(".item").click();
    picker.handleOpen();
    choose();
    const record = { id: 2, details: { name: "研发" } };
    picker.handleOpen();
    render(record);
    choose();
    picker.handleOpen();
    render("2");
    choose();
    assert.equal(changes[0], 0);
    assert.equal(changes[1], record, "选中后保留对象原引用");
    assert.equal(changes[2], "2");
  } finally { app.unmount(); }
  await testReactRenderers(assert, root, ui);
}

async function testReactRenderers(assert, root, ui) {
  const { act, createElement: h, StrictMode } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const previous = globalThis.IS_REACT_ACT_ENVIRONMENT;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const app = createRoot(root);
  const draw = (component, props) => act(async () => app.render(h(StrictMode, null, h(component, props))));
  const data = [{ label: "设计", value: "a" }, { label: "研发", value: "b" }];
  try {
    for (const component of [ui.CsdnSelect, ui.CsdnSelectV2]) {
      const props = {
        options: data, multiple: true, value: ["a"],
        renderTag: ({ data, deleteTag }) => data.map(tag => h("button", {
          key: tag.value, onClick: event => deleteTag(event, tag),
        }, tag.currentLabel)),
        renderOption: ({ item, selected }) => h("em", null, item.label + "-" + selected),
      };
      await draw(component, props);
      const picker = root.firstElementChild;
      assert.equal(picker.shadowRoot.querySelector(".tags button").textContent, "设计");
      await act(async () => picker.shadowRoot.querySelector(".tags button").click());
      assert.deepEqual(picker.value, []);
      await act(async () => picker.handleOpen());
      const displayed = () => Array.from(picker.contentRef.querySelectorAll("em"), el => el.textContent);
      assert.deepEqual(displayed(), ["设计-false", "研发-false"]);
      await act(async () => picker.contentRef.querySelectorAll("em")[1].click());
      assert.deepEqual(displayed(), ["设计-false", "研发-true"]);
      assert.equal(picker.shadowRoot.querySelector(".tags button").textContent, "研发");
    }
    await draw(ui.CsdnTreeSelect, {
      value: "a", data, renderNode: ({ node }) => h("b", null, node.label),
      renderLabel: ({ value, label }) => h("span", { className: "chosen" }, value + "-" + label),
    });
    const tree = root.firstElementChild;
    await act(async () => tree.handleOpen());
    assert.equal(tree.shadowRoot.querySelector(".chosen").textContent, "a-设计");
    assert.equal(tree.contentRef.querySelector("b").textContent, "设计");
    await draw(ui.CsdnAutocomplete, {
      fetchSuggestions: data, renderOption: ({ item }) => h("strong", null, item.label),
    });
    const auto = root.firstElementChild;
    await act(async () => auto.input.focus());
    assert.equal(auto.contentRef.querySelector("strong").textContent, "设计");
  } finally {
    await act(async () => app.unmount());
    globalThis.IS_REACT_ACT_ENVIRONMENT = previous;
  }
}

const press = (el, key) => el.dispatchEvent(new window.KeyboardEvent("keydown", {
  key, bubbles: true, cancelable: true, composed: true,
}));
const enterText = (el, text, composing = false) => {
  el.value = text;
  el.dispatchEvent(new window.InputEvent("input", { bubbles: true, composed: true, isComposing: composing }));
};
const compose = (el, type) => el.dispatchEvent(new window.CompositionEvent(type, { bubbles: true, composed: true }));

async function testDetachedSearch(assert, root) {
  for (const name of ["select", "select-v2"]) {
    const picker = document.createElement("csdn-" + name);
    const portal = document.createElement("aside");
    picker.innerHTML = '<button slot="header">新增</button><b slot="footer">更多</b><i slot="empty">无结果</i><b slot="loading">请求中</b>';
    const header = picker.firstElementChild;
    picker.appendTo = portal;
    picker.setAttribute("filterable", "");
    picker.setAttribute("remote", "");
    picker.setAttribute("debounce", "0");
    picker.setAttribute("default-first-option", "");
    const pending = [];
    const errors = [];
    picker.addEventListener("search-error", e => errors.push(e.detail));
    picker.remoteMethod = query => new Promise((resolve, reject) => pending.push({ query, resolve, reject }));
    root.append(picker, portal);
    try {
      picker.handleOpen();
      const assigned = slot => picker.contentRef.querySelector('[name="' + slot + '"]').assignedElements()[0];
      assert.equal(assigned("header"), header);
      assert.equal(assigned("footer").textContent, "更多");
      assert.equal(assigned("loading").textContent, "请求中");
      assert.equal(picker.input, picker.contentRef.querySelector("input"));
      assert.deepEqual(pending.map(item => item.query), [""]);
      compose(picker.input, "compositionstart");
      enterText(picker.input, "sh", true);
      press(picker.input, "Enter");
      assert.equal(pending.length, 1);
      picker.input.value = "上海";
      compose(picker.input, "compositionend");
      enterText(picker.input, "上海");
      assert.deepEqual(pending.map(item => item.query), ["", "上海"]);
      pending[1].resolve([]);
      pending[0].reject(new Error("过期请求"));
      await Promise.resolve();
      assert.equal(assigned("empty").textContent, "无结果");
      assert.deepEqual(errors, []);
      press(picker.input, "Escape");
      assert(picker.popupVisible);
      assert.equal(picker.input.value, "");
      pending[2].resolve([{ value: "a", label: "甲" }, { value: "b", label: "乙" }]);
      await Promise.resolve();
      press(picker.input, "ArrowDown");
      assert.equal(picker.input.getAttribute("aria-activedescendant"), picker.contentRef.querySelector(".focus").id);
      press(picker.input, "Enter");
      assert.equal(picker.value, "b");
      assert.equal(picker.selectedLabel, "乙");
      assert.equal(picker.firstElementChild, header);
      assert.equal(portal.childElementCount, 0);
      picker.handleOpen();
      picker.handleClose();
      picker.handleOpen();
      pending[4].resolve([{ value: "c", label: "最新" }]);
      pending[3].resolve([{ value: "d", label: "过期" }]);
      await Promise.resolve();
      assert.equal(picker.contentRef.querySelector(".item").textContent.trim(), "最新");
      assert.equal(picker.selectedLabel, "乙");
    } finally {
      picker.remove();
      portal.remove();
    }
  }
}

async function testAutoComposition(assert, root) {
  const auto = document.createElement("csdn-autocomplete");
  auto.setAttribute("debounce", "0");
  auto.setAttribute("trigger-on-focus", "false");
  auto.setAttribute("select-when-unmatched", "");
  const results = [];
  const requests = [];
  auto.addEventListener("select", e => results.push(e.detail));
  auto.fetchSuggestions = (query, done) => { requests.push({ query, done }); };
  root.append(auto);
  try {
    compose(auto.input, "compositionstart");
    enterText(auto.input, "bei", true);
    press(auto.input, "Enter");
    assert.deepEqual(requests, []);
    auto.input.value = "北";
    compose(auto.input, "compositionend");
    enterText(auto.input, "北");
    const item = { value: "北京", label: "首都", id: 1 };
    requests[0].done([item]);
    requests[0].done([{ value: "重复回调" }]);
    assert.equal(auto.suggestions[0].label, "北京");
    press(auto.input, "Enter");
    assert.deepEqual(results, [{ value: "北" }]);
    assert.equal(auto.value, "北");
    requests[1].done([item]);
    auto.highlight(-1);
    assert.equal(auto.highlightedIndex, 0);
    press(auto.input, "Enter");
    assert.equal(auto.value, "北京");
    assert.equal(results[1], item);
    enterText(auto.input, "即将清空");
    enterText(auto.input, "");
    requests[2].done([item]);
    assert(!auto.popupVisible && !auto.loading);
    assert.equal(auto.value, "");
    enterText(auto.input, "重试");
    press(auto.input, "Enter");
    assert.equal(requests[4].query, "重试");
    requests[3].done([item]);
    assert(auto.loading, "旧请求不能提前结束当前加载状态");
    requests[4].done([]);
    assert(!auto.popupVisible);
    auto.fetchSuggestions = [item, { value: "北海" }];
    auto.setAttribute("loop-navigation", "false");
    enterText(auto.input, "北");
    press(auto.input, "ArrowUp");
    assert.equal(auto.highlightedIndex, -1);
    press(auto.input, "ArrowDown");
    assert.equal(auto.highlightedIndex, 0);
    press(auto.input, "ArrowUp");
    assert.equal(auto.highlightedIndex, -1);
    press(auto.input, "End");
    press(auto.input, "ArrowDown");
    assert.equal(auto.highlightedIndex, 1);
  } finally { auto.remove(); }
}

async function testTreeTemplates(assert, root, ui) {
  const { createApp, nextTick, ref } = await import("vue");
  const data = [{ label: "地区", value: 1, children: [
    { label: "上海", value: 2, code: "SH" }, { label: "北京", value: 3, code: "BJ" },
  ] }];
  const selected = ref([2]);
  const app = createApp({
    components: { CsdnTreeSelect: ui.CsdnTreeSelect },
    setup: () => ({ data, selected, filter: (query, row, node) => node.level === 2 && row.code === query }),
    template: `<CsdnTreeSelect filterable multiple :data="data" v-model="selected" :filter-node-method="filter">
      <template #tag="{ data, deleteTag }">
        <button v-for="tag in data" @click="deleteTag($event, tag)">{{ tag.value }}</button>
      </template>
      <template #default="{ data, node, store }"><strong>{{ node.level }}:{{ data.label }}:{{ store.localName }}</strong></template>
    </CsdnTreeSelect>`,
  });
  app.mount(root);
  try {
    await nextTick();
    const picker = root.querySelector("csdn-tree-select");
    const tag = picker.shadowRoot.querySelector(".tags button");
    assert.equal(tag.textContent, "2");
    tag.click();
    await nextTick();
    assert.deepEqual([...selected.value], []);
    picker.handleOpen();
    enterText(picker.input, "BJ");
    await nextTick();
    assert.deepEqual([...picker.contentRef.querySelectorAll("strong")].map(el => el.textContent), [
      "1:地区:csdn-tree-select", "2:北京:csdn-tree-select",
    ]);
  } finally { app.unmount(); }
}

async function testOptionTemplates(assert, root, ui) {
  const { createApp, nextTick, ref } = await import("vue");
  const { CsdnTransfer, CsdnOption, CsdnSelect, CsdnTreeSelect, CsdnCascader, CsdnAutocomplete } = ui;
  const label = ref("上海");
  const places = [{ label: "华东", value: "east", children: [{ label: "上海", value: "sh" }] }];
  const events = [];
  const app = createApp({
    components: { CsdnTransfer, CsdnOption, CsdnSelect, CsdnTreeSelect, CsdnCascader, CsdnAutocomplete },
    setup: () => ({ label, places, events, record: (...args) => events.push(args) }),
    template: `
      <CsdnSelect>
        <CsdnOption :label="label" value="sh"><strong>{{ label }} · SH</strong></CsdnOption>
      </CsdnSelect>
      <CsdnAutocomplete :fetch-suggestions="[{ label: '上海', code: 'SH' }]">
        <template #default="{ item }"><b>{{ item.code }}-{{ item.label }}</b></template>
      </CsdnAutocomplete>
      <CsdnTreeSelect :data="places" model-value="sh">
        <template #default="{ data, node }"><b>{{ node.level }}-{{ data.label }}</b></template>
      </CsdnTreeSelect>
      <CsdnCascader :options="places" multiple :model-value="[['east', 'sh']]">
        <template #default="{ data, node }"><b>{{ node.level }}-{{ data.label }}</b></template>
        <template #tag="{ data, deleteTag }">
          <span v-for="item in data" :key="item.key" @click="deleteTag(item)">{{ item.text }}</span>
        </template>
      </CsdnCascader>
      <CsdnTransfer :data="[{ key:1, label:'甲' }, { key:2, label:'乙' }]"
        @change="record" @left-check-change="record" />`,
  });
  app.mount(root);
  try {
    await nextTick();
    const select = root.querySelector("csdn-select");
    select.handleOpen();
    const slot = select.contentRef.querySelector(".item slot");
    const custom = () => slot.assignedElements()[0].querySelector("strong").textContent;
    assert.equal(custom(), "上海 · SH");
    label.value = "上海市";
    await nextTick();
    assert.equal(custom(), "上海市 · SH");
    select.handleClose();
    const auto = root.querySelector("csdn-autocomplete");
    auto.input.focus();
    await nextTick();
    assert.equal(auto.contentRef.querySelector("b").textContent, "SH-上海");
    auto.handleClose();
    for (const tag of ["tree-select", "cascader"]) {
      const picker = root.querySelector("csdn-" + tag);
      picker.handleOpen();
      await nextTick();
      assert.deepEqual([...picker.contentRef.querySelectorAll(".item b")].map(b => b.textContent), ["1-华东", "2-上海"]);
      picker.handleClose();
    }
    const cascade = root.querySelector("csdn-cascader");
    cascade.shadowRoot.querySelector('slot[name="tag"] span span').click();
    await nextTick();
    assert.deepEqual([...cascade.value], []);
    assert(!cascade.popupVisible);
    const transfer = root.querySelector("csdn-transfer").shadowRoot;
    transfer.querySelector("main input").click();
    transfer.querySelector('[aria-label="添加"]').click();
    assert.deepEqual(events, [[[1], [1]], [[1], "right", [1]]]);
  } finally {
    app.unmount();
  }
}
