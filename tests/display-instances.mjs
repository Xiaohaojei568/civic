export async function testDisplay(assert) {
  const root = document.createElement("section");
  document.body.append(root);
  const mount = (name, attrs = {}, content = "") => {
    const el = document.createElement("csdn-" + name);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    el.innerHTML = content;
    root.append(el);
    return el;
  };
  try {
    const originalMedia = window.matchMedia;
    try {
      window.matchMedia = query => ({ matches: query.includes("992px") });
      const col = mount("col", { md: JSON.stringify({ span: 12, offset: 6, push: 3 }) });
      assert.equal(col.style.getPropertyValue("--csdn-col-span"), "50%");
      assert.equal(col.style.marginInlineStart, "25%");
      assert.equal(col.style.insetInlineStart, "12.5%");
      col.setAttribute("md", "0");
      assert.ok(col.hasAttribute("data-zero"));
    } finally {
      window.matchMedia = originalMedia;
    }
    const text = mount("text", { truncated: "" }, "完整标题");
    const line = text.shadowRoot.querySelector(".text");
    Object.defineProperties(line, { offsetWidth: { value: 50 }, scrollWidth: { get: () => text.textContent.length * 16 } });
    await Promise.resolve();
    assert.equal(line.title, "完整标题");
    text.textContent = "短";
    await Promise.resolve();
    assert.equal(line.hasAttribute("title"), false);
    assert.equal(mount("link").shadowRoot.querySelector("a").hasAttribute("href"), false);
    const config = mount("config-provider");
    config.button = { type: "primary", round: true, autoInsertSpace: true };
    config.valueOnClear = () => 0;
    config.emptyValues = [0];
    config.innerHTML = '<csdn-config-provider><csdn-button>提交</csdn-button><csdn-select></csdn-select></csdn-config-provider>';
    const nested = config.firstElementChild;
    nested.button = { round: false, plain: true };
    const button = nested.querySelector("csdn-button");
    assert.equal(button.type, "primary");
    assert.equal(button.shouldAddSpace, true);
    assert.equal(button.ref.classList.contains("is-round"), false);
    assert.equal(button.ref.classList.contains("is-plain"), true);
    config.link = { type: "success" };
    const link = document.createElement("csdn-link");
    nested.append(link);
    assert.equal(link.shadowRoot.querySelector("a").dataset.tone, "success");
    const selector = nested.querySelector("csdn-select");
    selector.clearCheckedNodes();
    assert.equal(selector.value, 0);
    assert.deepEqual(selector.emptyValues, [0]);
    config.button = { type: "success" };
    assert.equal(button.type, "success");
    assert.equal(button.shouldAddSpace, false);
    const group = mount("avatar-group", { size: "32", "collapse-avatars": "" },
      "<csdn-avatar>A</csdn-avatar><csdn-avatar>B</csdn-avatar>");
    assert.equal(group.children[0].shadowRoot.querySelector(".avatar").style.width, "32px");
    assert.equal(group.children[1].hasAttribute("data-collapsed"), true);
    group.shadowRoot.querySelector("button").click();
    assert.equal(group.children[1].hasAttribute("data-collapsed"), false);
    const tipGroup = mount("avatar-group", {
      "collapse-avatars": "", "collapse-avatars-tooltip": "", effect: "dark",
      placement: "bottom-start", "popper-class": "my-tooltip", "popper-style": '{"padding":"9px"}',
    }, "<csdn-avatar>甲</csdn-avatar><csdn-avatar>乙</csdn-avatar><csdn-avatar>丙</csdn-avatar>");
    const more = tipGroup.shadowRoot.querySelector(".overflow");
    more.dispatchEvent(new window.MouseEvent("mouseenter"));
    const popup = tipGroup.shadowRoot.querySelector(".my-tooltip");
    assert.equal(popup.getAttribute("data-effect"), "dark");
    assert.equal(popup.getAttribute("data-side"), "bottom");
    assert.equal(popup.style.padding, "9px");
    assert.equal(popup.querySelector("slot").assignedElements().length, 2);
    document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape" }));
    assert.equal(tipGroup.shadowRoot.querySelector(".my-tooltip"), null);
    assert.equal(tipGroup.children[1].slot, "");
    more.focus();
    assert.ok(tipGroup.shadowRoot.querySelector(".my-tooltip"));
    more.click();
    assert.equal(tipGroup.shadowRoot.querySelector(".my-tooltip"), null);

    const portal = () => document.body.querySelector(":scope > [data-csdn-image-preview]");
    const photo = mount("image", { src: "a.jpg", "preview-src-list": '["a.jpg","b.jpg"]',
      "preview-teleported": "" }, '<span slot="progress">预览</span><span slot="error">错误</span>');
    const customProgress = photo.firstElementChild;
    photo.showPreview();
    assert.equal(portal().shadowRoot.querySelector("dialog").open, true);
    assert.equal(photo.shadowRoot.querySelector("dialog"), null);
    assert.equal(portal().firstElementChild, customProgress);
    photo.setActiveItem(1);
    assert.equal(portal().shadowRoot.querySelector("img").getAttribute("src"), "b.jpg");
    photo.removeAttribute("preview-teleported");
    assert.equal(photo.shadowRoot.querySelector("dialog").open, true);
    assert.equal(portal(), null);
    assert.equal(photo.firstElementChild, customProgress);
    photo.previewTeleported = true;
    assert.ok(portal().shadowRoot.querySelector("dialog").open);
    photo.close();
    assert.equal(portal(), null);
    assert.equal(photo.firstElementChild, customProgress);
    const detached = mount("image-viewer", { "url-list": '["a.jpg"]', teleported: "" });
    assert.equal(portal().shadowRoot.querySelector("dialog").open, true);
    detached.remove();
    assert.equal(portal(), null);
    const viewer = mount("image-viewer", { "url-list": '["a.jpg","b.jpg"]', "show-progress": "" });
    const modal = viewer.shadowRoot.querySelector("dialog");
    assert.equal(modal.open, true);
    modal.querySelector('[aria-label="下一张"]').click();
    assert.equal(modal.querySelector("img").getAttribute("src"), "b.jpg");
    modal.querySelector('[aria-label="向右旋转"]').click();
    assert.match(modal.querySelector("img").style.transform, /rotate\(90deg\)/);
    viewer.close();
    assert.equal(viewer.shadowRoot.querySelector("dialog"), null);
    const badge = mount("badge", { value: "0", "show-zero": "false", offset: "[10,8]" });
    assert.equal(badge.shadowRoot.querySelector("sup"), null);
    badge.value = 1;
    assert.equal(badge.shadowRoot.querySelector("sup").style.right, "-10px");
    const tag = mount("check-tag");
    tag.shadowRoot.querySelector("button").click();
    assert.equal(tag.checked, true);
    tag.disabled = true;
    tag.shadowRoot.querySelector("button").click();
    assert.equal(tag.checked, true);
    const stat = mount("statistic", { value: "24", "value-style": '{"fontSize":"20px"}' });
    stat.formatter = n => n + " 人";
    assert.equal(stat.displayValue, "24 人");
    assert.equal(stat.shadowRoot.querySelector(".stat").style.fontSize, "20px");
    const countdown = mount("countdown", { value: "0" });
    let finished = 0;
    countdown.addEventListener("finish", () => finished++);
    countdown.value = Date.now() - 1;
    assert.equal(countdown.displayValue, "00:00:00");
    assert.equal(finished, 1);
    const skeleton = mount("skeleton", { count: "3" });
    assert.equal(skeleton.shadowRoot.querySelectorAll(".skeleton").length, 3);
    skeleton.setAttribute("loading", "false");
    assert.equal(skeleton.shadowRoot.querySelector(".skeleton"), null);
    const avatar = mount("avatar", { src: "failed.svg", icon: "user" }, "甲");
    let imageError;
    avatar.addEventListener("error", e => {
      e.stopPropagation();
      imageError = e.detail;
    });
    const failure = new Event("error");
    avatar.shadowRoot.querySelector("img").dispatchEvent(failure);
    assert.equal(imageError, failure);
    assert.equal(avatar.shadowRoot.querySelector("slot"), null);
    avatar.setAttribute("src-set", "retry.svg 2x");
    assert.ok(avatar.shadowRoot.querySelector("img"));
    const card = mount("card", { header: "标题" }, '<b slot="header">自定义标题</b>');
    card.bodyStyle = [{ padding: "6px" }, "margin:4px", { padding: "12px" }];
    assert.equal(card.shadowRoot.querySelector("main").style.padding, "12px");
    assert.equal(card.shadowRoot.querySelector("main").style.margin, "4px");
    assert.equal(card.shadowRoot.querySelector("header slot").assignedElements()[0], card.firstElementChild);
    const desc = mount("descriptions", { border: "" }, '<csdn-descriptions-item span="2" label="姓名">张华</csdn-descriptions-item>');
    assert.equal(desc.firstElementChild.style.getPropertyValue("--span"), "2");
    assert.equal(desc.firstElementChild.style.getPropertyValue("--filled-span"), "3");
    desc.insertAdjacentHTML("beforeend", "<csdn-descriptions-item>B</csdn-descriptions-item><csdn-descriptions-item>C</csdn-descriptions-item>");
    await Promise.resolve();
    const spans = () => [...desc.children].map(item => item.style.getPropertyValue("--filled-span"));
    assert.deepEqual(spans(), ["2", "1", "3"]);
    desc.firstElementChild.setAttribute("rowspan", "2");
    assert.deepEqual(spans(), ["2", "1", "1"]);
    desc.setAttribute("column", "4");
    assert.deepEqual(spans(), ["2", "1", "1"]);
    desc.children[1].remove();
    await Promise.resolve();
    assert.deepEqual(spans(), ["2", "2"]);
    const gaps = mount("descriptions", { column: 4 },
      '<csdn-descriptions-item>A</csdn-descriptions-item><csdn-descriptions-item rowspan="2">B</csdn-descriptions-item>' +
      '<csdn-descriptions-item span="2">C</csdn-descriptions-item><csdn-descriptions-item span="2">D</csdn-descriptions-item>' +
      '<csdn-descriptions-item>E</csdn-descriptions-item>');
    assert.deepEqual([...gaps.children].map(item => item.style.getPropertyValue("--filled-span")), ["1", "1", "2", "1", "2"]);
    const empty = mount("empty", { image: "state.svg" });
    assert.equal(empty.shadowRoot.querySelector("img").getAttribute("src"), "state.svg");
    empty.innerHTML = '<b slot="image">插图</b>';
    assert.equal(empty.shadowRoot.querySelector('[name="image"]'), null);
    empty.removeAttribute("image");
    empty.setAttribute("image-size", "90");
    assert.equal(empty.shadowRoot.querySelector(".empty-image").style.width, "90px");
    assert.equal(empty.shadowRoot.querySelector('[name="image"]').assignedElements()[0], empty.firstElementChild);
    const result = mount("result", {}, '<b slot="extra">重试</b>');
    assert.match(result.shadowRoot.querySelector("b").style.background, /color-info/);
    assert.equal(result.shadowRoot.querySelector('[name="extra"]').assignedElements()[0], result.firstElementChild);
    const item = mount("timeline-item", { "hide-timestamp": "", timestamp: "12:00" }, '<i slot="dot">①</i>');
    assert.equal(item.shadowRoot.querySelector('[name="dot"]').assignedElements()[0], item.firstElementChild);
    assert.equal(item.shadowRoot.querySelector("small"), null);
    const space = mount("space", { size: "[9,12]", spacer: "/", fill: "" }, "<b>A</b><b>B</b>");
    assert.equal(space.shadowRoot.querySelector(".flex").style.gap, "12px 9px");
    assert.equal(space.shadowRoot.querySelector(".csdn-space__spacer").textContent, "/");
    space.removeAttribute("spacer");
    assert.equal(space.firstElementChild.slot, "");
    const stack = mount("space", { size: "large", direction: "vertical" });
    assert.equal(stack.shadowRoot.querySelector(".flex").style.gap, "16px 0px");
    const container = mount("container", { direction: "horizontal" }, "<csdn-header></csdn-header>");
    assert.equal(container.hasAttribute("vertical"), false);
    container.removeAttribute("direction");
    assert.ok(container.hasAttribute("vertical"));
    const watermark = mount("watermark", { gap: "[48,20]", content: '["内部","草稿"]', font: '{"fontSize":"18px"}' }, "<b>原始内容</b>");
    const stamp = () => watermark.shadowRoot.querySelector(".mark span");
    const original = watermark.firstElementChild;
    assert.equal(stamp().style.fontSize, "18px");
    assert.ok(stamp().style.transform.includes("translate(24px, 10px)"));
    await Promise.resolve();
    watermark.shadowRoot.querySelector(".mark").remove();
    await Promise.resolve();
    assert.equal(stamp().textContent, "内部\n草稿");
    assert.equal(watermark.firstElementChild, original);
    const scroll = mount("scrollbar", { always: "", mask: "", "wrap-style": '[{"padding":"4px"}]' });
    assert.equal(scroll.wrapRef.style.padding, "4px");
    Object.defineProperties(scroll.wrapRef, {
      clientHeight: { value: 100 }, scrollHeight: { value: 300 },
    });
    let end;
    scroll.addEventListener("end-reached", event => { end = event.detail; });
    scroll.setScrollTop(200);
    scroll.handleScroll();
    assert.equal(end, "bottom");
    assert.equal(scroll.wrapRef.hasAttribute("data-top"), true);
    assert.equal(scroll.shadowRoot.querySelector(".track.y").hidden, false);
    const panel = document.createElement("aside");
    root.append(panel);
    Object.defineProperties(panel, {
      clientHeight: { value: 100 }, scrollHeight: { value: 300 },
    });
    scroll.scrollTarget = panel;
    await Promise.resolve();
    assert.equal(scroll.wrapRef, panel);
    assert.equal(scroll.shadowRoot.querySelector(".scroll"), null);
    const positions = [];
    scroll.addEventListener("scroll", event => positions.push(event.detail.scrollTop));
    scroll.setScrollTop(120);
    panel.dispatchEvent(new document.defaultView.Event("scroll"));
    assert.equal(panel.scrollTop, 120);
    assert.equal(panel.hasAttribute("data-top"), false);
    assert.deepEqual(positions, [120]);
    scroll.scrollTarget = null;
    await Promise.resolve();
    assert.equal(scroll.wrapRef, scroll.shadowRoot.querySelector(".scroll"));
    panel.dispatchEvent(new document.defaultView.Event("scroll"));
    assert.deepEqual(positions, [120]);
    const splitter = mount("splitter", {}, '<csdn-splitter-panel max="51%" collapsible></csdn-splitter-panel><csdn-splitter-panel></csdn-splitter-panel>');
    for (const child of splitter.children) {
      Object.defineProperty(child, "offsetWidth", { value: 100 });
    }
    const bar = splitter.shadowRoot.querySelector(".bar");
    const key = () => bar.dispatchEvent(new document.defaultView.KeyboardEvent("keydown", { key: "ArrowRight" }));
    const updates = [];
    splitter.firstElementChild.addEventListener("update:size", event => updates.push(event.detail));
    key();
    assert.deepEqual(updates, [102]);
    splitter.lastElementChild.setAttribute("resizable", "false");
    key();
    assert.deepEqual(updates, [102]);
    bar.querySelector("button").click();
    assert.deepEqual(updates, [102, 0]);
  } finally {
    root.remove();
  }
}
