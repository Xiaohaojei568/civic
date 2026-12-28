export async function testModals(assert, ui) {
  const fixture = document.createElement("div");
  fixture.innerHTML = '<button>打开</button><div id="panel-parent"></div>';
  const trigger = fixture.firstElementChild;
  const portal = fixture.lastElementChild;
  document.body.append(fixture);
  const overflow = document.body.style.overflow;
  const tick = () => new Promise(resolve => window.setTimeout(resolve, 0));
  const mount = (name, attributes = {}) => {
    const el = document.createElement("csdn-" + name);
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
    const escape = (target = document, options = {}) => {
      const event = new window.KeyboardEvent("keydown", {
        key: "Escape", bubbles: true, composed: true, cancelable: true, ...options,
      });
      target.dispatchEvent(event);
      return event.defaultPrevented;
    };
    const outer = mount("dialog"), inner = mount("drawer");
    const input = document.createElement("input");
    input.autofocus = true;
    inner.append(input);
    const launch = document.createElement("button");
    outer.append(inner, launch);
    trigger.focus();
    outer.show();
    await tick();
    assert.equal(document.activeElement, launch);
    inner.show();
    await tick();
    assert.equal(document.activeElement, input);
    const help = document.createElement("csdn-popover");
    help.setAttribute("trigger", "click");
    help.innerHTML = '<button slot="reference">帮助</button><input slot="content">';
    inner.append(help);
    help.firstElementChild.focus();
    help.show();
    help.lastElementChild.focus();
    assert(!escape(help.lastElementChild, { isComposing: true }));
    assert(help.popupVisible);
    assert(escape(help.lastElementChild));
    assert(!help.popupVisible && inner.open && outer.open);
    assert.equal(document.activeElement, help.firstElementChild);
    // jsdom 的 showModal 桩只设置 open，补上原生模态边界。外部挂载点不能让内容移到失活区域。
    const native = inner.dialog;
    const matches = native.matches.bind(native);
    native.matches = selector => selector === ":modal" ? native.open : matches(selector);
    const content = help.lastElementChild;
    const local = document.createElement("aside");
    inner.append(local);
    for (const [target, expected] of [[document.body, native], ["#panel-parent", native], [local, local]]) {
      help.appendTo = target;
      help.show();
      const host = help.popperRef.getRootNode().host;
      assert.equal(host.parentElement, expected);
      content.focus();
      assert(help.isFocusInsideContent());
      content.dispatchEvent(new window.MouseEvent("pointerdown", { bubbles: true, composed: true }));
      assert(help.popupVisible);
      assert(escape(content));
      assert(!help.popupVisible && inner.open && outer.open);
      assert.equal(document.activeElement, help.firstElementChild);
      assert.equal(content.parentElement, help);
      assert(!host.isConnected);
    }
    const closable = ui.notify({ message: "操作完成", duration: 0 });
    assert.equal(closable.parentElement, native);
    const leaked = [];
    const record = event => leaked.push(event.type);
    const keys = ["update:modelValue", "close", "visible-change"];
    for (const name of keys) inner.addEventListener(name, record);
    closable.surface.querySelector("button").click();
    for (const name of keys) inner.removeEventListener(name, record);
    assert.deepEqual(leaked, []);
    assert(!closable.isConnected && inner.open && outer.open);
    inner.setAttribute("close-on-press-escape", "false");
    assert(escape(input));
    assert(inner.open && outer.open);
    inner.removeAttribute("close-on-press-escape");
    assert(escape(input));
    await tick();
    assert(!inner.open && outer.open);
    assert.equal(document.activeElement, launch);
    const choice = document.createElement("csdn-select");
    choice.options = [{ label: "同步", value: "sync" }];
    outer.append(choice);
    const info = ui.message({ message: "已添加", duration: 0 });
    const updated = ui.notify({ message: "已更新", duration: 0 });
    choice.handleOpen();
    assert(choice.popupVisible);
    escape(choice.shadowRoot.querySelector('[role="combobox"]'));
    assert(!choice.popupVisible && outer.open);
    choice.handleOpen();
    // 宿主自身收到 Escape 时也只能关闭下拉框，不能联动关闭外层。
    escape(choice);
    assert(!choice.popupVisible && outer.open);
    assert(updated.isConnected && info.isConnected);
    // 自定义按键处理器已经关闭顶层时，底层应保留。
    launch.addEventListener("keydown", () => updated.close(), { once: true });
    escape(launch);
    assert(!updated.isConnected && info.isConnected && outer.open);
    escape(launch);
    assert(!info.isConnected && outer.open);
    assert(escape(launch));
    await tick();
    assert(!outer.open);
    assert.equal(document.activeElement, trigger);
    // 服务式提示不应随框架弹窗销毁，手动关闭弹窗后消息移回原来的挂载点。
    fixture.append(inner);
    inner.show();
    await tick();
    const persistent = ui.message({ message: "继续编辑", duration: 0, appendTo: portal });
    assert.equal(persistent.parentElement, native);
    inner.close();
    await tick();
    assert.equal(persistent.parentElement, portal);
    assert(persistent.popupVisible);
    persistent.close();
    delete native.matches;
    const early = document.createElement("csdn-popconfirm");
    const late = document.createElement("csdn-popconfirm");
    fixture.append(early, late);
    // 以与挂载顺序相反的顺序展开。一次外部点击只收起最近展开的一层。
    late.show();
    early.show();
    document.body.dispatchEvent(new window.MouseEvent("pointerdown", { bubbles: true }));
    assert(!early.popupVisible && late.popupVisible);
    escape();
    assert(!late.popupVisible);
    const pending = mount("dialog");
    let complete, fail, attempts = 0, failures = [];
    pending.addEventListener("close-error", event => failures.push(event.detail));
    pending.beforeClose = done => new Promise((resolve, reject) => {
      attempts++;
      complete = () => { done(); resolve(); };
      fail = reject;
    });
    pending.show();
    await tick();
    pending.close();
    pending.close();
    escape();
    assert.equal(attempts, 1);
    const rejected = complete;
    fail("未保存");
    await tick();
    rejected();
    assert.deepEqual(failures, ["未保存"]);
    assert(pending.open);
    pending.close();
    const disposed = complete;
    pending.remove();
    fixture.append(pending);
    await tick();
    disposed();
    await tick();
    assert(pending.open && pending.dialog.open);
    pending.close();
    complete();
    await tick();
    assert(!pending.open);
    assert.equal(attempts, 3);
    assert.equal(document.body.style.overflow, overflow);
    const provider = document.createElement("csdn-config-provider");
    provider.locale = { name: "custom", csdn: {
      messagebox: { confirm: "继续提交", title: "信息提示" },
    } };
    fixture.append(provider);
    const localized = mount("message-box", { "append-to-body": "" });
    provider.append(localized);
    localized.show();
    await tick();
    assert.equal(localized.parentElement, document.body);
    assert.equal(localized.dialog.getAttribute("aria-label"), "信息提示");
    assert.equal(localized.confirmButtonText, "继续提交");
    provider.locale = { name: "custom", csdn: {
      messagebox: { confirm: "提交变更" }, alert: { close: "收起警告" },
    } };
    await tick();
    assert.equal(localized.dialog.querySelector(".btn.primary").textContent.trim(), "提交变更");
    localized.close();
    await tick();
    assert.equal(localized.parentElement, provider);
    const localizedCard = document.createElement("csdn-popover");
    localizedCard.appendTo = portal;
    localizedCard.innerHTML = '<button slot="reference">说明</button><csdn-alert>请确认</csdn-alert>';
    provider.append(localizedCard);
    localizedCard.show();
    const slottedAlert = portal.querySelector("csdn-alert");
    assert.equal(slottedAlert.shadowRoot.querySelector("button").getAttribute("aria-label"), "收起警告");
    localizedCard.hide();
    localized.show();
    await tick();
    provider.remove();
    await tick();
    assert(!localized.isConnected);
    assert.equal(document.body.style.overflow, overflow);
    for (const tag of ["dialog", "drawer"]) {
      const box = mount(tag);
      let headerScope;
      box.setScopeHandlers({
        header(el, scope) {
          if (!scope) return;
          headerScope = scope;
          const title = document.createElement("strong");
          title.id = scope.titleId;
          title.textContent = "编辑";
          el.replaceChildren(title);
        },
      });
      box.show();
      await tick();
      assert.equal(headerScope.titleClass, "csdn-" + tag + "__title");
      assert.equal(box.dialog.getAttribute("aria-labelledby"), headerScope.titleId);
      assert.equal(box.dialog.getAttribute("aria-describedby"), box.dialog.querySelector("main").id);
      headerScope.close();
      await tick();
      assert(!box.open);
      box.remove();
    }
    const prompt = mount("message-box", { "show-input": "", "input-type": "textarea", "input-value": "备注" });
    prompt.show();
    await tick();
    const area = prompt.dialog.querySelector("textarea");
    area.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    assert.equal(area.value, "备注");
    assert(prompt.open);
    prompt.setAttribute("input-type", "text");
    prompt.confirmButtonDisabled = true;
    prompt.dialog.querySelector("input").dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    assert(prompt.dialog.querySelector(".btn.primary").disabled && prompt.open);
    prompt.confirmButtonDisabled = false;
    const reasons = [];
    prompt.addEventListener("before-close", event => reasons.push(event.detail));
    prompt.dialog.querySelector("header button").click();
    await tick();
    prompt.setAttribute("distinguish-cancel-and-close", "");
    prompt.show();
    await tick();
    prompt.dialog.querySelector("header button").click();
    await tick();
    assert.deepEqual(reasons, ["cancel", "close"]);
    const alert = document.createElement("csdn-alert");
    alert.setAttribute("description", "备用说明");
    alert.textContent = "使用插槽";
    fixture.append(alert);
    assert.equal(alert.shadowRoot.querySelector("slot:not([name])").assignedNodes()[0].textContent, "使用插槽");
    let source;
    alert.addEventListener("close", e => { source = e.detail; });
    alert.shadowRoot.querySelector("button").click();
    assert.equal(source.type, "click");
    assert(!alert.shadowRoot.querySelector("[role=alert]"));
    const loading = ui.loading({ target: fixture, text: "正在读取" });
    const progress = document.createElement("b");
    loading.setText(progress);
    assert.equal(loading.shadowRoot.querySelector(".mask > b"), progress);
    loading.setText("正在保存");
    assert.equal(loading.shadowRoot.querySelector(".mask").textContent.trim(), "正在保存");
    loading.close();
    const topMessage = ui.message({ message: "保存成功", placement: "top", duration: 0 });
    const bottomMessage = ui.message({ message: "保存成功", placement: "bottom", duration: 0 });
    ui.message.closeAllByPlacement("top");
    assert(!topMessage.isConnected && bottomMessage.isConnected);
    bottomMessage.close();
    const distance = item => parseFloat(item.surface.style.getPropertyValue("--distance"));
    const first = ui.message({ message: "保存", duration: 0, offset: 100 });
    Object.defineProperty(first.surface, "offsetHeight", { value: 40 });
    const second = ui.message({ message: "同步", duration: 0, offset: 100 });
    const third = ui.message({ message: "校验", duration: 0, offset: 210 });
    assert.deepEqual([first, second, third].map(distance), [100, 156, 210]);
    first.close();
    assert.deepEqual([second, third].map(distance), [100, 210]);
    ui.message.closeAllByPlacement("top");
    let renders = 0;
    const renderMessage = () => {
      renders++;
      const node = document.createElement("strong");
      node.textContent = "已保存";
      return node;
    };
    const grouped = { message: renderMessage, duration: 0, grouping: true };
    const saved = ui.message.info(grouped);
    assert.equal(ui.message.success(grouped), saved);
    assert.equal(renders, 1);
    assert.equal(saved.getAttribute("type"), "success");
    assert.equal(saved.surface.querySelector("sup").textContent, "2");
    assert.notEqual(ui.message({ ...grouped, placement: "bottom" }), saved);
    ui.message.closeAll();
    const notices = ["top-right", "bottom-left"].map(position =>
      ["甲", "乙", "丙"].map(message => ui.notify({ message, position, offset: 10, duration: 0 })));
    for (const [a, b] of notices) {
      Object.defineProperty(a.surface, "offsetHeight", { value: 50 });
      Object.defineProperty(b.surface, "offsetHeight", { value: 80 });
    }
    ui.notify.updateOffsets();
    assert.deepEqual(notices[0].map(distance), [26, 92, 188]);
    assert.deepEqual(notices[1].map(distance), [26, 42, 58]);
    ui.notify.updateOffsets("bottom-left");
    assert.deepEqual(notices[1].map(distance), [26, 92, 188]);
    notices[1][1].close();
    assert.equal(distance(notices[1][2]), 92);
    ui.notify.closeAll();
    const message = ui.message({ message: "操作完成", duration: 0 });
    const notice = ui.notify({ message: "状态更新", duration: 0 });
    escape();
    assert(!notice.isConnected && message.isConnected);
    escape();
    assert(!message.isConnected);
    const note = ui.notify({ message: "通知", duration: 24 });
    document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Delete" }));
    await new Promise(resolve => window.setTimeout(resolve, 35));
    assert(note.isConnected);
    document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "a" }));
    await new Promise(resolve => window.setTimeout(resolve, 35));
    assert(!note.isConnected);
    // 表格单元格的姓名标签是触发器，默认插槽只应在浮层中显示。
    const table = document.createElement("csdn-table");
    const column = document.createElement("csdn-table-column");
    column.cellRenderer = ({ row }) => {
      const popover = document.createElement("csdn-popover");
      for (const [key, value] of Object.entries({
        effect: "light", trigger: "hover", placement: "top", width: "auto", "hide-after": "10",
      })) popover.setAttribute(key, value);
      popover.innerHTML = '<div></div><div></div><span slot="reference" style="display:contents"><csdn-tag></csdn-tag></span>';
      popover.children[0].textContent = row.name;
      popover.children[1].textContent = row.address;
      popover.querySelector("csdn-tag").textContent = row.name;
      return popover;
    };
    table.append(column);
    table.data = [{ name: "林晓", address: "长地址".repeat(50) }];
    fixture.append(table);
    const nameCard = table.shadowRoot.querySelector("csdn-popover");
    const referenceSlot = nameCard.shadowRoot.querySelector('slot[name="reference"]');
    assert.equal(referenceSlot.assignedElements()[0].textContent, "林晓");
    let top = 200;
    nameCard.getBoundingClientRect = () => ({ top, bottom: top + 26, left: 100, right: 150, width: 50, height: 26 });
    const enter = () => nameCard.dispatchEvent(new window.MouseEvent("mouseenter"));
    const leave = () => nameCard.dispatchEvent(new window.MouseEvent("mouseleave"));
    enter();
    const card = nameCard.popperRef;
    assert(nameCard.popupVisible);
    assert.equal(table.shadowRoot.querySelector("csdn-popover"), nameCard, "浮层自身刷新应保留原单元格");
    assert.equal(card.style.width, "auto");
    assert.equal(card.dataset.side, "top");
    assert.deepEqual(card.querySelector("slot:not([name])").assignedElements().map(el => el.textContent),
      [table.data[0].name, table.data[0].address]);
    const originalTop = parseFloat(card.style.top);
    top -= 30;
    table.shadowRoot.querySelector(".scroll").dispatchEvent(new window.Event("scroll"));
    assert.equal(parseFloat(card.style.top), originalTop - 30);
    leave();
    card.dispatchEvent(new window.MouseEvent("mouseenter"));
    await new Promise(resolve => window.setTimeout(resolve, 15));
    assert(nameCard.popupVisible);
    leave();
    await new Promise(resolve => window.setTimeout(resolve, 15));
    assert(!nameCard.popupVisible);
    nameCard.setAttribute("show-after", "10");
    enter();
    table.remove();
    await new Promise(resolve => window.setTimeout(resolve, 15));
    assert(!nameCard.popupVisible);
    for (const name of ["popover", "tooltip", "popconfirm"]) {
      const floating = document.createElement("csdn-" + name);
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
      if (name !== "popconfirm") {
        floating.controlledVisible = false;
        reference.click();
        assert(!floating.popupVisible);
        floating.controlledVisible = true;
        escape(reference);
        assert(floating.popupVisible);
        reference.click();
        document.body.dispatchEvent(new window.MouseEvent("pointerdown", { bubbles: true }));
        assert(floating.popupVisible);
        floating.disabled = true;
        assert(!floating.popupVisible);
        floating.disabled = false;
        assert(floating.popupVisible);
        floating.controlledVisible = false;
        floating.controlledVisible = undefined;
      } else {
        floating.show();
        assert(floating.popperRef.querySelector(".btn.text"));
        document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape" }));
        assert(!floating.popupVisible);
      }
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
