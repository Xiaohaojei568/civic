// HTML、Vue、React 逐节对照实际组件和可复制源码，在独立示例中验证状态回写。
export async function checkUsage(doc, slug, mode, assert, tick) {
  const cells = [...doc.querySelectorAll("#variants .variant-cell")];
  assert(!doc.documentElement.hasAttribute("data-doc-pending"), "页面仍在等待挂载");
  assert(
    doc.defaultView.getComputedStyle(cells[0].querySelector("h2")).visibility === "visible",
    "挂载后示例不可见",
  );
  assert(doc.querySelectorAll(".doc-side a").length === 82, "左侧组件导航");
  assert(doc.querySelectorAll('.page-index a[href^="#example-"]').length === cells.length, "示例目录数量");
  assert([...doc.querySelectorAll("main a[href]")].every((a) => a.origin === doc.location.origin), "文档链接指向本站");
  for (const a of doc.querySelectorAll(".page-index a"))
    assert(doc.getElementById(a.hash.slice(1)), "失效目录项 " + a.hash);
  assert(cells.length >= 2, "缺少分项示例");
  for (const cell of cells) {
    const name = cell.querySelector("h2").textContent;
    const tag = [...cell.querySelectorAll(".variant-preview > *")].find((el) =>
      el.localName.startsWith("cv-"),
    );
    assert(
      doc.querySelector('.page-index a[href="#' + cell.id + '"]')?.textContent === name,
      name + " 目录",
    );
    assert(cell.querySelector("p").textContent.length >= 16, name + " 用法说明");
    assert(
      [...cell.querySelectorAll(".variant-preview *")].some((node) => node.shadowRoot),
      name + " 组件挂载",
    );
    const code = cell.querySelector(".snippet").textContent;
    const token =
      mode === "html"
        ? tag.localName
        : tag.localName.replace(/(^|-)(\w)/g, (_, prefix, c) => c.toUpperCase());
    assert(code.includes("<" + token) && !code.includes("variant-cell"), name + " 独立源码");
    if (mode !== "html") assert(code.includes("civicui/" + mode), name + " 框架导入");
    assert(
      cell.querySelector('[aria-expanded="false"]') &&
        cell.querySelector(".code-bar").textContent.includes("复制代码"),
      name + " 代码操作",
    );
  }
  const preview = (index, tag) => cells[index].querySelector("cv-" + tag).shadowRoot;
  const value = (index) =>
    cells[index].querySelector("output").textContent.replace("当前值", "").trim();
  const click = async (root, selector) => {
    root.querySelector(selector).click();
    await tick();
  };
  if (slug === "notification" || slug === "message") {
    const instances = () => [...doc.querySelectorAll("body > cv-" + slug)];
    const trigger = cells[0].querySelector("cv-button");
    trigger.click();
    trigger.click();
    await tick();
    const entries = instances();
    assert(entries.length === 2, "重复点击分别创建两条反馈");
    const [a, b] = entries.map((el) => el.shadowRoot.querySelector(".toast"));
    const viewport = doc.documentElement.clientWidth;
    assert(doc.defaultView.getComputedStyle(a).position === "fixed", "浮层脱离文档流");
    assert(a.offsetTop === 16 && b.offsetTop >= a.offsetTop + a.offsetHeight, "按实际高度堆叠");
    assert(
      slug === "message"
        ? Math.abs(a.offsetLeft - viewport / 2) <= 1
        : Math.abs(viewport - a.offsetWidth - a.offsetLeft - 16) <= 1,
      "默认浮层位置",
    );
    entries.forEach((el) => el.close());
    const demo = cells.find(
      (cell) =>
        cell.querySelector("h2").textContent ===
        (slug === "message" ? "合并相同消息" : "带进度的通知"),
    );
    const button = demo.querySelector("cv-button");
    button.click();
    if (slug === "message") button.click();
    await tick();
    assert(
      instances().length === 1 &&
        instances()[0].shadowRoot.querySelector(
          slug === "message" ? "sup" : '[role="progressbar"]',
        ),
      "合并计数或倒计时",
    );
    instances()[0].close();
  }
  if (slug === "scrollbar") {
    const example = cells.find((cell) => cell.querySelector("h2").textContent === "手动控制滚动");
    example.querySelectorAll("cv-button")[1].click();
    await tick();
    assert(
      example.querySelector("cv-scrollbar").shadowRoot.querySelector(".scroll").scrollTop > 10,
      "调用滚动条实例",
    );
  }
  if (slug === "image") {
    const example = cells.find(
      (cell) => cell.querySelector("h2").textContent === "通过按钮预览图片",
    );
    await click(example, "cv-button");
    const modal = example.querySelector("cv-image").shadowRoot.querySelector("dialog");
    assert(modal?.open, "组件引用打开图片预览");
    modal.close();
  }
  if (slug === "time-select") {
    const example = cells.find((cell) => cell.querySelector("h2").textContent === "固定时间范围");
    const [start, end] = example.querySelectorAll("cv-time-select");
    assert(
      start.value !== end.value && end.getAttribute("min-time") === start.value,
      "起止时间独立绑定",
    );
    await click(start.shadowRoot, ".field");
    await click(start.shadowRoot, ".item");
    assert(end.getAttribute("min-time") === start.value, "联动起止时间");
  }
  if (slug === "form") {
    const form = (i) => cells[i].querySelector("cv-form");
    const submit = async (i) => click(form(i), 'cv-button[native-type="submit"]');
    const fill = async (i, key, text) => {
      const input = form(i).getField(key).control.shadowRoot.querySelector("input");
      input.value = text;
      input.dispatchEvent(new doc.defaultView.Event("input"));
      await tick();
    };
    assert(cells.length >= 11 && form(1).hasAttribute("inline"), "行内表单");
    await click(preview(0, "switch"), "button");
    assert(form(0).model.open === false, "切换开关");
    await click(form(0), 'cv-button[native-type="reset"]');
    assert(
      form(0).model.open === true && form(0).model.tags.includes("案例分享"),
      "重置回填初始对象",
    );
    await submit(3);
    assert(form(3).fields.filter((f) => f.error).length === 2, "提交空表单");
    await fill(3, "name", "李明");
    await fill(3, "email", "ming@example.com");
    await submit(3);
    assert(!form(3).fields.some(f => f.error) && value(3).includes("ming@example.com"), "回调校验通过");
    await click(form(3), 'cv-button[native-type="reset"]');
    assert(form(3).model.email === "" && form(3).model.name === "", "回调校验后重置");
    await fill(4, "password", "abc123");
    await fill(4, "confirm", "abc124");
    await submit(4);
    assert(form(4).getField("confirm").error, "跨字段校验");
    await fill(4, "confirm", "abc123");
    await submit(4);
    assert(value(4) === "校验通过", "自定义规则通过");
    await click(form(5), "cv-button");
    assert(form(5).fields.length === 2, "添加备用邮箱");
    await click(form(5), '[prop="email1"] cv-button');
    assert(form(5).fields.length === 1, "删除备用邮箱");
    await submit(6);
    assert(form(6).getField("count").error, "下限校验");
    const count = preview(6, "input-number").querySelector("input");
    count.value = "12";
    count.dispatchEvent(new doc.defaultView.Event("change"));
    await tick();
    await submit(6);
    assert(value(6).includes('"count":12'), "通过数字校验");
  }
  if (slug === "avatar") {
    // 框架挂载完成时，浏览器可能还没派发图片解码失败事件。
    const avatar = preview(3, "avatar");
    for (let i = 0; i < 50 && avatar.querySelector("img"); i++) await tick();
    assert(!avatar.querySelector("img") && cells[3].textContent.includes("叶"), "加载错误回退");
  }
  if (slug === "tree" || slug === "tree-v2" || slug === "table" || slug === "table-v2") {
    const cell = cells.find((x) => x.querySelector("cv-input"));
    const input = cell.querySelector("cv-input").shadowRoot.querySelector("input");
    const filtered = cell.querySelector("cv-" + slug).shadowRoot;
    const term = slug.startsWith("tree") ? "前端" : "测试";
    const { CompositionEvent, InputEvent } = doc.defaultView;
    const options = { bubbles: true, composed: true };
    input.dispatchEvent(new CompositionEvent("compositionstart", options));
    input.value = slug.startsWith("tree") ? "qianduan" : "ceshi";
    input.dispatchEvent(new InputEvent("input", { ...options, isComposing: true }));
    await tick();
    assert(!cell.querySelector("cv-" + slug).getAttribute("filter-text"), "拼音输入中不筛选");
    input.value = term;
    input.dispatchEvent(new CompositionEvent("compositionend", { ...options, data: term }));
    await tick();
    assert(cell.querySelector("output").textContent.includes(term), "首次中文选词同步当前值");
    assert(
      slug.startsWith("tree")
        ? filtered.querySelectorAll(".node").length === 2
        : filtered.querySelectorAll("tbody tr").length === 1 &&
          filtered.querySelector("tbody").textContent.includes("测试"),
      "首次中文选词立即筛选",
    );
    if (slug.startsWith("table")) {
      await click(cell.querySelector("cv-input").shadowRoot, '[aria-label="清空"]');
      assert(filtered.querySelectorAll("tbody tr").length > 1, "清空恢复完整表格");
      input.value = "35";
      input.dispatchEvent(new InputEvent("input", options));
      await tick();
      assert(filtered.querySelectorAll("tbody tr").length === 1 &&
        filtered.querySelector("tbody").textContent.includes("开发"), "数字首次输入筛选");
    }
  }
  if (slug === "checkbox") {
    const root = preview(2, "checkbox-group");
    const all = root.querySelector(".check-all input");
    assert(all.indeterminate, "全选框初始半选");
    await click(root, ".check-all input");
    assert(
      all.checked && !all.indeterminate && JSON.parse(value(2)).length === 3,
      "组内全选与数组回写",
    );
    assert(JSON.parse(value(1)).length === 2, "相邻示例作用域隔离");
  }
  if (["tree", "tree-v2"].includes(slug)) {
    const root = preview(1, slug);
    assert(root.querySelector("input").indeterminate, "初始半选");
    await click(root, 'input[aria-label="前端"]');
    assert(root.querySelector("input").checked && JSON.parse(value(1)).includes(1), "父节点全选");
  }
  if (slug === "tree-select") {
    const root = preview(2, slug);
    await click(root, ".field");
    const parent = root.querySelector("input[type=checkbox]");
    assert(parent.indeterminate, "树选择初始半选");
    await click(root, 'button[aria-label="展开"]');
    await click(root, 'input[aria-label="前端"]');
    assert(parent.checked && JSON.parse(value(2)).includes(1), "树选择父级回写");
    await click(root, ".field");
  }
  if (slug === "date-picker") {
    const root = preview(3, slug);
    await click(root, ".trigger");
    await click(root, '[aria-label="2026-05-12"]');
    await click(root, '[aria-label="2026-05-16"]');
    assert(JSON.parse(value(3)).join(",") === "2026-05-12,2026-05-16", "日期区间回写");
  }
  if (["table", "table-v2"].includes(slug)) {
    const root = preview(2, slug);
    await click(root, "tbody input");
    assert(
      root.querySelector("thead input").indeterminate && JSON.parse(value(2))[0].name === "林晓",
      "表头及选中行模型",
    );
  }
  if (slug === "dialog") {
    const root = preview(0, slug);
    cells[0].querySelector("cv-button").click();
    await tick();
    assert(root.querySelector("dialog").open, "打开对话框");
    cells[0].querySelector("cv-dialog").close();
  }
}

export function checkGuide(doc, mode, assert) {
  const code = () => [...doc.querySelectorAll(".starter-example .snippet")].map(pre => pre.textContent).join("\n");
  const toggle = cls => doc.querySelector(cls + ' [aria-pressed="false"]').click();
  const path = "civicui/" + mode;
  const full = mode === "html" ? 'import "civicui";' : `import civicui from "${path}";`;
  assert(code().includes("civicui/style.css") && code().includes(full), "全量入口");
  if (mode === "vue") assert(code().includes("app.use(civicui)") && !code().includes("import { Cv"), "全局插件");
  if (mode === "react") assert(code().includes("<civicui.CvButton"), "完整组件集合");
  const target = mode === "html" ? "civicui" : "civicui@" + mode;
  const install = () => doc.querySelector(".install-line pre").textContent;
  const buttons = doc.querySelectorAll("#install .guide-options button");
  for (const [i, prefix] of ["npm install ", "pnpm add ", "yarn add "].entries()) {
    buttons[i].click();
    assert(install() === prefix + target, "安装命令 " + prefix + mode);
    if (mode !== "html") {
      const exact = doc.querySelector("#install details .install-line pre").textContent;
      assert(exact === install() + (i === 2 ? " --exact" : " --save-exact"), "锁定版本 " + mode);
    }
  }
  buttons[3].click();
  const suffix = mode === "html" ? "" : "-" + mode + "\\.\\d+";
  assert(new RegExp("^npm install \\./civicui-\\d+\\.\\d+\\.\\d+" + suffix + "\\.tgz$").test(install()), "本地包");
  buttons[0].click();
  toggle(".import-options");
  const partial = mode === "html" ? "civicui/components/input-number" : `import { CvInputNumber, CvButton } from "${path}";`;
  assert(code().includes(partial) && !code().includes(full), "按需导入");
  const result = () => doc.querySelector(".entry-line pre").textContent;
  if (mode !== "html")
    assert(result() === `import { CvButton } from "${path}";`, "按钮具名导入");
  const picker = doc.querySelector("#component-import select");
  assert(picker.options.length === 82, "按需组件目录");
  picker.value = "layout";
  picker.dispatchEvent(new Event("change"));
  if (mode === "html") assert(result().includes("civicui/components/layout"), "布局入口");
  else {
    doc.querySelector(".guide-exports button:nth-child(2)").click();
    assert(result() === `import { CvRow, CvCol } from "${path}";`, "布局组件组合导入");
  }
  if (mode === "html") {
    toggle(".html-options");
    assert(code().includes("/civic-ui/components/button.js") &&
      code().includes('/civic-ui/style.css'), "静态资源路径");
    toggle(".html-options");
  }
  toggle(".import-options");
  assert(code().includes(full), "恢复全量入口");
}
