export async function testModals(assert) {
  const fixture = document.createElement("div");
  fixture.innerHTML = '<button>打开</button><div id="panel-parent"></div>';
  const trigger = fixture.firstElementChild;
  const portal = fixture.lastElementChild;
  document.body.append(fixture);
  const overflow = document.body.style.overflow;
  const tick = () => new Promise(resolve => window.setTimeout(resolve, 0));
  const mount = (name, attributes = {}) => {
    const el = document.createElement("cv-" + name);
    for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
    fixture.append(el);
    // jsdom 没有原生顶层窗口，测试只模拟它的 open 状态。
    const native = el.dialog;
    native.show ??= () => { native.open = true; };
    native.showModal ??= () => { native.open = true; };
    native.close ??= () => { native.open = false; };
    native.getBoundingClientRect = () => ({
      left: 100, top: 100, width: 300, height: 200, right: 400, bottom: 300,
    });
    return el;
  };
  const drag = (node, x, y) => {
    for (const type of ["pointerdown", "pointermove", "pointerup"]) {
      node.dispatchEvent(new window.MouseEvent(type, {
        clientX: type === "pointerdown" ? 0 : x,
        clientY: type === "pointerdown" ? 0 : y,
        bubbles: true, cancelable: true,
      }));
    }
  };
  try {
    const dialog = mount("dialog", { "destroy-on-close": "", draggable: "", title: "测试" });
    dialog.appendTo = portal;
    dialog.innerHTML = '<b slot="header">编辑</b><input autofocus><button slot="footer">保存</button>';
    const events = [];
    for (const name of ["open", "open-auto-focus", "opened", "close", "close-auto-focus", "closed"])
      dialog.addEventListener(name, e => { if (e.target === dialog) events.push(name); });
    trigger.focus();
    dialog.show();
    await tick();
    assert.equal(dialog.parentElement, portal);
    assert.equal(document.activeElement, dialog.querySelector("input"));
    assert.deepEqual(events, ["open", "open-auto-focus", "opened"]);
    assert.equal(dialog.dialog.querySelector('slot[name="header"]').assignedElements()[0].textContent, "编辑");
    assert.equal(dialog.dialog.querySelector('slot[name="footer"]').assignedElements()[0].textContent, "保存");
    const header = dialog.dialog.querySelector("header");
    drag(header, -300, 14);
    assert.equal(dialog.dialog.style.translate, "-100px 14px");
    dialog.resetPosition();
    assert(!dialog.dialog.style.translate);
    dialog.setAttribute("fullscreen", "");
    drag(header, -30, 10);
    assert(!dialog.dialog.style.translate);
    const drawer = mount("drawer", { size: "300", "with-header": "false" });
    drawer.resizable = { minSize: 100, maxSize: "50%" };
    drawer.show();
    await tick();
    assert.equal(drawer.dialog.querySelector("header"), null);
    const resize = drawer.dialog.querySelector(".resize");
    const sizes = [];
    for (const name of ["resize-start", "resize", "resize-end"])
      drawer.addEventListener(name, e => sizes.push([name, e.detail, e.sourceEvent.type]));
    drag(resize, -1000, 0);
    assert.deepEqual(sizes, [
      ["resize-start", 300, "pointerdown"],
      ["resize", innerWidth / 2, "pointermove"],
      ["resize-end", innerWidth / 2, "pointerup"],
    ]);
    drawer.setAttribute("direction", "btt");
    drag(resize, 0, 500);
    assert.equal(drawer.dialog.style.getPropertyValue("--width"), "100px");
    resize.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowUp" }));
    assert.equal(drawer.dialog.style.getPropertyValue("--width"), "110px");
    drawer.close();
    await tick();
    assert.equal(document.body.style.overflow, "hidden");
    let finish;
    dialog.beforeClose = done => { finish = done; };
    dialog.handleClose();
    finish(true);
    finish();
    assert(dialog.open);
    dialog.handleClose();
    const stale = finish;
    dialog.handleClose();
    stale();
    assert(dialog.open);
    finish();
    await tick();
    assert.equal(dialog.dialog.querySelector(".sheet"), null);
    assert.equal(document.activeElement, trigger);
    assert.equal(dialog.parentElement, fixture);
    assert.deepEqual(events.slice(3), ["close", "close-auto-focus", "closed"]);
    assert.equal(document.body.style.overflow, overflow);
    dialog.beforeClose = undefined;
    dialog.show();
    await tick();
    assert(dialog.dialog.querySelector(".sheet"));
    dialog.setAttribute("close-on-press-escape", "false");
    dialog.dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    assert(dialog.open);
    dialog.removeAttribute("close-on-press-escape");
    dialog.dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    await tick();
    assert(!dialog.open);
    const delayed = mount("dialog", { "open-delay": "10" });
    delayed.show();
    await tick();
    assert(!delayed.dialog.open);
    delayed.handleClose();
    await new Promise(resolve => window.setTimeout(resolve, 15));
    assert(!delayed.dialog.open);
    delayed.removeAttribute("open-delay");
    delayed.setAttribute("close-delay", "10");
    delayed.show();
    await tick();
    delayed.close();
    await tick();
    delayed.show();
    await new Promise(resolve => window.setTimeout(resolve, 15));
    assert(delayed.dialog.open);
    delayed.remove();
    assert.equal(document.body.style.overflow, overflow);
    for (const name of ["popover", "tooltip", "popconfirm"]) {
      const floating = document.createElement("cv-" + name);
      floating.innerHTML = '<button slot="reference">查看</button><input slot="content" value="保留">';
      const reference = floating.firstElementChild;
      const field = floating.lastElementChild;
      floating.setAttribute("transition", "none");
      floating.setAttribute("trigger", "click");
      floating.appendTo = portal;
      floating.popperStyle = { color: "red" };
      let state, reason;
      floating.addEventListener("show", e => { reason = e.detail; });
      floating.popperOptions = {
        placement: "bottom",
        modifiers: [
          { name: "offset", options: { offset: [0, 23] } },
          { name: "preventOverflow", options: { padding: 12 } },
        ],
        onFirstUpdate: value => { state = value; },
      };
      fixture.append(floating);
      const source = new Event("open");
      floating.onOpen(source);
      assert.equal(reason, source);
      const panel = floating.popperRef;
      assert.equal(panel.getRootNode().host.parentElement, portal);
      assert.equal(state.elements.popper, panel);
      assert.equal(panel.style.top, "23px");
      assert.equal(panel.style.color, "red");
      field.value = "更新";
      field.focus();
      assert(floating.isFocusInsideContent());
      field.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, composed: true }));
      assert(!floating.popupVisible);
      assert.equal(document.activeElement, reference);
      assert.equal(field.parentElement, floating);
      assert.equal(field.value, "更新");
      assert(!portal.childElementCount);
      floating.appendTo = "#panel-parent";
      floating.focusContent();
      assert(floating.isFocusInsideContent());
      floating.setAttribute("teleported", "false");
      await tick();
      assert.equal(floating.contentRef.getRootNode(), floating.shadowRoot);
      assert(!portal.childElementCount);
      floating.removeAttribute("teleported");
      await tick();
      assert.equal(portal.childElementCount, 1);
      floating.remove();
      assert(!portal.childElementCount);
      assert.equal(field.parentElement, floating);
    }
  } finally {
    fixture.remove();
  }
}
