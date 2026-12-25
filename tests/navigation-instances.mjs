export async function testNavigation(assert) {
  const root = document.createElement("section");
  root.innerHTML = `
    <cv-menu default-active="two" unique-opened>
      <cv-menu-item index="a" title="一组" expand-close-icon="plus" expand-open-icon="minus">
        <i slot="icon">★</i>
        <cv-menu-item index="one" route="/first">项目一</cv-menu-item>
      </cv-menu-item>
      <cv-menu-item index="b" title="二组">
        <cv-menu-item index="two" replace>项目二</cv-menu-item>
        <cv-menu-item index="three" disabled>项目三</cv-menu-item>
      </cv-menu-item>
    </cv-menu>
    <cv-dropdown split-button label="操作">
      <i slot="icon">文件</i><i slot="arrow">菜单</i>
      <cv-dropdown-item command="copy" icon="copy"><i slot="icon">★</i>复制</cv-dropdown-item>
      <cv-dropdown-item command="delete" disabled>删除</cv-dropdown-item>
    </cv-dropdown>
    <cv-steps active="1" process-status="error" finish-status="finish">
      <cv-step title="起始"><i slot="icon">★</i><em slot="title">拟稿</em><button slot="description">详情</button></cv-step>
      <cv-step title="审批"></cv-step>
      <cv-step title="完成"></cv-step>
    </cv-steps>
    <cv-page-header><span slot="title">上一步</span><span slot="content">设置</span></cv-page-header>
    <section id="scroll-nav"><div id="target-nav">目标位置</div></section>
    <cv-anchor container="#scroll-nav" duration="0"><cv-anchor-link href="#target-nav" title="目标"></cv-anchor-link></cv-anchor>`;
  document.body.append(root);
  const get = name => root.querySelector("cv-" + name);
  try {
    const menu = get("menu"), [first, second] = menu.shadowRoot.querySelectorAll("details");
    assert.equal(menu.value, "two");
    menu.open("a");
    assert.ok(first.open);
    menu.open("b");
    assert.ok(second.open && !first.open);
    menu.close("b");
    assert.ok(!second.open);
    first.querySelector("summary").click();
    first.querySelector("button").click();
    assert.equal(menu.value, "one");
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
    let active;
    steps.addEventListener("change", e => { active = e.detail; });
    steps.setAttribute("active", "2");
    assert.equal(active, 2);
    assert.ok(steps.shadowRoot.querySelector("li.error").textContent.includes("完成"));
    const header = get("page-header");
    assert.equal(header.shadowRoot.querySelector('slot[name="title"]').assignedElements()[0].textContent, "上一步");
    let back = false;
    header.addEventListener("back", () => { back = true; });
    header.shadowRoot.querySelector("button").click();
    assert.equal(back, true);
    const anchor = get("anchor");
    anchor.scrollTo("#target-nav");
    assert.equal(anchor.value, "#target-nav");
  } finally {
    root.remove();
  }
}
