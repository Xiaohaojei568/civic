import { act, createElement as h, createRef, StrictMode } from "react";
import { createRoot } from "react-dom/client";

export async function testReactVirtualSlots(assert, root, { CsdnTableV2 }) {
  const previous = globalThis.IS_REACT_ACT_ENVIRONMENT;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const app = createRoot(root), rows = [{ id: 1, name: "林" }], clicks = [];
  const columns = [
    { dataKey: "id", title: "编号", width: 80 },
    { dataKey: "name", title: "姓名", width: 120,
      headerCellRenderer: ({ column }) => h("strong", null, column.title),
      cellRenderer: ({ rowData, cellData }) => h("button", { onClick: () => clicks.push(rowData.id) }, cellData) },
  ];
  const reverse = ({ cells }) => cells.slice().reverse();
  const draw = custom => act(async () => {
    app.render(h(StrictMode, null, h(CsdnTableV2, { data: rows, columns, height: 160, width: 260,
      renderHeader: custom ? reverse : undefined, renderRow: custom ? reverse : undefined })));
  });
  try {
    await draw(true);
    const table = root.querySelector("csdn-table-v2").shadowRoot;
    assert.equal(table.querySelector("thead [role=columnheader] strong").textContent, "姓名");
    assert.equal(table.querySelector("tbody [role=cell] button").textContent, "林");
    await act(async () => table.querySelector("tbody button").click());
    assert.deepEqual(clicks, [1]);
    await draw(false);
    assert.equal(table.querySelector("thead th:nth-child(2) strong").textContent, "姓名");
    assert.equal(table.querySelector("tbody td:nth-child(2) button").textContent, "林");
  } finally {
    await act(async () => app.unmount());
    globalThis.IS_REACT_ACT_ENVIRONMENT = previous;
  }
}

export async function testReactTableColumns(assert, root, { CsdnTable, CsdnTableColumn }) {
  const previous = globalThis.IS_REACT_ACT_ENVIRONMENT;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const app = createRoot(root), ref = createRef(), clicks = [];
  const draw = (data, prefix, custom = true) => act(async () => {
    app.render(h(StrictMode, null,
      h(CsdnTable, { data, rowKey: "id" },
        h(CsdnTableColumn, { label: "信息" },
          h(CsdnTableColumn, { prop: "name", label: "姓名" })),
        h(CsdnTableColumn, {
          ref, label: "日期", width: 180,
          renderHeader: ({ column, $index }) => h("strong", null, column.label + $index),
          renderCell: ({ row, $index }) => h("time", null, prefix + $index + row.date),
        }),
        h(CsdnTableColumn, {
          label: "操作", prop: "id",
          renderCell: custom ? ({ row }) => h("button", { onClick: () => clicks.push(row.id) }, "查看") : undefined,
        }))));
  });
  const rows = [{ id: 1, name: "李", date: "03-21" }, { id: 2, name: "王", date: "05-19" }];
  try {
    await draw(rows, "A");
    const table = root.querySelector("csdn-table").shadowRoot;
    const dates = () => Array.from(table.querySelectorAll("time"), el => el.textContent);
    assert.equal(ref.current.localName, "csdn-table-column");
    assert.equal(table.querySelector("th strong").textContent, "日期1");
    assert.equal(table.querySelector("td").textContent.trim(), "李");
    assert.deepEqual(dates(), ["A003-21", "A105-19"]);
    const first = table.querySelector("time");
    await draw([rows[1]], "B");
    assert.deepEqual(dates(), ["B005-19"]);
    await act(async () => table.querySelector("td button").click());
    assert.deepEqual(clicks, [2]);
    await draw(rows, "C", false);
    assert.equal(table.querySelector("td button"), null);
    assert.equal(table.querySelector("td:last-child").textContent.trim(), "1");
    await draw([], "D");
    assert.deepEqual(dates(), []);
    assert.equal(first.isConnected, false);
  } finally {
    await act(async () => app.unmount());
    globalThis.IS_REACT_ACT_ENVIRONMENT = previous;
  }
  assert.equal(ref.current, null);
}
