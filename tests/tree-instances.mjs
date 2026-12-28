export async function testTrees(assert) {
  const root = document.createElement("section");
  document.body.append(root);
  function mount(name, attrs = {}) {
    const el = document.createElement("csdn-" + name);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    root.append(el);
    return el;
  }
  const data = [
    { code: 1, title: "研发", items: [
      { code: 11, title: "前端" },
      { code: 12, title: "后端" },
      { code: 13, title: "保留", locked: true },
    ] },
    { code: 2, title: "设计" },
  ];
  const props = { value: "code", label: "title", children: "items", disabled: "locked" };
  try {
    for (const name of ["tree", "tree-v2", "tree-select"]) {
      const tree = mount(name, { "show-checkbox": "", "default-expand-all": "" });
      tree.props = props;
      tree.data = data;
      tree.setCheckedKeys([11]);
      if (name === "tree-select") tree.popupVisible = true;
      const dom = tree.shadowRoot;
      assert.deepEqual(tree.getHalfCheckedKeys(), [1]);
      assert.equal(tree.getHalfCheckedNodes()[0], data[0]);
      assert.equal(dom.querySelector("input[type=checkbox]").indeterminate, true);
      assert.equal(dom.querySelector('input[aria-label="保留"]').disabled, true);
      let change;
      tree.addEventListener("check", event => { change = event.detail; });
      dom.querySelector('input[aria-label="后端"]').click();
      assert.equal(change.checkedKeys.includes(1), true);
      assert.deepEqual(tree.getHalfCheckedKeys(), []);
      assert.deepEqual(tree.getCheckedKeys(true), [11, 12]);
      tree.setChecked(11, false);
      assert.deepEqual(tree.getCheckedKeys(), [12]);
      assert.equal(tree.getNode(12).parent.key, 1);
      tree.setCurrentNode(data[0].items[1]);
      assert.equal(tree.getCurrentKey(), 12);
      assert.equal(tree.getCurrentNode(), data[0].items[1]);
      tree.append({ code: 14, title: "终端" }, 1);
      tree.insertBefore({ code: 15, title: "数据" }, 14);
      tree.insertAfter({ code: 16, title: "测试" }, 14);
      assert.deepEqual(tree.getNode(1).childNodes.map(item => item.key), [11, 12, 13, 15, 14, 16]);
      tree.remove(12);
      assert.equal(tree.getNode(12), undefined);
      assert.equal(tree.getCurrentKey(), null);
      assert.deepEqual(tree.getCheckedKeys(), []);
      tree.updateKeyChildren(1, [{ code: 17, title: "数据平台" }]);
      assert.deepEqual(tree.getNode(17).pathLabels, ["研发", "数据平台"]);
      assert.equal(data[0].items.length, 3);
      tree.filter("平台");
      assert.equal(dom.querySelectorAll("input[type=checkbox]").length, 2);
      tree.filter("");
      tree.setAttribute("check-strictly", "");
      tree.setChecked(1, true);
      assert.deepEqual(tree.getCheckedKeys(), [1]);
      tree.setChecked(1, true, true);
      assert.deepEqual(tree.getCheckedKeys(), [1, 17]);
      tree.removeAttribute("check-strictly");
      if (name !== "tree-select") {
        tree.filterNodeMethod = (query, row) => String(row.code) === query;
        tree.filter("17");
        assert.equal(dom.querySelectorAll(".node").length, 2);
        tree.filter("");
        tree.setExpandedKeys([]);
        assert.equal(dom.querySelectorAll(".node").length, 2);
        tree.expandNode(tree.getNode(1));
        assert.equal(dom.querySelectorAll(".node").length, 3);
        tree.collapseNode(1);
        assert.equal(dom.querySelectorAll(".node").length, 2);
      }
      tree.remove();
      assert.equal(tree.isConnected, false);
    }
    for (const name of ["tree", "tree-v2", "tree-select"]) {
      const tree = mount(name, { "show-checkbox": "", "default-expand-all": "", "highlight-current": "" });
      tree.props = { ...props, class: (row, node) => ({ leaf: node.isLeaf, locked: row.locked }) };
      tree.data = data;
      tree.renderContent = (h, { node, data, store }) =>
        h("strong", { title: data.title }, [store.localName, " ", node.level, " ", node.label]);
      tree.setCurrentKey(11);
      if (name === "tree-select") tree.popupVisible = true;
      const root = tree.shadowRoot;
      assert.equal(root.querySelector(".active.leaf strong").textContent, "csdn-" + name + " 2 前端");
      assert.equal(root.querySelector(".locked [part=checkbox]").disabled, true);
      tree.removeAttribute("highlight-current");
      assert.equal(root.querySelector(".active"), null);
      assert.equal(tree.getCurrentKey(), 11);
      tree.remove();
    }
    const cached = mount("tree-select", { "show-checkbox": "" });
    cached.props = props;
    cached.cacheData = [{ code: 20, title: "缓存名称" }];
    cached.value = [20];
    cached.data = data;
    assert.equal(cached.shadowRoot.querySelector(".fill").textContent, "缓存名称");
    cached.popupVisible = true;
    assert.equal(cached.contentRef.textContent.includes("缓存名称"), false);
    cached.contentRef.querySelector('input[aria-label="设计"]').click();
    assert.equal(cached.getCheckedKeys().includes(20), true);
    cached.data = [...data, { code: 20, title: "新名称" }];
    assert.equal(cached.selectedLabel.includes("新名称"), true);
    cached.remove();

    const deferred = mount("tree", { lazy: "", "show-checkbox": "" });
    const requests = [];
    deferred.load = (node, resolve, reject) => requests.push({ node, resolve, reject });
    await Promise.resolve();
    assert.equal(requests.length, 1);
    assert.equal(requests[0].node.level, 0);
    requests[0].resolve([{ id: 1, label: "研发" }]);
    deferred.expandNode(1);
    assert.equal(requests[1].node.level, 1);
    requests[1].reject();
    deferred.expandNode(1);
    requests[2].resolve([{ id: 2, label: "应用", isLeaf: true }]);
    assert.equal(deferred.getNode(2).parent.key, 1);
    const keydown = key => deferred.shadowRoot.querySelector('[tabindex="0"]').dispatchEvent(
      new window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    keydown("ArrowDown");
    keydown(" ");
    assert.deepEqual(deferred.getCheckedKeys(true), [2]);
    keydown("ArrowLeft");
    assert.equal(deferred.shadowRoot.activeElement.getAttribute("aria-label"), "研发");
    deferred.remove();

    const draggable = mount("tree", { draggable: "true" });
    draggable.data = [{ id: 1, label: "甲" }, { id: 2, label: "乙" }];
    const drag = (index, type) => draggable.shadowRoot.querySelectorAll(".node")[index]
      .dispatchEvent(new window.MouseEvent(type, { bubbles: true, cancelable: true }));
    drag(0, "dragstart");
    draggable.allowDrop = () => false;
    drag(1, "drop");
    assert.equal(draggable.data.length, 2);
    draggable.allowDrop = (source, target, type) => source.key === 1 && target.key === 2 && type === "inner";
    drag(1, "drop");
    assert.equal(draggable.data.length, 1);
    assert.equal(draggable.getNode(1).parent.key, 2);
    draggable.remove();

    const mention = mount("mention", { prefix: '["@", "#"]', whole: "", type: "textarea" });
    mention.options = [{ label: "李云", value: "li" }];
    const typeText = (element, text, caret = text.length) => {
      element.input.value = text;
      element.input.setSelectionRange(caret, caret);
      element.input.dispatchEvent(new window.Event("input", { bubbles: true }));
    };
    typeText(mention, "你好#李再见", 4);
    assert.equal(mention.mentionPrefix, "#");
    mention.tooltip.querySelector(".item").click();
    assert.equal(mention.value, "你好#li 再见");
    assert.equal(mention.input.selectionStart, 6);
    let removed;
    mention.addEventListener("whole-remove", event => { removed = event.detail; });
    const backspace = () => mention.input.dispatchEvent(new window.KeyboardEvent("keydown",
      { key: "Backspace", bubbles: true, cancelable: true }));
    backspace();
    assert.deepEqual(removed, { pattern: "li", prefix: "#" });
    assert.equal(mention.value, "你好再见");
    mention.checkIsWhole = (pattern, prefix) => pattern === "abc" && prefix === "@";
    typeText(mention, "欢迎 @abc ");
    backspace();
    assert.equal(mention.value, "欢迎 ");
    mention.remove();

    const many = Array.from({ length: 500 }, (_, value) => ({ label: "项目" + value, value }));
    const virtual = mount("select-v2", { height: "100", "item-height": "25", "fit-input-width": "280" });
    virtual.options = many;
    virtual.handleOpen();
    const list = virtual.contentRef.querySelector(".virtual");
    assert.equal(list.style.height, "100px");
    assert.equal(list.firstElementChild.style.height, "12500px");
    assert.equal(virtual.contentRef.style.width, "280px");
    list.scrollTop = 2500;
    list.dispatchEvent(new window.Event("scroll"));
    assert.equal(list.querySelectorAll(".item").length < 16, true);
    list.querySelector('[data-index="100"]').click();
    assert.equal(virtual.value, 100);
    virtual.remove();

    const select = mount("select", { multiple: "", "collapse-tags": "" });
    select.options = [{ label: "成员", options: ["甲", "乙"] }];
    select.value = ["甲", "乙"];
    assert.equal(select.shadowRoot.querySelectorAll(".pill").length, 2);
    select.shadowRoot.querySelector('[aria-label="移除甲"]').click();
    assert.deepEqual(select.value, ["乙"]);
    select.remove();

    const longPath = mount("cascader", { "virtual-scroll": "", height: "90", "item-size": "30", filterable: "", debounce: "0" });
    longPath.options = many;
    longPath.handleOpen();
    const column = longPath.contentRef.querySelector(".cascade > div");
    assert.equal(column.querySelectorAll(".item").length, 7);
    column.scrollTop = 3000;
    column.dispatchEvent(new window.Event("scroll"));
    assert.equal(column.textContent.includes("项目100"), true);
    longPath.beforeFilter = text => text !== "x";
    typeText(longPath, "x");
    await Promise.resolve();
    assert.equal(longPath.contentRef.querySelector(".cascade") != null, true);
    typeText(longPath, "项目499");
    await Promise.resolve();
    assert.equal(longPath.contentRef.querySelectorAll(".item").length, 1);
    longPath.remove();

    const asyncPicker = mount("cascader");
    asyncPicker.props = { lazy: true, lazyLoad(node, resolve) {
      resolve([{ value: node.level + 1, label: "层级" + node.level, leaf: node.level === 1 }]);
    } };
    await Promise.resolve();
    asyncPicker.togglePopperVisible(true);
    asyncPicker.contentRef.querySelector(".item").click();
    asyncPicker.contentRef.querySelector(".cascade > div:nth-child(2) .item").click();
    assert.deepEqual(asyncPicker.value, [1, 2]);
    asyncPicker.remove();
    const picker = mount("cascader");
    picker.props = { ...props, multiple: true };
    picker.options = data;
    picker.togglePopperVisible(true);
    picker.contentRef.querySelector("input").click();
    assert.deepEqual(picker.value, [[1, 11], [1, 12]]);
    assert.equal(picker.getCheckedNodes(true)[0].pathLabels.join("/"), "研发/前端");
    picker.clearCheckedNodes();
    assert.deepEqual(picker.value, []);
    picker.props = { ...props, emitPath: false };
    picker.contentRef.querySelector(".item").click();
    picker.contentRef.querySelector(".cascade > div:nth-child(2) .item").click();
    assert.equal(picker.value, 11);
    assert.equal(picker.presentText, "研发 / 前端");
    const input = mount("autocomplete", { "value-key": "name", clearable: "", "highlight-first-item": "" });
    const callbacks = [];
    input.fetchSuggestions = (_, done) => { callbacks.push(done); };
    input.getData("旧");
    input.getData("新");
    callbacks[1]([{ name: "新的" }]);
    callbacks[0]([{ name: "旧的" }]);
    assert.equal(input.suggestions[0].label, "新的");
    assert.equal(input.highlightedIndex, 0);
    input.handleKeyEnter();
    assert.equal(input.value, "新的");
    input.shadowRoot.querySelector('button[aria-label="清空"]').click();
    assert.equal(input.value, "");
  } finally {
    root.remove();
  }
}
