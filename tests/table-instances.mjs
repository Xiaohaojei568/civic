// 在成品包注册所有元素、创建浏览器文档后运行。
export async function testVueTableColumns(assert, root, ui) {
  const { createApp, nextTick, ref } = await import("vue");
  const { CsdnTable, CsdnTableColumn, CsdnIcon, CsdnButton } = ui;
  const rows = ref([
    { id: 11, date: "2026-05-01", name: "李明", dept: "设计" },
    { id: 22, date: "2026-05-02", name: "陈欣", dept: "研发" },
  ]);
  const clicks = [];
  // 编译真实模板，同时验证两个没有 prop 的列各自收到对应行和插槽。
  const app = createApp({
    components: { CsdnTable, CsdnTableColumn, CsdnIcon, CsdnButton },
    setup: () => ({ rows, choose: (row, index) => clicks.push([row.id, index]) }),
    template: `
      <CsdnTable :data="rows">
        <CsdnTableColumn label="日期" width="180">
          <template #default="scope">
            <div><CsdnIcon name="clock" /><time>{{ scope.row.date }}</time></div>
          </template>
        </CsdnTableColumn>
        <CsdnTableColumn label="人员">
          <CsdnTableColumn prop="name" label="姓名" />
          <CsdnTableColumn prop="dept" label="部门" />
        </CsdnTableColumn>
        <CsdnTableColumn label="操作">
          <template #header="{ column, $index }"><strong>{{ column.label }} {{ $index }}</strong></template>
          <template #default="{ row, $index }">
            <CsdnButton @click.stop="choose(row, $index)">查看{{ row.name }}</CsdnButton>
          </template>
        </CsdnTableColumn>
      </CsdnTable>`,
  });
  app.mount(root);
  try {
    await nextTick();
    const table = root.querySelector("csdn-table").shadowRoot;
    const cells = () => [...table.querySelectorAll("tbody tr")].map(tr =>
      [...tr.cells].map(cell => cell.textContent.trim()));
    const buttons = () => table.querySelectorAll("tbody csdn-button");
    assert.equal(table.querySelector("col").style.width, "180px");
    assert.equal(table.querySelector('th[colspan="2"]').textContent.trim(), "人员");
    assert.equal(table.querySelector("th strong").textContent, "操作 3");
    assert.equal(table.querySelectorAll("td:first-child csdn-icon").length, 2);
    assert.deepEqual(cells(), [
      ["2026-05-01", "李明", "设计", "查看李明"],
      ["2026-05-02", "陈欣", "研发", "查看陈欣"],
    ]);
    buttons()[1].shadowRoot.querySelector("button").click();
    rows.value[0].date = "2026-06-12";
    await nextTick();
    assert.equal(table.querySelector("time").textContent, "2026-06-12");
    rows.value = [{ id: 33, date: "2026-07-09", name: "吴林", dept: "运营" }];
    await nextTick();
    assert.deepEqual(cells(), [["2026-07-09", "吴林", "运营", "查看吴林"]]);
    buttons()[0].shadowRoot.querySelector("button").click();
    assert.deepEqual(clicks, [[22, 1], [33, 0]]);
  } finally {
    app.unmount();
  }

  const records = [{ id: 1, name: "周依" }, { id: 2, name: "王一" }];
  const events = {};
  const demo = createApp({
    components: { CsdnTable, CsdnTableColumn },
    setup: () => ({
      records, options: records.map(row => ({ text: row.name, value: row.name })),
      track: (name, ...args) => { events[name] = args; },
    }),
    template: `
      <CsdnTable :data="records" row-key="id" preserve-expanded-content
        :row-expandable="row => row.id === 1"
        @row-click="(...args) => track('row', ...args)" @cell-click="(...args) => track('cell', ...args)"
        @selection-change="(...args) => track('selection', ...args)" @select="(...args) => track('select', ...args)"
        @filter-change="(...args) => track('filter', ...args)" @expand-change="(...args) => track('expand', ...args)">
        <CsdnTableColumn type="selection"/>
        <CsdnTableColumn type="expand">
          <template #expand="{ expanded, expandable }"><b>{{ expandable ? expanded ? '收起' : '展开' : '无' }}</b></template>
          <template #default="{ row }"><input :aria-label="row.name"></template>
        </CsdnTableColumn>
        <CsdnTableColumn property="name" :filters="options" :filter-multiple="false" filter-class-name="filter-by-name">
          <template #filter-icon="{ filterOpened }"><i>{{ filterOpened ? '关闭' : '筛选' }}</i></template>
        </CsdnTableColumn>
      </CsdnTable>`,
  });
  demo.mount(root);
  try {
    await nextTick();
    const table = root.querySelector("csdn-table").shadowRoot;
    const q = selector => table.querySelector(selector);
    const name = q("tbody tr:first-child td:last-child");
    assert.equal(name.textContent.trim(), "周依");
    name.click();
    assert.equal(events.row[0].name, "周依");
    assert.equal(events.row[1].prop, "name");
    assert.equal(events.row[2].type, "click");
    assert.equal(events.cell[2], name);
    assert.equal(events.cell[3], events.row[2]);
    q('tbody input[type="checkbox"]').click();
    assert.equal(events.selection[0][0].id, 1);
    assert.equal(events.select[1].id, 1);
    assert.equal(q(".disclosure:disabled b").textContent, "无");
    q(".disclosure").click();
    await nextTick();
    assert.equal(q(".disclosure b").textContent, "收起");
    assert.equal(events.expand[1][0].name, "周依");
    const editor = q("tr.detail:not([hidden]) input");
    editor.value = "草稿";
    q(".disclosure").click();
    await nextTick();
    assert.equal(q("tr.detail").hidden, true);
    assert.deepEqual(events.expand[1], []);
    q(".disclosure").click();
    await nextTick();
    assert.equal(q("tr.detail input"), editor);
    assert.equal(editor.value, "草稿");
    q(".filter-trigger").click();
    await nextTick();
    assert.equal(q(".filter-trigger i").textContent, "关闭");
    q(".filter-by-name button.filter-option:last-child").click();
    await nextTick();
    assert.deepEqual(events.filter[0], { name: ["王一"] });
    assert.equal(q("tbody tr td:last-child").textContent.trim(), "王一");
    assert.equal(q(".filter-trigger i").textContent, "筛选");
  } finally {
    demo.unmount();
  }
}

export async function testTables(assert) {
  const pager = document.createElement("csdn-pagination");
  pager.setAttribute("total", "600");
  pager.setAttribute("default-page-size", "20");
  pager.setAttribute("default-current-page", "3");
  pager.setAttribute("layout", "prev,pager,next,sizes,jumper,->,slot");
  pager.setAttribute("next-text", "继续");
  pager.innerHTML = "<span>自定义</span>";
  document.body.append(pager);
  try {
    const q = selector => pager.shadowRoot.querySelector(selector);
    const events = [];
    for (const name of ["current-change", "size-change", "prev-click", "next-click"])
      pager.addEventListener(name, event => events.push(name + ":" + event.detail));
    assert.equal(pager.currentPage, 3);
    assert.equal(pager.pageSize, 20);
    const current = () => q('[aria-current="page"]');
    assert.equal(current().textContent.trim(), "3");
    assert(!current().classList.contains("primary"), "普通页码不能继承实心按钮的悬停底色");
    pager.setAttribute("background", "");
    assert.equal(q(".btn.primary"), current());
    pager.setAttribute("background", "false");
    assert(!current().classList.contains("primary"));
    pager.removeAttribute("background");
    assert.equal(q("slot").assignedElements()[0].textContent, "自定义");
    const mount = document.createElement("section");
    mount.id = "size-panel-mount";
    document.body.append(mount);
    try {
      const selector = q("csdn-select");
      pager.setAttribute("append-size-to", "#size-panel-mount");
      assert.equal(selector.appendTo, "#size-panel-mount");
      selector.handleOpen();
      assert.ok(mount.querySelector(".csdn-popup-layer")?.shadowRoot.querySelector("[part=panel]"));
      pager.teleported = false;
      assert.equal(selector.popupVisible, false);
      assert.equal(mount.childElementCount, 0);
      selector.handleOpen();
      assert.ok(selector.shadowRoot.querySelector("[part=panel][data-local]"));
      assert.equal(mount.childElementCount, 0);
      pager.teleported = true;
      pager.appendSizeTo = mount;
      assert.equal(selector.appendTo, mount);
      selector.handleOpen();
      assert.ok(mount.querySelector(".csdn-popup-layer"));
      selector.handleClose();
      assert.equal(mount.childElementCount, 0);
    } finally {
      mount.remove();
    }
    q('[aria-label="继续"]').click();
    assert.equal(current().textContent.trim(), "4");
    assert(!current().classList.contains("primary"));
    q('[aria-label="上一页"]').click();
    assert.deepEqual(events, ["current-change:4", "next-click:4", "current-change:3", "prev-click:3"]);
    q(".skip").click();
    assert.equal(pager.currentPage, 8);
    const jump = q('input[aria-label="跳转页"]');
    jump.value = "200";
    jump.dispatchEvent(new document.defaultView.Event("change"));
    assert.equal(pager.currentPage, 30);
    assert.equal(jump.value, "30");
    q("csdn-select").dispatchEvent(new CustomEvent("change", { detail: 100 }));
    assert.equal(pager.currentPage, 6);
    assert.equal(pager.pageSize, 100);
    assert.deepEqual(events.slice(-2), ["size-change:100", "current-change:6"]);
    pager.disabled = true;
    assert.equal(q("input").disabled, true);
    pager.setAttribute("hide-on-single-page", "");
    pager.setAttribute("page-count", "1");
    assert.equal(q("nav"), null);
  } finally {
    pager.remove();
  }
  for (const tag of ["csdn-table", "csdn-table-v2"]) {
    const host = document.createElement(tag);
    const rows = [
      { id: "g", name: "开发", children: [
        { id: 1, name: "前端", count: 11 },
        { id: 2, name: "后端", count: 9 },
        { id: 3, name: "不参与", count: 3, locked: true },
      ]},
      { id: 4, name: "运营", count: 14 },
    ];
    const names = list => list.map(r => r.name);
    const q = selector => host.shadowRoot.querySelector(selector);
    host.columns = [
      { type: "selection", selectable: row => !row.locked },
      { prop: "name", label: "部门" },
      { prop: "count", label: "人数", sortable: true },
    ];
    host.data = rows;
    document.body.append(host);
    try {
      const [a, b, disabled] = rows[0].children;
      host.toggleRowSelection(a, true, false);
      assert.deepEqual(names(host.getHalfSelectionRows()), ["开发"]);
      assert.equal(q("tbody input").indeterminate, true);
      host.toggleRowSelection(disabled, true, false);
      assert.deepEqual(names(host.getSelectionRows()), ["前端"]);
      host.toggleRowSelection(b, true, false);
      assert.equal(q("tbody input").checked, true);
      assert.deepEqual(host.getHalfSelectionRows(), []);
      host.toggleRowSelection(a, false, false);
      assert.equal(q("tbody input").indeterminate, true);
      host.toggleAllSelection();
      assert.equal(host.getSelectionRows().length, 4);
      assert.equal(q("thead input").checked, true);
      host.toggleAllSelection();
      assert.equal(host.getSelectionRows().length, 0);
      host.toggleRowExpansion(rows[0], true);
      assert.equal(host.shadowRoot.querySelectorAll("tbody tr").length, 5);
      host.setAttribute("filter-text", "前端");
      assert.equal(host.shadowRoot.querySelectorAll("tbody tr").length, 2);
      host.toggleAllSelection();
      assert.deepEqual(names(host.getSelectionRows()), ["前端"]);
      host.clearFilter();
      host.setAttribute("tree-props", '{"checkStrictly":true}');
      host.clearSelection();
      host.toggleRowSelection(rows[0]);
      assert.deepEqual(names(host.getSelectionRows()), ["开发"]);
      host.updateKeyChildren("g", [{ id: 5, name: "新部门", count: 8 }]);
      assert.ok(q("tbody").textContent.includes("新部门"));
      host.clearSelection();
      host.setAttribute("highlight-current-row", "");
      host.setCurrentRow({ id: 5 });
      assert.ok(q("tbody .chosen").textContent.includes("新部门"));
      host.columns = [
        { prop: "name", label: "部门", filters: [{ text: "二部", value: "二部" }] },
        { prop: "count", label: "人数", sortable: true, align: "right" },
      ];
      host.data = [{ id: 1, name: "一部", count: 25 }, { id: 2, name: "二部", count: 4 }];
      host.setAttribute("show-summary", "");
      assert.ok(q("tfoot").textContent.includes("29"));
      host.sort("count");
      assert.ok(q("tbody tr").textContent.includes("二部"));
      host.clearSort();
      assert.ok(q("tbody tr").textContent.includes("一部"));
      q(".filter-trigger").click();
      q(".filter-option input").click();
      assert.equal(host.shadowRoot.querySelectorAll("tbody tr").length, 2);
      q(".filter-apply").click();
      assert.equal(host.shadowRoot.querySelectorAll("tbody tr").length, 1);
      assert.ok(q("tbody tr").textContent.includes("二部"));
      q(".filter-trigger").click();
      q(".filter-reset").click();
      assert.equal(host.shadowRoot.querySelectorAll("tbody tr").length, 2);
      q(".filter-trigger").click();
      q(".filter-option input").click();
      q(".filter-apply").click();
      host.clearFilter(["name"]);
      assert.equal(host.shadowRoot.querySelectorAll("tbody tr").length, 2);
      const overlay = document.createElement("aside");
      overlay.id = "table-filter-test";
      document.body.append(overlay);
      host.setAttribute("append-filter-panel-to", "#table-filter-test");
      q(".filter-trigger").click();
      const panel = overlay.querySelector("[data-csdn-table-filter]").shadowRoot;
      panel.querySelector("input").click();
      panel.querySelector(".filter-apply").click();
      assert.equal(overlay.childElementCount, 0);
      assert.equal(host.shadowRoot.querySelectorAll("tbody tr").length, 1);
      host.removeAttribute("append-filter-panel-to");
      overlay.remove();
      host.clearFilter();
      host.setAttribute("show-overflow-tooltip", "");
      host.setAttribute("tooltip-options", '{"effect":"light","placement":"right"}');
      host.tooltipFormatter = ({ cellValue }) => "名称 " + cellValue;
      const td = q("tbody td");
      td.dispatchEvent(new MouseEvent("mouseenter"));
      assert.equal(q(".overflow-tip"), null);
      Object.defineProperty(td, "scrollWidth", { value: 200 });
      td.dispatchEvent(new MouseEvent("mouseenter"));
      assert.equal(q(".overflow-tip").textContent, "名称 一部");
      assert.equal(q(".overflow-tip").dataset.effect, "light");
      q(".scroll").dispatchEvent(new Event("scroll"));
      assert.equal(q(".overflow-tip"), null);
      host.removeAttribute("show-overflow-tooltip");
      host.tooltipFormatter = undefined;
      host.spanMethod = ({columnIndex}) => [1, columnIndex ? 0 : 2];
      assert.equal(q("tbody td").colSpan, 2);
      assert.equal(q("tbody tr").children.length, 1);
      host.spanMethod = undefined;
      host.removeAttribute("show-summary");
      host.setAttribute("border", "");
      host.columns = [
        { prop: "id", label: "编号", width: 60, resizable: false },
        { label: "资料", children: [
          { prop: "name", label: "名称", width: 130 },
          { prop: "count", label: "人数", width: 70 },
        ] },
      ];
      assert.equal(host.shadowRoot.querySelectorAll("thead tr").length, 2);
      assert.equal(q("thead th").rowSpan, 2);
      assert.equal(q("thead th:nth-child(2)").colSpan, 2);
      assert.equal(q("tbody tr").children.length, 3);
      let resized;
      host.addEventListener("header-dragend", e => { resized = e.detail; });
      const grip = q("[role=separator]");
      grip.dispatchEvent(new document.defaultView.KeyboardEvent("keydown", { key: "ArrowRight" }));
      assert.equal(resized.newWidth, resized.oldWidth + 8);
      assert.equal(host.columns[1].width, resized.newWidth);
      host.setAttribute("lazy", "");
      let complete, requests = 0;
      host.load = (_row, _node, resolve) => { requests++; complete = resolve; };
      const parent = { id: "lazy", name: "未加载", hasChildren: true };
      host.data = [parent];
      host.toggleRowExpansion(parent, true);
      host.toggleRowExpansion(parent, true);
      assert.equal(requests, 1);
      assert.equal(q(".disclosure").getAttribute("aria-busy"), "true");
      complete([{ id: 99, name: "按需子项" }]);
      assert.ok(q("tbody").textContent.includes("按需子项"));
      host.toggleRowExpansion(parent, false);
      host.toggleRowExpansion(parent, true);
      assert.equal(requests, 1);
      const staleParent = { id: "stale", name: "旧数据", hasChildren: true };
      host.data = [staleParent];
      host.toggleRowExpansion(staleParent, true);
      host.data = [{ id: "stale", name: "替换数据" }];
      complete([{ id: 100, name: "过期请求" }]);
      assert.ok(!q("tbody").textContent.includes("过期请求"));
      host.load = async () => [{ id: 101, name: "异步结果" }];
      host.data = [{ id: "promise", name: "异步示例", hasChildren: true }];
      host.toggleRowExpansion(host.data[0], true);
      await Promise.resolve();
      assert.ok(q("tbody").textContent.includes("异步结果"));
      host.removeAttribute("lazy");
      host.removeAttribute("border");
      host.columns = [];
      host.innerHTML = `
        <csdn-table-column type="selection" reserve-selection></csdn-table-column>
        <csdn-table-column label="分组">
          <csdn-table-column label="人员" prop="name"></csdn-table-column>
        </csdn-table-column>`;
      host.querySelector('[prop="name"]').formatter = row => "部门：" + row.name;
      host.data = [{ id: 31, name: "前端" }];
      assert.ok(q("tbody").textContent.includes("部门：前端"));
      host.toggleRowSelection(host.data[0], true);
      host.data = [{ id: 32, name: "运营" }];
      assert.equal(q("tbody input").checked, false);
      assert.deepEqual(names(host.getSelectionRows()), ["前端"]);
      host.toggleRowSelection(host.data[0], true);
      host.data = [{ id: 31, name: "前端组" }];
      assert.equal(q("tbody input").checked, true);
      assert.deepEqual(names(host.getSelectionRows()).sort(), ["前端组", "运营"].sort());
      host.clearSelection();
      assert.equal(host.getSelectionRows().length, 0);
      const date = document.createElement("csdn-table-column");
      date.setAttribute("label", "日期");
      date.cellRenderer = ({ row, $index }) => {
        const time = document.createElement("time");
        time.textContent = row.date + "/" + $index;
        return time;
      };
      date.renderHeader = ({ column, $index }) => column.label + $index;
      host.replaceChildren(date);
      host.data = [{ id: 32, date: "2026-05-12" }];
      assert.equal(q("thead th").textContent.trim(), "日期0");
      assert.equal(q("time").textContent, "2026-05-12/0");
      host.replaceChildren();
      if (tag === "csdn-table") {
        host.columns = [{ prop: "short", width: 91 }, { prop: "long", width: "113px" }];
        assert.equal(q("table").style.width, "100%");
        host.fit = false;
        assert.equal(q("table").style.width, "204px");
        host.columns = [{ prop: "short", width: 91 }, { prop: "long" }];
        assert.equal(q("table").style.width, "auto");
        host.removeAttribute("fit");
        assert.equal(q("table").style.width, "100%");
      }
      if (tag === "csdn-table-v2") {
        let calls = 0;
        host.columns = [{ type: "selection", selectable: () => { calls++; return true; } }, { dataKey: "id" }];
        host.spanMethod = undefined;
        host.data = Array.from({ length: 2000 }, (_, id) => ({ id }));
        const before = calls;
        host.scrollToRow(500);
        q(".scroll").dispatchEvent(new document.defaultView.Event("scroll"));
        assert.equal(calls, before);
        assert.ok(host.shadowRoot.querySelectorAll("tbody tr").length < 25);
        assert.ok(q("tbody").textContent.includes("500"));
        await Promise.resolve();
        host.scrollToTop(0);
        host.setAttribute("height", "200");
        host.setAttribute("header-height", "40");
        host.setAttribute("row-height", "40");
        host.setAttribute("cache", "1");
        host.columns = [
          { key: "description", width: 270 },
          { key: "status", width: 90, fixed: "right" },
          { key: "id", width: 60, fixed: true },
          { key: "code", width: 110, fixed: "left" },
          { key: "action", width: 80, fixed: "right" },
        ];
        const wrap = q(".scroll");
        const cells = () => Array.from(host.shadowRoot.querySelectorAll("tbody tr[aria-rowindex]"));
        const positions = [];
        host.addEventListener("rows-rendered", e => positions.push(e.detail));
        assert.deepEqual(host.columns.map(c => c.key), ["id", "code", "description", "status", "action"]);
        assert.equal(q("table").style.minWidth, "610px");
        assert.equal(cells().length, 5);
        host.scrollTo({ scrollLeft: 95, scrollTop: 400 });
        assert.equal(wrap.scrollLeft, 95);
        assert.equal(wrap.scrollTop, 400);
        assert.equal(cells()[0].getAttribute("aria-rowindex"), "10");
        assert.equal(cells().length, 6);
        await Promise.resolve();
        assert.deepEqual(positions.at(-1), { rowStartIndex: 10, rowStopIndex: 13, rowCacheStart: 9, rowCacheEnd: 14 });
        host.scrollToRow(12, "auto");
        assert.equal(wrap.scrollTop, 400);
        host.scrollToRow(14, "auto");
        assert.equal(wrap.scrollTop, 440);
        host.scrollToRow(100, "smart");
        assert.equal(wrap.scrollTop, 3940);
        host.scrollToRow(8000);
        assert.equal(wrap.scrollTop, 79840);
        host.scrollToRow(-1);
        assert.equal(wrap.scrollTop, 0);
        assert.equal(wrap.scrollLeft, 95);
        host.scrollToLeft(0);
        assert.equal(wrap.scrollLeft, 0);
        // 模拟列的实际布局宽度与多行文字。浏览器尺寸变化后会重新测量，测试环境手动提供高度。
        const cols = host.shadowRoot.querySelectorAll("col");
        [75, 110, 270, 90, 95].forEach((width, i) => {
          cols[i].getBoundingClientRect = () => ({ width });
        });
        host.estimatedRowHeight = 40;
        assert.equal(wrap.hasAttribute("data-dynamic"), true);
        const measured = new Map([[1, 80], [3, 60]]);
        for (const row of cells()) row.getBoundingClientRect = () => ({
          height: measured.get(Number(row.getAttribute("aria-rowindex"))) ?? 40,
        });
        await Promise.resolve();
        assert.equal(wrap.style.getPropertyValue("--left-1"), "75px");
        assert.equal(wrap.style.getPropertyValue("--right-3"), "95px");
        assert.equal(cells().length, 4);
        host.scrollToRow(10);
        assert.equal(wrap.scrollTop, 460);
        assert.equal(q("tbody tr[aria-hidden] td").style.height, "420px");
        host.scrollToRow(10, "center");
        assert.equal(wrap.scrollTop, 400);
        host.scrollToRow(10, "end");
        assert.equal(wrap.scrollTop, 340);
        host.scrollToRow(10);
        measured.set(10, 90);
        await Promise.resolve();
        assert.equal(wrap.scrollTop, 510);
        host.scrollToRow(11);
        assert.equal(wrap.scrollTop, 550);
        host.estimatedRowHeight = 0;
        host.scrollToRow(11);
        assert.equal(wrap.scrollTop, 440);
        assert.equal(wrap.hasAttribute("data-dynamic"), false);
        host.setAttribute("show-header", "false");
        host.scrollToRow(11, "center");
        assert.equal(wrap.scrollTop, 360);
        host.data = [];
        host.scrollToRow(1);
        assert.equal(cells().length, 0);
        assert.equal(q("tbody tr[aria-hidden]"), null);
        host.removeAttribute("show-header");
        host.scrollToTop(0);
        host.columns = [{ key: "id", title: "编号" }, {
          key: "number", dataKey: "id", title: "序列", dataGetter: ({ rowData }) => "N" + rowData.id,
        }];
        host.fixedData = [{ id: 700 }];
        host.data = Array.from({ length: 80 }, (_, id) => ({ id }));
        host.headerClass = ({ headerIndex }) => "header-" + headerIndex;
        host.headerProps = { "aria-label": "列标题", class: "primary" };
        host.headerCellProps = ({ columnIndex }) => ({ "data-idx": columnIndex });
        host.dataGetter = ({ rowData, dataKey }) => "ID" + rowData[dataKey];
        host.rowClass = ({ rowIndex }) => rowIndex < 0 ? "sticky" : "normal";
        host.rowProps = ({ rowIndex }) => ({
          "data-key": rowIndex, "data-first": rowIndex === 0 ? "yes" : undefined,
          class: { first: rowIndex === 0 }, style: { fontWeight: "bold" },
        });
        const actions = [];
        host.cellProps = ({ cellData }) => ({
          title: String(cellData), "aria-label": String(cellData), onClick: () => actions.push(cellData),
        });
        host.rowEventHandlers = {
          onClick: ({ rowIndex, event }) => actions.push(event.type + rowIndex),
          onMouseenter: ({ rowKey }) => actions.push("over" + rowKey),
        };
        assert.equal(q("thead .header-0.primary").getAttribute("aria-label"), "列标题");
        assert.equal(q("thead th:last-child").dataset.idx, "1");
        assert.equal(q("tbody.pinned .sticky").dataset.key, "-1");
        assert.equal(q("tbody.pinned td").title, "ID700");
        assert.ok(cells()[0].classList.contains("first"));
        assert.equal(cells()[0].style.fontWeight, "bold");
        assert.equal(cells()[0].dataset.first, "yes");
        assert.equal(cells()[0].children[1].getAttribute("aria-label"), "N0");
        cells()[0].children[0].click();
        assert.deepEqual(actions, ["ID0", "click0"]);
        host.scrollToRow(12, "end");
        assert.equal(wrap.scrollTop, 400);
        assert.equal(cells()[0].dataset.key, "9");
        assert.equal(cells()[0].hasAttribute("data-first"), false);
        assert.equal(q("tbody.pinned td").title, "ID700");
        cells()[0].dispatchEvent(new document.defaultView.MouseEvent("mouseenter"));
        cells()[0].children[1].click();
        assert.deepEqual(actions.slice(2), ["over9", "N9", "click9"]);
        host.rowEventHandlers = undefined;
        host.cellProps = {};
        cells()[0].children[1].click();
        assert.equal(actions.length, 5);
        assert.equal(cells()[0].children[1].hasAttribute("aria-label"), false);
        host.fixedData = [];
        assert.equal(q("tbody.pinned"), null);
        host.footerHeight = 40;
        host.hScrollbarSize = 8;
        host.vScrollbarSize = 11;
        host.scrollToRow(12, "end");
        assert.equal(wrap.scrollTop, 400);
        assert.equal(wrap.style.getPropertyValue("--footer-height").trim(), "40px");
        assert.equal(wrap.style.getPropertyValue("--scrollbar-x").trim(), "8px");
        assert.equal(wrap.style.getPropertyValue("--scrollbar-y").trim(), "11px");
        assert.ok(q('.footer slot[name="footer"]'));
        host.footerHeight = 0;
        assert.equal(q(".footer"), null);
        host.scrollToRow(12, "end");
        assert.equal(wrap.scrollTop, 360);
        host.scrollToTop(0);
        host.setAttribute("fixed", "");
        host.columns = [
          { key: "number", dataKey: "id", width: 70, sortable: true },
          { key: "dept", dataKey: "group", width: 130, sortable: true },
        ];
        host.dataGetter = undefined;
        host.data = [{ id: 2, group: "B" }, { id: 1, group: "A" }];
        assert.equal(q("table").style.width, "200px");
        host.sortState = { number: "asc", dept: "desc" };
        const headings = host.shadowRoot.querySelectorAll("thead th");
        assert.equal(headings[0].getAttribute("aria-sort"), "ascending");
        assert.equal(headings[1].getAttribute("aria-sort"), "descending");
        let sorted;
        host.addEventListener("column-sort", e => { sorted = e.detail; });
        headings[0].querySelector("button").click();
        assert.equal(sorted.key, "number");
        assert.equal(sorted.order, "desc");
        assert.equal(cells()[0].children[0].textContent.trim(), "2");
        assert.equal(headings[0].getAttribute("aria-sort"), "ascending");
        host.setAttribute("sort-state", '{"number":"desc"}');
        assert.equal(headings[0].getAttribute("aria-sort"), "descending");
        assert.equal(headings[1].getAttribute("aria-sort"), "none");
        host.removeAttribute("sort-state");
        host.sort("number", "asc");
        assert.equal(cells()[0].children[0].textContent.trim(), "1");
      }
    } finally {
      host.remove();
    }
  }
}
