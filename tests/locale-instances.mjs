const settle = () => new Promise(resolve => setTimeout(resolve, 0));
const placeholder = el => el.shadowRoot.querySelector("input").placeholder;
const firstDay = el => el.shadowRoot.querySelector(".days small").textContent;
const custom = {
  name: "en-GB", weekStart: 2,
  csdn: { input: { placeholder: "Search tickets" }, pagination: { total: "{total} results" } },
};

export async function testLocales(assert, root, ui) {
  root.innerHTML = `<csdn-input></csdn-input>
    <csdn-config-provider locale="en">
      <csdn-input></csdn-input>
      <csdn-input placeholder="项目名称"></csdn-input>
      <csdn-pagination layout="total" total="75"></csdn-pagination>
      <csdn-calendar value="2026-02-03"></csdn-calendar>
      <csdn-config-provider locale="zh-CN"><csdn-input></csdn-input></csdn-config-provider>
      <csdn-table></csdn-table>
      <csdn-date-picker-panel value="2026-02-03"></csdn-date-picker-panel>
    </csdn-config-provider>`;
  const [global, local, fixed, nested] = root.querySelectorAll("csdn-input");
  const [outer, inner] = root.querySelectorAll("csdn-config-provider");
  const [calendar, picker] = root.querySelectorAll("csdn-calendar,csdn-date-picker-panel");
  const total = () => root.querySelector("csdn-pagination").shadowRoot.querySelector(".total").textContent;
  try {
    await settle();
    assert.equal(placeholder(global), "请输入");
    assert.equal(placeholder(local), "Please input");
    assert.equal(placeholder(nested), "请输入");
    assert.equal(total(), "Total 75");
    assert.equal(firstDay(calendar), "Sun");
    assert.equal(firstDay(picker), "Sun");
    assert.equal(calendar.shadowRoot.querySelector(".days button").textContent.trim(), "1");
    const week = document.createElement("csdn-date-picker-panel");
    week.setAttribute("type", "week");
    week.setAttribute("show-week-number", "");
    week.value = "2026-W06";
    outer.append(week);
    const row = () => Array.from(week.shadowRoot.querySelectorAll(".days button")).slice(0, 7);
    assert.ok(row().every(day => day.getAttribute("aria-label") === "2026-W06"));
    assert.equal(week.shadowRoot.querySelectorAll(".days button.active").length, 7);
    assert.equal(week.shadowRoot.querySelectorAll(".days small")[8].textContent, "06");
    ui.setLocale(ui.en);
    outer.locale = custom;
    await settle();
    assert.equal(placeholder(global), "Please input");
    assert.equal(placeholder(local), "Search tickets");
    assert.equal(placeholder(fixed), "项目名称");
    assert.equal(placeholder(nested), "请输入");
    assert.equal(total(), "75 results");
    assert.equal(firstDay(calendar), "Tue");
    assert.equal(firstDay(picker), "Tue");
    assert.equal(new Set(row().map(el => el.getAttribute("aria-label"))).size, 1);
    calendar.range = ["2026-02-03", "2026-02-09"];
    assert.equal(firstDay(calendar), "Tue");
    assert.equal(calendar.shadowRoot.querySelectorAll(".days button").length, 7);
    calendar.range = [];
    assert.equal(picker.value, "2026-02-03");
    assert.ok(root.querySelector("csdn-table").shadowRoot.textContent.includes("No data"));
    inner.removeAttribute("locale");
    await settle();
    assert.equal(placeholder(nested), "Search tickets");
    outer.locale = undefined;
    ui.setLocale();
    await settle();
    assert.equal(placeholder(global), "请输入");
    assert.equal(placeholder(nested), "请输入");
    assert.equal(total(), "共 75 条");
    assert.equal(firstDay(calendar), "一");
    assert.equal(calendar.value, "2026-02-03");
  } finally {
    ui.setLocale();
    root.replaceChildren();
  }
}

export async function testVueLocales(assert, root, ui) {
  const { h, createApp, nextTick, shallowRef } = await import("vue");
  const locale = shallowRef(custom);
  const other = document.createElement("aside");
  root.after(other);
  const a = createApp({ render: () => h("div", [
    h(ui.CsdnInput),
    h(ui.CsdnConfigProvider, { locale: locale.value }, {
      default: ({ config }) => [h("output", config.locale.name), h(ui.CsdnInput)],
    }),
  ]) }).use(ui.default, { locale: ui.en });
  const b = createApp({ render: () => h(ui.CsdnInput) }).use(ui.default);
  try {
    a.mount(root);
    b.mount(other);
    await nextTick();
    const [global, local] = root.querySelectorAll("csdn-input");
    assert.equal(placeholder(global), "Please input");
    assert.equal(placeholder(other.firstElementChild), "请输入");
    assert.equal(placeholder(local), "Search tickets");
    assert.equal(root.querySelector("output").textContent, "en-GB");
    locale.value = ui.zhCn;
    await nextTick();
    assert.equal(placeholder(local), "请输入");
    assert.equal(root.querySelector("output").textContent, "zh-CN");
  } finally { a.unmount(); b.unmount(); other.remove(); }
}

export async function testReactLocaleSlots(assert, root, ui) {
  const { createElement: h, act, StrictMode, createRef, createContext, useContext } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const previous = globalThis.IS_REACT_ACT_ENVIRONMENT;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const app = createRoot(root), upload = createRef(), changes = [], clicks = [];
  const Context = createContext("");
  function Action({ file, index }) {
    return h("button", { onClick: () => clicks.push(file.uid) }, useContext(Context) + index + file.name);
  }
  const draw = (locale, label, slots = true) => act(async () => {
    app.render(h(StrictMode, null, h(Context.Provider, { value: label },
      h(ui.CsdnConfigProvider, { locale },
        h(ui.CsdnInput),
        h(ui.CsdnUpload, { ref: upload, autoUpload: false, onFileListChange: list => changes.push(list),
          renderFile: slots ? scope => h(Action, scope) : undefined }),
        h(ui.CsdnProgress, { percentage: 63, renderProgress: ({ percentage }) => h("output", null, percentage) })))));
  });
  try {
    await draw(ui.en, "a");
    assert.equal(placeholder(root.querySelector("csdn-input")), "Please input");
    assert.equal(root.querySelector("csdn-progress").shadowRoot.querySelector("output").textContent, "63");
    const file = new File(["test"], "test.txt");
    await act(async () => upload.current.handleStart(file));
    assert.equal(changes.length, 1);
    assert.equal(changes[0][0].raw, file);
    const control = () => upload.current.shadowRoot.querySelector("span[style*='display'] button");
    assert.equal(control().textContent, "a0test.txt");
    await draw(custom, "b");
    assert.equal(placeholder(root.querySelector("csdn-input")), "Search tickets");
    assert.equal(control().textContent, "b0test.txt");
    await act(async () => control().click());
    assert.deepEqual(clicks, [file.uid]);
    await draw(ui.zhCn, "c", false);
    assert.equal(control(), null);
    await draw(ui.en, "d");
    assert.equal(control().textContent, "d0test.txt");
    await act(async () => upload.current.clearFiles());
    assert.equal(control(), null);
  } finally {
    await act(async () => app.unmount());
    globalThis.IS_REACT_ACT_ENVIRONMENT = previous;
  }
}
