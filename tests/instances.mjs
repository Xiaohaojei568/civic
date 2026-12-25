// 每个环境都使用独立的 CustomElementRegistry，防止相互注册掩盖打包错误。
import { JSDOM } from "jsdom";
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const mode = process.argv[2];
if (!mode) {
  for (const env of ["html", "vue", "react"])
    execFileSync(process.execPath, [fileURLToPath(import.meta.url), env], { stdio: "inherit", timeout: 60000 });
} else {
  // 在导入浏览器环境前读取公开清单，逐项核对构建产物中的实例入口。
  let entryPoints;
  if (mode === "html") {
    const { runnerImport } = await import("vite");
    const { module: { reference, componentTags } } = await runnerImport("./src/docs/api/registry.ts", { configFile: false });
    entryPoints = Object.entries(reference).flatMap(([slug, api]) =>
      componentTags(slug).filter(tag => !api.children?.[tag] || api.children[tag].methods?.length).map((tag) => [tag, (api.children?.[tag] ?? api).methods?.map(row => row.name) ?? []]));
  }
  const { window } = new JSDOM("<!doctype html><main></main>", { pretendToBeVisual: true, url: "http://localhost/" });
  const browserErrors = [];
  window.addEventListener("error", e => browserErrors.push(e.error ?? e.message));
  for (const key of Object.getOwnPropertyNames(window)) {
    if (/^(HTML|SVG|Node|Element|Document|Mutation|CustomEvent|Event|InputEvent|FocusEvent|MouseEvent|Abort|File|FormData)/.test(key)
      || ["window", "document", "navigator", "customElements", "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame", "CSSStyleSheet"].includes(key))
      Object.defineProperty(globalThis, key, { configurable: true, value: window[key] });
  }
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  window.scrollTo = () => {};
  globalThis.innerWidth = 1280;
  globalThis.innerHeight = 720;
  window.HTMLElement.prototype.scrollTo = function (x, y) {
    this.scrollLeft = typeof x === "object" ? x.left ?? this.scrollLeft : x;
    this.scrollTop = typeof x === "object" ? x.top ?? this.scrollTop : y;
  };
  window.HTMLElement.prototype.scrollIntoView = function () {};
  const ui = await import("../dist/" + mode + "/index.js");
  if (mode === "html") {
    const missing = [];
    const entries = entryPoints;
    for (const [tag, rows] of entries) {
      const el = document.createElement(tag);
      if (!customElements.get(tag)) missing.push(tag);
      for (const name of rows) {
        const parts = name.split("(")[0].split(" / ");
        const parent = parts[0].split(".")[0];
        for (const part of parts) {
          const key = part.includes(".") ? part.split(".")[1] : part;
          const source = parts.length > 1 || part.includes(".") ? ui[parent] :
            ["getIcon", "iconSvg", "message", "notify", "loading", "messageBox"].includes(key) ? ui : el;
          if (!source || !(key in source) || (name.includes("(") && typeof source[key] !== "function"))
            missing.push(tag + "." + part);
        }
      }
    }
    assert.deepEqual(missing, [], "文档声明的入口在成品包中缺失");
    console.log(entries.length + " 个标签和 " + entries.flatMap(([, rows]) => rows).length + " 项公开成员通过检查");
  }
  const root = document.querySelector("main");
  const profile = { name: "", contacts: [{ email: "", code: 123 }] };
  const events = [];
  const rules = {
    name: [{ required: true, message: "请填写姓名" }, {
      validator(rule, value, callback) {
        assert.equal(rule.field, "name");
        callback(value.length < 2 ? new Error("姓名太短") : undefined);
      }, trigger: "blur",
    }],
    "contacts.0.email": [
      { type: "email", required: true, message: "邮箱格式错误" },
      { asyncValidator: async (_, value) => {
        if (value === "used@example.com") throw new Error("邮箱已被注册");
      } },
    ],
  };
  let form, dispose;
  if (mode === "vue") {
    const { createApp, h, ref, reactive, nextTick } = await import("vue");
    const binding = ref(), model = reactive(profile);
    const app = createApp({
      render: () => h(ui.CvForm, {
        ref: binding, model, rules, onValidate: (...args) => events.push(args),
      }, { default: () => ["name", ["contacts","0","email"]].map(prop =>
        h(ui.CvFormItem, { prop }, { default: () => h(ui.CvInput) })) }),
    });
    app.mount(root);
    await nextTick();
    form = binding.value;
    assert.equal(form.el, root.querySelector("cv-form"));
    dispose = () => app.unmount();
  } else if (mode === "react") {
    const { createElement: h, createRef } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { flushSync } = await import("react-dom");
    const app = createRoot(root), binding = createRef();
    flushSync(() => app.render(h(ui.CvForm, { ref: binding, model: profile, rules },
      h(ui.CvFormItem, { prop: "name" }, h(ui.CvInput)),
      h(ui.CvFormItem, { prop: ["contacts","0","email"] }, h(ui.CvInput)))));
    form = binding.current;
    dispose = () => app.unmount();
  } else {
    root.innerHTML = '<cv-form><cv-form-item prop="name"><cv-input></cv-input></cv-form-item><cv-form-item prop="contacts.0.email"><cv-input></cv-input></cv-form-item></cv-form>';
    form = root.querySelector("cv-form");
    form.model = profile;
    form.rules = rules;
    dispose = () => root.replaceChildren();
  }
  await Promise.resolve();
  assert.equal(form.fields.length, 2);
  let calls = 0;
  const submitForm = async (formEl) => {
    if (!formEl) return;
    return formEl.validate(async (valid, fields) => {
      await Promise.resolve();
      calls++;
      assert.equal(valid, false);
      assert.deepEqual(Object.keys(fields), ["name", "contacts.0.email"]);
      assert.equal(fields.name[0].message, "请填写姓名");
      assert.equal(fields["contacts.0.email"][0].field, "contacts.0.email");
    });
  };
  assert.equal(await submitForm(form), false);
  assert.equal(calls, 1);
  if (mode === "vue") assert.deepEqual(events.find(e => e[0] === "name"), ["name", false, "请填写姓名"]);
  const email = form.getField(["contacts", "0", "email"]);
  assert.equal(email.validateState, "error");
  const name = form.getField("name");
  form.clearValidate(["name"]);
  assert.equal(name.validateState, "");
  assert.equal(email.validateState, "error");
  name.control.value = "李";
  await assert.rejects(form.validateField("name"), err => err.name[0].message === "姓名太短");
  name.control.value = "李明";
  assert.equal(await form.validateField("name"), true);
  email.control.value = "used@example.com";
  await form.validateField("contacts.0.email", (valid, fields) => {
    assert.equal(valid, false);
    assert.equal(fields["contacts.0.email"][0].message, "邮箱已被注册");
  });
  email.control.value = "ok@example.com";
  await form.validate((valid, fields) => {
    assert.equal(valid, true);
    assert.equal(fields, undefined);
  });
  assert.equal(form.model.contacts[0].code, 123);
  form.setInitialValues({ contacts: [{ email: "first@example.com" }] });
  form.resetFields("contacts.0.email");
  assert.equal(form.model.name, "李明");
  assert.equal(form.model.contacts[0].email, "first@example.com");
  form.resetFields();
  assert.equal(form.model.name, "");
  if (mode === "vue") assert.equal(profile.contacts[0].email, "first@example.com");
  let finish;
  name.rules = { validator: (_, value, done) => { finish = done; } };
  const late = form.validateField("name", valid => { assert.equal(valid, false); });
  name.clearValidate();
  finish(new Error("旧请求"));
  await late;
  assert.equal(name.validateState, "");
  dispose();
  if (mode === "vue") {
    const { createApp, h, ref, nextTick } = await import("vue");
    const suffix = ref("甲"), items = ref([{ id: 1, label: "研发" }]);
    const scoped = createApp({ render: () => h("div", [
      h(ui.CvTree, { data: items.value, nodeKey: "id" },
        { default: ({ data }) => h("b", data.label + suffix.value) }),
      h(ui.CvCalendar, { modelValue: "2026-03-11" },
        { "date-cell": ({ data }) => h("time", data.day) }),
      h(ui.CvTableV2, { data: items.value, columns: [{ key: "label", dataKey: "label", title: "名称" }] },
        { cell: ({ rowData }) => h("strong", rowData.label) }),
    ]) });
    scoped.mount(root);
    await nextTick();
    const content = (name, selector) => root.querySelector("cv-" + name).shadowRoot.querySelector(selector);
    assert.equal(content("tree", "b")?.textContent, "研发甲");
    assert.equal(content("calendar", '[aria-label="2026-03-11"] time')?.textContent, "2026-03-11");
    assert.equal(content("table-v2", "strong")?.textContent, "研发");
    suffix.value = "乙";
    await nextTick();
    assert.equal(content("tree", "b")?.textContent, "研发乙");
    items.value = [{ id: 2, label: "运营" }];
    await nextTick();
    assert.equal(content("tree", "b")?.textContent, "运营乙");
    assert.equal(content("table-v2", "strong")?.textContent, "运营");
    const old = content("tree", "b");
    scoped.unmount();
    assert.equal(old.isConnected, false);
  }
  if (mode === "html") {
    const mount = (tag, props = {}) => {
      const el = Object.assign(document.createElement("cv-" + tag), props);
      root.append(el);
      return el;
    };
    const { testTrees } = await import("./tree-instances.mjs");
    const { testTables } = await import("./table-instances.mjs");
    const { testDates } = await import("./date-instances.mjs");
    const { testDisplay } = await import("./display-instances.mjs");
    const { testNavigation } = await import("./navigation-instances.mjs");
    const { testModals } = await import("./modal-instances.mjs");
    const { testChoices } = await import("./choices-instances.mjs");
    await testChoices(assert);
    await testModals(assert);
    await testDisplay(assert);
    await testNavigation(assert);
    await testDates(assert);
    await testTrees(assert);
    await testTables(assert);
    const required = mount("form");
    required.innerHTML = '<cv-form-item label="昵称" prop="nick" required><cv-input></cv-input></cv-form-item>';
    await assert.rejects(required.validate(), err => err.nick[0].message === "请填写昵称");
    const group = mount("checkbox-group");
    group.setAttribute("tag", "fieldset");
    assert(group.shadowRoot.querySelector("fieldset[role=group]"));
    group.setAttribute("tag", "script");
    assert(group.shadowRoot.querySelector("div[role=group]"));
    const picker = mount("date-picker");
    picker.handleOpen();
    assert.equal(picker.popupVisible, true);
    picker.handleClose();
    assert.equal(picker.popupVisible, false);
    const range = mount("time-picker");
    range.setAttribute("is-range", "");
    range.value = ["08:30", "17:30"];
    range.disabledHours = () => [8];
    range.handleOpen();
    assert.equal(range.shadowRoot.querySelectorAll("input").length, 2);
    assert(range.shadowRoot.querySelectorAll(".time-list button")[8].disabled);
    range.handleClose();
    const scroller = document.createElement("div");
    scroller.style.overflowY = "auto";
    root.append(scroller);
    const affix = document.createElement("cv-affix");
    scroller.append(affix);
    let scrollCount = 0;
    affix.addEventListener("scroll", () => scrollCount++);
    scroller.dispatchEvent(new Event("scroll"));
    assert.equal(scrollCount, 1);
    const otp = mount("input-otp");
    otp.focus(1);
    assert.equal(otp.shadowRoot.activeElement, otp.inputRefs[1]);
    otp.blur();
    assert.equal(otp.shadowRoot.activeElement, null);
    const transfer = mount("transfer", { data: [{ key: 1, label: "北京" }] });
    transfer.leftPanel.query = "上海";
    assert(!transfer.shadowRoot.querySelector("main label"));
    transfer.clearQuery("left");
    assert(transfer.shadowRoot.querySelector("main label"));
    const portal = document.createElement("div");
    root.append(portal);
    const tour = mount("tour", { appendTo: portal, steps: [
      { target: scroller, title: "滚动区域", nextButtonProps: { children: "继续" } },
      { title: "完成" },
    ] });
    tour.setAttribute("target-area-clickable", "false");
    tour.start();
    const layer = portal.querySelector(".cv-tour-layer").shadowRoot;
    assert.equal(layer.querySelector(".tour-target").style.pointerEvents, "auto");
    assert.equal(layer.querySelector(".primary").textContent.trim(), "继续");
    layer.querySelector(".primary").click();
    assert.equal(tour.current, 1);
    tour.close();
    assert.equal(portal.childElementCount, 0);
    const upload = mount("upload");
    const file = new File(["hello"], "demo.txt");
    upload.handleStart(file);
    assert.equal(upload.fileList[0], file);
    let uploaded, uploadSuccess;
    upload.onSuccess = (reply, file, files) => { uploadSuccess = [reply.ok, file.name, files.length]; };
    upload.httpRequest = async ({ file, data, onProgress }) => {
      onProgress({ percent: 50 });
      uploaded = [file.name, data.username];
      return { ok: true };
    };
    upload.data = { username: "李明" };
    upload.beforeUpload = () => false;
    await upload.submit();
    assert.equal(uploaded, undefined);
    upload.beforeUpload = () => true;
    await upload.submit();
    assert.deepEqual(uploaded, ["demo.txt","李明"]);
    assert.deepEqual(uploadSuccess, [true, "demo.txt", 1]);
    upload.beforeRemove = async () => false;
    await upload.handleRemove(file);
    assert.equal(upload.fileList.length, 1);
    upload.beforeRemove = undefined;
    await upload.handleRemove(file);
    assert.equal(upload.fileList.length, 0);
    let request, aborted = 0, success = 0;
    upload.handleStart(file);
    upload.httpRequest = options => {
      request = options;
      return { abort() { aborted++; } };
    };
    upload.addEventListener("success", () => success++);
    const pending = upload.submit();
    await new Promise(resolve => setTimeout(resolve, 0));
    upload.abort({ raw: file });
    assert.equal(request.signal.aborted, true);
    request.onSuccess({ ok: true });
    await pending;
    assert.equal(aborted, 1);
    assert.equal(success, 0);
    upload.clearFiles();
    const collapse = mount("collapse", { innerHTML: '<cv-collapse-item name="first">A</cv-collapse-item>' });
    collapse.setActiveNames(["first"]);
    assert(collapse.firstElementChild.isActive);
    const tabs = mount("tabs", { innerHTML: '<cv-tab-pane name="first">A</cv-tab-pane>' });
    assert.equal(tabs.currentName, "first");
    assert.equal(tabs.tabNavRef.tabBarRef.ref.getAttribute("aria-selected"), "true");
    const menu = mount("menu", { options: [{ value: "region", label: "区域", children: [{ value: "a", label: "甲" }] }] });
    menu.open("region");
    assert(menu.shadowRoot.querySelector("details").open);
    menu.close("region");
    assert(!menu.shadowRoot.querySelector("details").open);
    const stat = mount("statistic", { value: 12345 });
    assert.equal(stat.displayValue, "12,345");
  }
  assert.deepEqual(browserErrors, []);
  window.close();
  console.log(mode + " 实例与校验通过");
}
