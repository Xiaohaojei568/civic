export async function testDisplay(assert) {
  const root = document.createElement("section");
  document.body.append(root);
  const mount = (name, attrs = {}, content = "") => {
    const el = document.createElement("cv-" + name);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    el.innerHTML = content;
    root.append(el);
    return el;
  };
  try {
    const config = mount("config-provider");
    config.button = { type: "primary", round: true, autoInsertSpace: true };
    config.valueOnClear = () => 0;
    config.emptyValues = [0];
    config.innerHTML = '<cv-config-provider><cv-button>提交</cv-button><cv-select></cv-select></cv-config-provider>';
    const nested = config.firstElementChild;
    nested.button = { round: false, plain: true };
    const button = nested.querySelector("cv-button");
    assert.equal(button.type, "primary");
    assert.equal(button.shouldAddSpace, true);
    assert.equal(button.ref.classList.contains("is-round"), false);
    assert.equal(button.ref.classList.contains("is-plain"), true);
    const selector = nested.querySelector("cv-select");
    selector.clearCheckedNodes();
    assert.equal(selector.value, 0);
    assert.deepEqual(selector.emptyValues, [0]);
    config.button = { type: "success" };
    assert.equal(button.type, "success");
    assert.equal(button.shouldAddSpace, false);
    const group = mount("avatar-group", { size: "32", "collapse-avatars": "" },
      "<cv-avatar>A</cv-avatar><cv-avatar>B</cv-avatar>");
    assert.equal(group.children[0].shadowRoot.querySelector(".avatar").style.width, "32px");
    assert.equal(group.children[1].hasAttribute("data-collapsed"), true);
    group.shadowRoot.querySelector("button").click();
    assert.equal(group.children[1].hasAttribute("data-collapsed"), false);
    const tipGroup = mount("avatar-group", {
      "collapse-avatars": "", "collapse-avatars-tooltip": "", effect: "dark",
      placement: "bottom-start", "popper-class": "my-tooltip", "popper-style": '{"padding":"9px"}',
    }, "<cv-avatar>甲</cv-avatar><cv-avatar>乙</cv-avatar><cv-avatar>丙</cv-avatar>");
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

    const portal = () => document.body.querySelector(":scope > [data-cv-image-preview]");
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
    const desc = mount("descriptions", { border: "" }, '<cv-descriptions-item span="2" label="姓名">张华</cv-descriptions-item>');
    assert.equal(desc.firstElementChild.style.getPropertyValue("--span"), "2");
    const empty = mount("empty", { image: "state.svg" });
    assert.equal(empty.shadowRoot.querySelector("img").getAttribute("src"), "state.svg");
    const item = mount("timeline-item", { "hide-timestamp": "", timestamp: "12:00" });
    assert.equal(item.shadowRoot.querySelector("small"), null);
    const space = mount("space", { size: "[9,12]", spacer: "/", fill: "" }, "<b>A</b><b>B</b>");
    assert.equal(space.shadowRoot.querySelector(".flex").style.gap, "12px 9px");
    assert.equal(space.shadowRoot.querySelector(".cv-space__spacer").textContent, "/");
    space.removeAttribute("spacer");
    assert.equal(space.firstElementChild.slot, "");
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
    const splitter = mount("splitter", {}, '<cv-splitter-panel max="51%" collapsible></cv-splitter-panel><cv-splitter-panel></cv-splitter-panel>');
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
