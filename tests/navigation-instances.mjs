export async function testReactTabs(assert, root, { CsdnTabs, CsdnTabPane }) {
  const { act, createElement: h, createRef, StrictMode, useState } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const old = globalThis.IS_REACT_ACT_ENVIRONMENT;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const pane = createRef(), app = createRoot(root);
  const Label = ({ prefix }) => {
    const [count, setCount] = useState(0);
    return h("strong", { onClick: () => setCount(n => n + 1) }, prefix + count);
  };
  const draw = mode => act(async () => {
    app.render(h(StrictMode, null, h(CsdnTabs, null,
      h(CsdnTabPane, { name: "first", label: "主页" }, "首页内容"),
      h(CsdnTabPane, { ref: pane, name: "second", label: mode === "jsx" ? h(Label, { prefix: "提示" }) : "邮箱" },
        mode === "slot" ? h("span", { slot: "label" }, h(Label, { prefix: "邮件" })) : null,
        "邮箱内容"))));
  });
  try {
    await draw("slot");
    const tabs = root.querySelector("csdn-tabs");
    const second = () => tabs.tabListRef.querySelectorAll('[role="tab"]')[1];
    assert.equal(pane.current.localName, "csdn-tab-pane");
    assert.equal(second().textContent.trim(), "邮件0");
    await act(async () => second().querySelector("strong").click());
    assert.equal(second().textContent.trim(), "邮件1");
    assert.equal(tabs.currentName, "second");
    assert.equal(pane.current.textContent, "邮箱内容");
    await draw("text");
    assert.equal(second().textContent.trim(), "邮箱");
    await draw("jsx");
    await act(async () => second().querySelector("strong").click());
    assert.equal(second().textContent.trim(), "提示1");
  } finally {
    await act(async () => app.unmount());
    globalThis.IS_REACT_ACT_ENVIRONMENT = old;
  }
  assert.equal(pane.current, null);
}

export async function testVueNavigation(assert, root, ui) {
  const { createApp, ref, nextTick } = await import("vue");
  const { CsdnTabs, CsdnTabPane, CsdnMenu, CsdnMenuItem, CsdnDropdown, CsdnDropdownItem,
    CsdnSteps, CsdnStep, CsdnPopover, CsdnTooltip, CsdnDialog, CsdnDrawer } = ui;
  const count = ref(0), tab = ref("inbox"), active = ref(1);
  const visible = ref(false), tip = ref(false), dialog = ref(false), drawer = ref(false);
  let selected, command, step;
  const app = createApp({
    components: { CsdnTabs, CsdnTabPane, CsdnMenu, CsdnMenuItem, CsdnDropdown, CsdnDropdownItem,
      CsdnSteps, CsdnStep, CsdnPopover, CsdnTooltip, CsdnDialog, CsdnDrawer },
    setup: () => ({
      count, tab, active, visible, tip, dialog, drawer,
      select: (...args) => { selected = args; },
      choose: value => { command = value; },
      change: (...args) => { step = args; },
    }),
    template: `
      <CsdnTabs v-model="tab">
        <CsdnTabPane name="inbox" label="收件箱">邮件</CsdnTabPane>
        <CsdnTabPane name="outbox">
          <template #label><strong @click="count++">已发 {{ count }}</strong></template>
          已发邮件
        </CsdnTabPane>
      </CsdnTabs>
      <CsdnMenu default-active="profile" @select="select">
        <CsdnMenuItem index="settings" title="设置"><CsdnMenuItem index="profile">资料</CsdnMenuItem></CsdnMenuItem>
      </CsdnMenu>
      <CsdnDropdown @command="choose"><CsdnDropdownItem command="save">保存</CsdnDropdownItem></CsdnDropdown>
      <CsdnSteps :active="active" @change="change"><CsdnStep title="甲" /><CsdnStep title="乙" /></CsdnSteps>
      <CsdnPopover :visible="visible" trigger="click"><template #reference><button>查看</button></template>信息</CsdnPopover>
      <CsdnTooltip v-model:visible="tip" trigger="click" content="提示"><button>提示</button></CsdnTooltip>
      <CsdnDialog v-model="dialog">
        <template #header="{ close, titleId, titleClass }">
          <button :id="titleId" :class="titleClass" @click="close">关闭会话</button>
        </template>
      </CsdnDialog>
      <CsdnDrawer v-model="drawer">
        <template #header="{ close, titleId, titleClass }">
          <button :id="titleId" :class="titleClass" @click="close">关闭抽屉</button>
        </template>
      </CsdnDrawer>
    `,
  });
  app.mount(root);
  try {
    await nextTick();
    const tabs = root.querySelector("csdn-tabs");
    const label = () => tabs.tabListRef.querySelector("strong");
    assert.equal(label().textContent, "已发 0");
    label().click();
    await nextTick();
    assert.equal(label().textContent, "已发 1");
    assert.equal(tab.value, "outbox");
    const menu = root.querySelector("csdn-menu");
    assert(menu.shadowRoot.querySelector("details").open);
    menu.shadowRoot.querySelector("button").click();
    assert.deepEqual(selected.slice(0, 2), ["profile", ["settings", "profile"]]);
    assert.equal(selected[2].index, "profile");
    const dropdown = root.querySelector("csdn-dropdown");
    dropdown.handleOpen();
    dropdown.shadowRoot.querySelector(".item").click();
    assert.equal(command, "save");
    active.value = 0;
    await nextTick();
    assert.deepEqual(step, [0, 1]);
    const popup = root.querySelector("csdn-popover");
    popup.querySelector("button").click();
    assert(!popup.popupVisible);
    visible.value = true;
    await nextTick();
    assert(popup.popupVisible);
    root.querySelector("csdn-tooltip button").click();
    await nextTick();
    assert(tip.value);
    for (const [tag, value] of [["dialog", dialog], ["drawer", drawer]]) {
      const panel = root.querySelector("csdn-" + tag).dialog;
      panel.showModal ??= () => { panel.open = true; };
      panel.close ??= () => { panel.open = false; };
      value.value = true;
      await nextTick();
      assert(panel.open);
      const header = panel.querySelector(".csdn-" + tag + "__title");
      assert.equal(panel.getAttribute("aria-labelledby"), header.id);
      header.click();
      await nextTick();
      assert(!panel.open && !value.value);
    }
  } finally {
    app.unmount();
  }
}

export async function testNavigation(assert) {
  const root = document.createElement("section");
  root.innerHTML = `
    <csdn-menu default-active="two" unique-opened>
      <csdn-menu-item index="a" title="一组" expand-close-icon="plus" expand-open-icon="minus">
        <i slot="icon">★</i>
        <csdn-menu-item index="one" route="/first">项目一</csdn-menu-item>
      </csdn-menu-item>
      <csdn-menu-item index="b" title="二组">
        <csdn-menu-item index="two" replace>项目二</csdn-menu-item>
        <csdn-menu-item index="three" disabled>项目三</csdn-menu-item>
      </csdn-menu-item>
    </csdn-menu>
    <csdn-dropdown split-button label="操作">
      <i slot="icon">文件</i><i slot="arrow">菜单</i>
      <csdn-dropdown-item command="copy" icon="copy"><i slot="icon">★</i>复制</csdn-dropdown-item>
      <csdn-dropdown-item command="delete" disabled>删除</csdn-dropdown-item>
    </csdn-dropdown>
    <csdn-steps active="1" process-status="error" finish-status="finish">
      <csdn-step title="起始"><i slot="icon">★</i><em slot="title">拟稿</em><button slot="description">详情</button></csdn-step>
      <csdn-step title="审批"></csdn-step>
      <csdn-step title="完成"></csdn-step>
    </csdn-steps>
    <csdn-page-header><span slot="title">上一步</span><span slot="content">设置</span></csdn-page-header>
    <section id="scroll-nav"><div id="target-nav">目标位置</div></section>
    <csdn-anchor container="#scroll-nav" duration="0"><csdn-anchor-link href="#target-nav" title="目标"></csdn-anchor-link></csdn-anchor>`;
  document.body.append(root);
  const get = name => root.querySelector("csdn-" + name);
  try {
    const menu = get("menu"), [first, second] = menu.shadowRoot.querySelectorAll("details");
    assert.equal(menu.value, "two");
    assert(second.open && !first.open);
    menu.open("a");
    assert.ok(first.open);
    menu.open("b");
    assert.ok(second.open && !first.open);
    menu.close("b");
    assert.ok(!second.open);
    first.querySelector("summary").click();
    let selected;
    menu.addEventListener("select", e => { selected = e; });
    first.querySelector("button").click();
    assert.equal(menu.value, "one");
    assert.deepEqual(selected.indexPath, ["a", "one"]);
    assert.equal(selected.item.route, "/first");
    second.querySelector("button:disabled").click();
    assert.equal(menu.value, "one");
    assert.equal(first.querySelector(".item-icon i").textContent, "★");
    assert.equal(first.querySelectorAll(".indicator i").length, 2);
    const destinations = [];
    let resolveFirst;
    const route = { name: "second", params: { id: 2 } };
    menu.querySelector('[index="two"]').route = route;
    menu.router = {
      push(to) { destinations.push(to); return new Promise(resolve => { resolveFirst = resolve; }); },
      replace(to) { destinations.push(to); },
    };
    first.querySelector("button").click();
    second.querySelector("button").click();
    await Promise.resolve();
    assert.deepEqual(destinations, ["/first", route]);
    assert.equal(menu.value, "two");
    resolveFirst();
    await Promise.resolve();
    assert.equal(menu.value, "two");
    let error;
    menu.addEventListener("route-error", e => { error = e.detail; });
    menu.router = { push() { throw new Error("未找到目标页面"); } };
    first.querySelector("button").click();
    assert.equal(error.index, "one");
    assert.equal(menu.value, "two");
    menu.router = true;
    menu.querySelector('[index="one"]').route = "#target-nav";
    first.querySelector("button").click();
    assert.equal(window.location.hash, "#target-nav");
    assert.equal(menu.value, "one");
    menu.querySelector('[index="two"]').route = "javascript:void(0)";
    second.querySelector("button").click();
    assert.equal(menu.value, "one");
    menu.router = false;
    window.history.replaceState(null, "", "/");
    const dropdown = get("dropdown");
    dropdown.handleOpen();
    assert.equal(dropdown.popupVisible, true);
    assert.equal(dropdown.shadowRoot.querySelector(".item i").textContent, "★");
    assert.equal(dropdown.shadowRoot.querySelector('slot[name="icon"]').assignedElements()[0].textContent, "文件");
    assert.equal(dropdown.shadowRoot.querySelector('slot[name="arrow"]').assignedElements()[0].textContent, "菜单");
    dropdown.shadowRoot.querySelector(".item").click();
    assert.equal(dropdown.value, "copy");
    assert.equal(dropdown.popupVisible, false);
    dropdown.setAttribute("hide-on-click", "false");
    dropdown.shadowRoot.querySelector(".trigger").click();
    dropdown.shadowRoot.querySelector(".item").click();
    assert.equal(dropdown.popupVisible, true);
    dropdown.handleClose();
    // 分离按钮的主题和状态保持同步，主操作、展开与选择命令互相独立。
    const primary = dropdown.shadowRoot.querySelector(".action");
    const toggle = dropdown.shadowRoot.querySelector(".trigger");
    let mainClicks = 0, propClicks = 0;
    dropdown.addEventListener("click", () => mainClicks++);
    dropdown.setAttribute("type", "success");
    assert(primary.ref.classList.contains("csdn-button--success"));
    dropdown.buttonProps = {
      type: "danger", size: "small", round: true, plain: true,
      onClick: () => propClicks++,
    };
    for (const btn of [primary, toggle]) {
      assert(btn.ref.classList.contains("csdn-button--danger"));
      assert(btn.ref.classList.contains("csdn-button--small"));
      assert(btn.ref.classList.contains("is-round"));
      assert(btn.ref.classList.contains("is-plain"));
    }
    primary.click();
    assert.equal(dropdown.popupVisible, false);
    toggle.click();
    await Promise.resolve();
    assert.equal(toggle.ref.getAttribute("aria-expanded"), "true");
    dropdown.shadowRoot.querySelector(".item").click();
    assert.deepEqual([mainClicks, propClicks], [1, 1]);
    dropdown.buttonProps = { loading: true };
    assert.equal(dropdown.popupVisible, false);
    assert.equal(primary.ref.getAttribute("aria-busy"), "true");
    for (const props of [{ loading: true }, { disabled: true }]) {
      dropdown.buttonProps = props;
      assert(primary.ref.disabled && toggle.ref.disabled);
      primary.click();
      toggle.click();
      dropdown.handleOpen();
      toggle.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
      assert.equal(dropdown.popupVisible, false);
      assert.equal(mainClicks, 1);
    }
    dropdown.buttonProps = undefined;
    assert(primary.ref.classList.contains("csdn-button--success"));
    assert(!toggle.ref.disabled && !primary.ref.disabled);
    toggle.click();
    assert.equal(dropdown.popupVisible, true);
    dropdown.disabled = true;
    assert.equal(dropdown.popupVisible, false);
    dropdown.disabled = false;
    dropdown.setAttribute("trigger", "focus");
    dropdown.setAttribute("loop", "false");
    dropdown.setAttribute("role", "navigation");
    dropdown.append(document.createElement("csdn-dropdown-item"));
    toggle.ref.focus();
    assert(dropdown.popupVisible);
    const links = dropdown.shadowRoot.querySelectorAll('button[role="link"]:enabled');
    assert.equal(links.length, 2);
    links[0].focus();
    const up = () => links[0].dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    up();
    assert.equal(dropdown.shadowRoot.activeElement, links[0]);
    dropdown.removeAttribute("loop");
    up();
    assert.equal(dropdown.shadowRoot.activeElement, links[1]);
    links[1].blur();
    await Promise.resolve();
    assert(!dropdown.popupVisible);
    const steps = get("steps");
    assert.ok(steps.shadowRoot.querySelector("li.finish"));
    const step = get("step");
    assert.equal(steps.shadowRoot.querySelector("li.finish slot").assignedElements()[0], step);
    const projected = name => step.shadowRoot.querySelector('slot[name="' + name + '"]').assignedElements()[0];
    assert.equal(projected("icon").textContent, "★");
    assert.equal(projected("title").textContent, "拟稿");
    let details = 0;
    step.querySelector("button").onclick = () => { details++; };
    projected("description").click();
    assert.equal(details, 1);
    assert.ok(steps.shadowRoot.querySelector("li.error"));
    let active, previous;
    steps.addEventListener("change", e => { active = e.detail; previous = e.previous; });
    steps.setAttribute("active", "2");
    assert.equal(active, 2);
    assert.equal(previous, 1);
    assert.ok(steps.shadowRoot.querySelector("li.error").textContent.includes("完成"));
    steps.removeAttribute("finish-status");
    assert.equal(steps.shadowRoot.querySelectorAll("li.finish").length, 2);
    steps.setAttribute("finish-status", "error");
    assert(steps.shadowRoot.querySelector("li.wait").textContent.includes("完成"));
    const header = get("page-header");
    assert.equal(header.shadowRoot.querySelector('slot[name="title"]').assignedElements()[0].textContent, "上一步");
    let back = false;
    header.addEventListener("back", () => { back = true; });
    header.shadowRoot.querySelector("button").click();
    assert.equal(back, true);
    header.setAttribute("icon", "");
    assert(!header.shadowRoot.querySelector("svg"));
    const anchor = get("anchor");
    anchor.scrollTo("#target-nav");
    assert.equal(anchor.value, "#target-nav");
    const scroller = root.querySelector("#scroll-nav");
    root.querySelector("#target-nav").getClientRects = () => [{}];
    scroller.dispatchEvent(new Event("scroll"));
    assert.equal(anchor.value, "");
    anchor.setAttribute("select-scroll-top", "");
    assert.equal(anchor.value, "#target-nav");
    const backtop = document.createElement("csdn-backtop");
    backtop.target = scroller;
    scroller.scrollTop = 220;
    root.append(backtop);
    backtop.shadowRoot.querySelector("button").click();
    assert.equal(scroller.scrollTop, 0);
    backtop.target = "#missing";
    backtop.setAttribute("visibility-height", "0");
    assert(!backtop.shadowRoot.querySelector("button"));
    const crumbs = document.createElement("csdn-breadcrumb");
    crumbs.innerHTML = '<csdn-breadcrumb-item><i>主页</i></csdn-breadcrumb-item><csdn-breadcrumb-item>设置</csdn-breadcrumb-item>';
    root.append(crumbs);
    assert.equal(crumbs.shadowRoot.querySelector("slot").assignedElements()[0], crumbs.firstElementChild);
    assert.equal(crumbs.lastElementChild.getAttribute("aria-current"), "page");
    const affix = document.createElement("csdn-affix");
    const action = document.createElement("button");
    affix.append(action);
    affix.appendTo = scroller;
    affix.setAttribute("teleported", "");
    let top = -8;
    affix.getBoundingClientRect = () => ({ top, left: 20, width: 120, height: 32, bottom: top + 32 });
    root.append(affix);
    assert.equal(action.parentElement.parentElement, scroller);
    assert.equal(action.parentElement.style.left, "20px");
    top = 80;
    affix.update();
    assert.equal(action.parentElement, affix);
    assert(!scroller.querySelector("[data-csdn-affix]"));
    const tabs = document.createElement("csdn-tabs");
    tabs.setAttribute("editable", "");
    tabs.innerHTML = '<csdn-tab-pane name="a"><b slot="label">首页</b>一</csdn-tab-pane>' +
      '<csdn-tab-pane name="b" disabled>二</csdn-tab-pane><csdn-tab-pane name="c">三</csdn-tab-pane>';
    const nativePane = tabs.firstElementChild, nativeLabel = nativePane.firstElementChild;
    let nativeClicks = 0;
    nativeLabel.addEventListener("click", () => nativeClicks++);
    root.append(tabs);
    tabs.remove();
    assert.equal(nativePane.firstElementChild, nativeLabel);
    root.append(tabs);
    const firstTab = tabs.tabBarRef.ref;
    assert.equal(firstTab.querySelector("b"), nativeLabel);
    firstTab.querySelector("b").click();
    assert.equal(nativeClicks, 1);
    let labelClicks = 0;
    tabs.firstElementChild.setScopeHandlers({ label(target, scope) {
      if (!scope) return;
      const label = document.createElement("span");
      label.onclick = () => labelClicks++;
      target.replaceChildren(label);
    } });
    firstTab.querySelector("span > span").click();
    assert.equal(labelClicks, 1);
    assert.equal(tabs.shadowRoot.querySelectorAll('[aria-label^="关闭"]').length, 2);
    const remove = () => firstTab.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Delete", bubbles: true }));
    tabs.addEventListener("tab-remove", e => e.preventDefault(), { once: true });
    remove();
    assert.equal(tabs.currentName, "a");
    remove();
    assert.equal(tabs.currentName, "c");
    assert.equal(nativePane.firstElementChild, nativeLabel);
    assert.equal(tabs.shadowRoot.activeElement, tabs.tabBarRef.ref);
    const panel = tabs.shadowRoot.getElementById(tabs.tabBarRef.ref.getAttribute("aria-controls"));
    assert(!panel.hidden);
    assert.equal(panel.getAttribute("aria-labelledby"), tabs.tabBarRef.ref.id);
  } finally {
    root.remove();
  }
}
