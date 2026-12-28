// VitePress 首次加载先显示服务端渲染的标题，再挂载交互示例和页内目录。
export async function waitFor(predicate, timeout = 8000) {
  const deadline = performance.now() + timeout;
  while (!predicate() && performance.now() < deadline)
    await new Promise(resolve => setTimeout(resolve, 20));
  return Boolean(predicate());
}

// HTML、Vue、React 逐节对照实际组件和可复制源码，在独立示例中验证状态回写。
export async function checkUsage(doc, slug, mode, assert, tick) {
  const cells = [...doc.querySelectorAll("#variants .variant-cell")];
  const entry = mode === "html" ? "csdn-ui" : "csdn-ui/" + mode;
  assert(doc.querySelector("#types ~ .code-sample .snippet")?.textContent.includes(`from "${entry}"`), "实例类型入口");
  assert(!doc.querySelector(".component-doc .demo[aria-busy=true]"), "页面仍在等待挂载");
  assert(cells.length >= 2, "缺少分项示例");
  assert(
    doc.defaultView.getComputedStyle(cells[0].querySelector("h2")).visibility === "visible",
    "挂载后示例不可见",
  );
  const sidebar = [...doc.querySelectorAll("#VPSidebarNav a")]
    .filter(link => link.pathname.startsWith("/examples/") && !/\/start(\.html)?$/.test(link.pathname));
  assert(new Set(sidebar.map(link => link.pathname)).size === 82, "左侧组件导航");
  const outline = ".VPDocAsideOutline a.outline-link";
  assert(await waitFor(() => doc.querySelectorAll(outline + '[href^="#example-"]').length === cells.length, 1200), "示例目录数量");
  assert([...doc.querySelectorAll("main a[href]")].every((a) => a.origin === doc.location.origin), "文档链接指向本站");
  for (const a of doc.querySelectorAll(outline))
    assert(doc.getElementById(decodeURIComponent(a.hash.slice(1))), "失效目录项 " + a.hash);
  for (const cell of cells) {
    const heading = cell.querySelector("h2");
    const name = heading.textContent;
    const tag = [...cell.querySelectorAll(".variant-preview > *")].find((el) =>
      el.localName.startsWith("csdn-"),
    );
    assert(
      doc.querySelector(outline + '[href="#' + heading.id + '"]')?.textContent === name,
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
    if (mode !== "html") {
      assert(code.includes(`from "${entry}"`), name + " 框架导入");
      assert(!code.includes("csdn-ui/style.css"), name + " 自动加载主题");
    }
    assert(
      cell.querySelector('[aria-expanded="false"]') &&
        cell.querySelector(".code-bar").textContent.includes("复制代码"),
      name + " 代码操作",
    );
  }
  const preview = (index, tag) => cells[index].querySelector("csdn-" + tag).shadowRoot;
  const value = (index) =>
    cells[index].querySelector("output").textContent.replace("当前值", "").trim();
  const click = async (root, selector) => {
    root.querySelector(selector).click();
    await tick();
  };
  if (slug === "notification" || slug === "message") {
    const instances = () => [...doc.querySelectorAll("body > csdn-" + slug)];
    const trigger = cells[0].querySelector("csdn-button");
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
    const button = demo.querySelector("csdn-button");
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
    example.querySelectorAll("csdn-button")[1].click();
    await tick();
    assert(
      example.querySelector("csdn-scrollbar").shadowRoot.querySelector(".scroll").scrollTop > 10,
      "调用滚动条实例",
    );
  }
  if (slug === "image") {
    const example = cells.find(
      (cell) => cell.querySelector("h2").textContent === "通过按钮预览图片",
    );
    await click(example, "csdn-button");
    const modal = example.querySelector("csdn-image").shadowRoot.querySelector("dialog");
    assert(modal?.open, "组件引用打开图片预览");
    modal.close();
  }
  if (slug === "time-select") {
    const example = cells.find((cell) => cell.querySelector("h2").textContent === "固定时间范围");
    const [start, end] = example.querySelectorAll("csdn-time-select");
    assert(
      start.value !== end.value && end.getAttribute("min-time") === start.value,
      "起止时间独立绑定",
    );
    await click(start.shadowRoot, ".field");
    await click(start.shadowRoot, ".item");
    assert(end.getAttribute("min-time") === start.value, "联动起止时间");
  }
  if (slug === "form") {
    const main = doc.querySelector(".stage > csdn-form");
    const input = main.querySelector("csdn-input").getBoundingClientRect();
    const select = main.querySelector("csdn-select").getBoundingClientRect();
    const [submitButton, resetButton] = main.querySelectorAll("csdn-button");
    const actions = submitButton.getBoundingClientRect();
    const reset = resetButton.getBoundingClientRect();
    const result = main.querySelector("output");
    const aligned = (a, b) => Math.abs(a - b) < 1;
    assert(aligned(actions.left, input.left) && aligned(actions.left, select.left), "操作行与输入控件左对齐");
    assert(aligned(actions.top, reset.top) && reset.left - actions.right >= 8, "校验与重置按钮间距");
    assert(!result.getClientRects().length, "空校验结果不占位");
    await click(submitButton.shadowRoot, "button");
    const message = result.getBoundingClientRect();
    const current = submitButton.getBoundingClientRect();
    assert(message.top > current.bottom && aligned(message.left, current.left), "校验结果在操作行下方对齐");
    await click(resetButton.shadowRoot, "button");
    assert(!result.getClientRects().length, "重置后隐藏提示");
    const form = (i) => cells[i].querySelector("csdn-form");
    const submit = async (i) => click(form(i), 'csdn-button[native-type="submit"]');
    const fill = async (i, key, text) => {
      const input = form(i).getField(key).control.shadowRoot.querySelector("input");
      input.value = text;
      input.dispatchEvent(new doc.defaultView.Event("input"));
      await tick();
    };
    assert(cells.length >= 11 && form(1).hasAttribute("inline"), "行内表单");
    await click(preview(0, "switch"), "button");
    assert(form(0).model.open === false, "切换开关");
    await click(form(0), 'csdn-button[native-type="reset"]');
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
    await click(form(3), 'csdn-button[native-type="reset"]');
    assert(form(3).model.email === "" && form(3).model.name === "", "回调校验后重置");
    await fill(4, "password", "abc123");
    await fill(4, "confirm", "abc124");
    await submit(4);
    assert(form(4).getField("confirm").error, "跨字段校验");
    await fill(4, "confirm", "abc123");
    await submit(4);
    assert(value(4) === "校验通过", "自定义规则通过");
    await click(form(5), "csdn-button");
    assert(form(5).fields.length === 2, "添加备用邮箱");
    await click(form(5), '[prop="email1"] csdn-button');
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
    const cell = cells.find((x) => x.querySelector("csdn-input"));
    const input = cell.querySelector("csdn-input").shadowRoot.querySelector("input");
    const filtered = cell.querySelector("csdn-" + slug).shadowRoot;
    const term = slug.startsWith("tree") ? "前端" : "测试";
    const { CompositionEvent, InputEvent } = doc.defaultView;
    const options = { bubbles: true, composed: true };
    input.dispatchEvent(new CompositionEvent("compositionstart", options));
    input.value = slug.startsWith("tree") ? "qianduan" : "ceshi";
    input.dispatchEvent(new InputEvent("input", { ...options, isComposing: true }));
    await tick();
    assert(!cell.querySelector("csdn-" + slug).getAttribute("filter-text"), "拼音输入中不筛选");
    input.value = term;
    input.dispatchEvent(new CompositionEvent("compositionend", { ...options, data: term }));
    // React 可能将提交推迟到下一帧。等待这一笔选词，不再输入或触发额外事件。
    assert(await waitFor(() => cell.querySelector("output").textContent.includes(term), 1000), "首次中文选词同步当前值");
    assert(
      slug.startsWith("tree")
        ? filtered.querySelectorAll(".node").length === 2
        : filtered.querySelectorAll("tbody tr").length === 1 &&
          filtered.querySelector("tbody").textContent.includes("测试"),
      "首次中文选词立即筛选",
    );
    if (slug.startsWith("table")) {
      await click(cell.querySelector("csdn-input").shadowRoot, '[aria-label="清空"]');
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
    // 展开和勾选连续执行，避免并行示例中的输入框抢走焦点并关闭面板。
    root.querySelector(".field").click();
    const parent = root.querySelector("input[type=checkbox]");
    assert(parent.indeterminate, "树选择初始半选");
    root.querySelector('button[aria-label="展开"]').click();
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
  if (slug === "table") {
    const custom = cells.findIndex(cell => cell.querySelector("h2").textContent.includes("自定义列模板"));
    assert(custom >= 0, "缺少自定义列示例");
    const table = preview(custom, "table");
    const tableRows = () => table.querySelectorAll("tbody tr");
    assert(await waitFor(() => table.querySelectorAll("csdn-tag").length === 4), "姓名列标签");
    assert(table.querySelectorAll("td:first-child csdn-icon").length === 4, "日期列的时钟图标");
    assert(tableRows()[0].cells[0].offsetWidth === 180 && tableRows()[0].cells[1].offsetWidth === 180, "日期和姓名列宽");
    const popover = tableRows()[1].querySelector("csdn-popover");
    assert(popover.querySelector('[slot="reference"]').textContent.trim() === "Tom", "姓名标签触发器");
    popover.dispatchEvent(new doc.defaultView.MouseEvent("mouseenter"));
    await tick();
    assert(popover.isConnected && popover.popupVisible && !popover.popperRef.hidden, "悬停显示当前行详情");
    const details = popover.popperRef.querySelector("slot:not([name])").assignedElements();
    assert(details[0].textContent === "name: Tom" && details[1].textContent.includes("189, Grove St"), "姓名和地址插槽");
    popover.dispatchEvent(new doc.defaultView.MouseEvent("mouseleave"));
    assert(await waitFor(() => !popover.popupVisible), "移出关闭详情");
    for (const [i, action, button] of [[0, "Edit", 0], [2, "Delete", 1]]) {
      const row = tableRows()[i];
      const date = row.cells[0].textContent.trim();
      row.querySelectorAll("csdn-button")[button].shadowRoot.querySelector("button").click();
      assert(await waitFor(() => value(custom) === action + " · 索引 " + i + " · Tom · " + date), action + " 读取行号和当前记录");
    }
    assert(tableRows().length === 4, "演示回调应保留原始记录");
    if (mode === "vue") {
      const code = cells[custom].querySelector(".snippet").textContent;
      assert(code.includes("interface User") && code.split("@vue-generic {User}").length === 4, "Vue 自定义列类型");
    }
    const index = cells.findIndex(cell => cell.querySelector("h2").textContent.includes("自定义表头与排序"));
    assert(index >= 0, "缺少自定义表头示例");
    const root = preview(index, "table");
    const rows = () => root.querySelectorAll("tbody tr");
    assert(await waitFor(() => root.querySelectorAll("td:first-child csdn-icon").length === 3), "日期列图标");
    assert(root.querySelector("thead th:nth-child(2)").textContent.trim() === "成员（3）", "自定义表头");
    assert(rows()[0].cells[0].offsetWidth === 180 && rows()[0].cells[1].offsetWidth >= 128, "自定义列宽与最小宽度");
    await click(root, "thead th:nth-child(2) button");
    const row = rows()[1];
    const expected = "第 2 行 · " + row.cells[1].textContent.trim() + " · " + row.cells[0].textContent.trim();
    row.querySelector("csdn-button").shadowRoot.querySelector("button").click();
    assert(await waitFor(() => value(index) === expected), "排序后操作列应收到对应行与行号");
    const detail = cells.findIndex(cell => cell.querySelector("h2").textContent.includes("展开行与列筛选"));
    assert(detail >= 0, "缺少展开行与列筛选示例");
    const grid = preview(detail, "table");
    const note = () => (mode === "html" ? grid.host.querySelector('[slot="expand-1"]') :
      grid.querySelector(".detail csdn-input"))?.shadowRoot.querySelector("input");
    assert(await waitFor(() => grid.querySelector(".disclosure")?.textContent.trim() === "展开"), "自定义展开按钮");
    await click(grid, ".disclosure");
    assert(await waitFor(() => !grid.querySelector(".detail").hidden && note()), "展开详情");
    const input = note();
    input.value = "备注草稿";
    input.dispatchEvent(new doc.defaultView.InputEvent("input", { bubbles: true, composed: true }));
    await click(grid, ".disclosure");
    assert(grid.querySelector(".detail").hidden, "折叠详情");
    await click(grid, ".disclosure");
    assert(input === note() && note().value === "备注草稿", "保留行内草稿及输入框");
    await click(grid, ".filter-trigger");
    await click(grid, ".filter-option input");
    assert(grid.querySelectorAll("tbody tr[aria-rowindex]").length === 3, "筛选确认前保留所有行");
    await click(grid, ".filter-apply");
    assert(grid.querySelectorAll("tbody tr[aria-rowindex]").length === 1, "按部门筛选");
    await click(grid, ".filter-trigger");
    await click(grid, ".filter-reset");
    assert(grid.querySelectorAll("tbody tr[aria-rowindex]").length === 3, "重置恢复所有行");
  }
  if (slug === "dialog") {
    const root = preview(0, slug);
    cells[0].querySelector("csdn-button").click();
    await tick();
    assert(root.querySelector("dialog").open, "打开对话框");
    cells[0].querySelector("csdn-dialog").close();
  }
}

export async function checkGuide(doc, mode, assert, tick) {
  const code = () => [...doc.querySelectorAll(".starter-example .snippet")].map(pre => pre.textContent).join("\n");
  const choose = async (type, value) => {
    const button = doc.querySelector(`button[data-${type}="${value}"]`);
    button.click();
    await tick();
    assert(button.getAttribute("aria-pressed") === "true", value + " 未选中");
  };
  const route = value => choose("delivery", value);
  const kind = value => choose("kind", value);
  const initial = mode === "html" ? "cdn" : "vite";
  assert(doc.querySelector('.delivery-options [aria-pressed="true"]').dataset.delivery === initial, "默认接入方式");
  const result = () => doc.querySelector(".entry-line pre").textContent;
  await route("cdn");
  assert(!doc.querySelector(".install-command") && doc.querySelector("#import .download"), "免安装并可下载");
  assert(code().includes("https://unpkg.com/csdn-ui@") && code().includes("/index.js"), "CDN 全量入口");
  const buttonCode = () => doc.querySelector("#import details .snippet")?.textContent;
  if (mode === "html") assert(buttonCode().includes('/index.js"></script>'), "已有页面的全量脚本标签");
  if (mode !== "html") assert(code().includes('type="importmap"'), "CDN 框架映射");
  await kind("partial");
  const folder = mode === "html" ? "components" : mode;
  assert(code().includes("/" + folder + "/input-number.js") && !code().includes("/index.js"), "CDN 按需入口");
  assert(result().includes("https://unpkg.com/") && result().includes("/" + folder + "/button.js"), "CDN 查询路径");
  if (mode === "html") assert(buttonCode().includes('/components/button.js"></script>'), "已有页面的按需脚本标签");
  await route("vite");
  await kind("full");
  const path = mode === "html" ? "csdn-ui" : "csdn-ui/" + mode;
  const full = mode === "html" ? `import "${path}";` : `import CsdnUI from "${path}";`;
  assert(code().includes(full) && !code().includes("style.css"), "全量入口自动加载主题");
  assert(doc.querySelector("#import details .snippet")?.textContent === 'import "csdn-ui/style.css";', "可选主题入口");
  if (mode === "vue") assert(code().includes("app.use(CsdnUI)") && !code().includes("import { Csdn"), "全局插件");
  if (mode === "react") assert(code().includes("<CsdnUI.CsdnButton"), "完整组件集合");
  const install = () => doc.querySelector(".install-command pre").textContent;
  const buttons = doc.querySelectorAll("#install .guide-options button");
  for (const [i, prefix] of ["npm install ", "pnpm add ", "yarn add "].entries()) {
    buttons[i].click();
    await tick();
    assert(install() === prefix + "csdn-ui", "安装命令 " + prefix + mode);
    const manager = prefix.split(" ")[0];
    assert(doc.querySelector(".scaffold pre").textContent.startsWith(manager + " create vite"), "创建项目命令");
    assert(doc.querySelector("#run-example ~ .install-line pre").textContent ===
      (manager === "npm" ? "npm run dev" : manager + " dev"), "启动命令");
  }
  buttons[3].click();
  await tick();
  assert(/^npm install \.\/csdn-ui-\d+\.\d+\.\d+\.tgz$/.test(install()), "本地包");
  buttons[0].click();
  await kind("partial");
  const partial = mode === "html" ? "csdn-ui/components/input-number" : `import { CsdnInputNumber, CsdnButton } from "${path}";`;
  assert(code().includes(partial) && !code().includes(full), "按需导入");
  assert(!code().includes("style.css"), "按需入口自动加载主题");
  if (mode !== "html")
    assert(result() === `import { CsdnButton } from "${path}";`, "按钮具名导入");
  const picker = doc.querySelector("#component-import");
  const trigger = picker.querySelector('button[aria-haspopup="listbox"]');
  const field = () => picker.querySelector('input[role="combobox"]');
  const options = () => picker.querySelectorAll('[role="option"]');
  const search = async text => {
    field().value = text;
    field().dispatchEvent(new doc.defaultView.Event("input", { bubbles: true }));
    await tick();
  };
  const press = async key => {
    field().dispatchEvent(new doc.defaultView.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    await tick();
  };
  trigger.click();
  await tick();
  assert(options().length === 82 && picker.querySelectorAll('[role="listbox"] [role="group"]').length === 7, "按需组件分组");
  assert(picker.querySelector('[role="option"][aria-selected="true"]')?.dataset.slug === "button", "默认选中按钮");
  const current = () => doc.getElementById(field().getAttribute("aria-activedescendant"));
  const before = current();
  await press("ArrowDown");
  assert(current()?.matches('[role="option"]') && current() !== before, "方向键切换组件");
  await search("数字输入框");
  assert(options().length === 1 && options()[0].dataset.slug === "input-number", "中文组件搜索");
  await search("csdn-no-such-component");
  assert(!options().length, "无匹配时清空列表");
  await press("Escape");
  assert(trigger.getAttribute("aria-expanded") === "false" && result().includes(mode === "html" ? "/button" : "CsdnButton"), "取消后保留组件");
  trigger.click();
  await tick();
  await search("layout");
  await press("Enter");
  assert(trigger.getAttribute("aria-expanded") === "false", "选中后收起列表");
  if (mode === "html") assert(result().includes("csdn-ui/components/layout"), "布局入口");
  else {
    doc.querySelector(".guide-exports button:nth-child(2)").click();
    await tick();
    assert(result() === `import { CsdnRow, CsdnCol } from "${path}";`, "布局组件组合导入");
  }
  if (mode === "html") {
    await route("static");
    assert(code().includes("/csdn-ui/components/button.js") &&
      !code().includes("style.css"), "静态资源自动加载主题");
    assert(doc.querySelector(".tree").textContent.includes("components/") &&
      result().includes("/csdn-ui/components/layout.js"), "静态按需目录和查询路径");
    await kind("full");
    assert(code().includes('import "/csdn-ui/index.js"') &&
      doc.querySelector(".tree").textContent.includes("index.js"), "静态全量入口");
    await route("vite");
  } else {
    await kind("direct");
    assert(code().includes('from "' + path + '/input-number"') &&
      code().includes('from "' + path + '/button"') &&
      result().includes('from "' + path + '/layout"'), "按组件路径引入");
  }
  await kind("full");
  assert(code().includes(full), "恢复全量入口");
  await route(initial);
}
