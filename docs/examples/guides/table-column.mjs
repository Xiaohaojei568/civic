// 三个环境共用同一批记录和操作，保留各自的列模板语法。
export function tableDetailSource(mode, { packageName, indent, nativePage }) {
  const data = `const rows = [
  { id: 1, name: "林澄", dept: "设计" },
  { id: 2, name: "许安", dept: "研发" },
  { id: 3, name: "陈可", dept: "运营" },
];
const filters = rows.map(({ dept }) => ({ text: dept, value: dept }));`;
  const imports = `import { CsdnIcon, CsdnInput, CsdnTable, CsdnTableColumn } from "${packageName}/${mode}";`;
  if (mode === "vue") return `<script setup>
${imports}

${data}
</script>

<template>
  <CsdnTable :data="rows" row-key="id" preserve-expanded-content>
    <CsdnTableColumn type="expand" width="80">
      <template #expand="{ expanded }">{{ expanded ? "收起" : "展开" }}</template>
      <template #default="{ row }">
        <CsdnInput :placeholder="row.name + '的备注'" />
      </template>
    </CsdnTableColumn>
    <CsdnTableColumn prop="name" label="姓名" />
    <CsdnTableColumn prop="dept" label="部门" :filters="filters">
      <template #filter-icon="{ filterOpened }">
        <CsdnIcon :name="filterOpened ? 'arrow-up' : 'filter'" />
      </template>
    </CsdnTableColumn>
  </CsdnTable>
</template>`;
  if (mode === "react") return `${imports}

${data}

export default function Demo() {
  return (
    <CsdnTable data={rows} rowKey="id" preserveExpandedContent>
      <CsdnTableColumn type="expand" width="80"
        renderExpand={({ expanded }) => expanded ? "收起" : "展开"}
        renderCell={({ row }) => <CsdnInput placeholder={row.name + "的备注"} />}
      />
      <CsdnTableColumn prop="name" label="姓名" />
      <CsdnTableColumn prop="dept" label="部门" filters={filters}
        renderFilterIcon={({ filterOpened }) => <CsdnIcon name={filterOpened ? "arrow-up" : "filter"} />}
      />
    </CsdnTable>
  );
}`;
  const template = `<csdn-table :data="rows" row-key="id" preserve-expanded-content>
  <csdn-table-column type="expand" width="80" :render-expand="expand"></csdn-table-column>
  <csdn-table-column prop="name" label="姓名"></csdn-table-column>
  <csdn-table-column prop="dept" label="部门" :filters="filters"></csdn-table-column>
  <csdn-input slot="expand-1" placeholder="林澄的备注"></csdn-input>
  <csdn-input slot="expand-2" placeholder="许安的备注"></csdn-input>
  <csdn-input slot="expand-3" placeholder="陈可的备注"></csdn-input>
</csdn-table>`;
  const script = `${data}
const expand = ({ expanded }) => expanded ? "收起" : "展开";`;
  if (mode !== "native") return `${template}\n\n<script setup>\n${indent(script, 2)}\n</script>`;
  return nativePage(template, `import { bindModel } from "/csdn-ui/index.js";

${script}
bindModel(document, { rows, filters, expand });`);
}

export function tableColumnSource(mode, { packageName, indent, nativePage }) {
  const data = `[
  { date: "2016-05-03", name: "Tom", address: "No. 189, Grove St, Los Angeles" },
  { date: "2016-05-02", name: "Tom", address: "No. 189, Grove St, Los Angeles" },
  { date: "2016-05-04", name: "Tom", address: "No. 189, Grove St, Los Angeles" },
  { date: "2016-05-01", name: "Tom", address: "No. 189, Grove St, Los Angeles" },
]`;
  const tip = "将鼠标移到姓名上查看地址，或点击 Edit、Delete";
  const imports = `import {
  CsdnButton, CsdnIcon, CsdnPopover, CsdnTable, CsdnTableColumn, CsdnTag,
} from "${packageName}/${mode}";`;
  const handlers = ["Edit", "Delete"].map(action => {
    const args = mode === "vue" ? "index: number, row: User" : "index, row";
    const summary = `"${action} · 索引 " + index + " · " + row.name + " · " + row.date`;
    const assign = mode === "react" ? `setResult(${summary})`
      : (mode === "vue" ? "result.value" : mode === "native" ? "state.result" : "result") + " = " + summary;
    return `const handle${action} = (${args}) => {
  console.log(index, row);
  ${assign};
};`;
  }).join("\n\n");

  if (mode === "vue") return `<template>
  <CsdnTable :data="tableData" style="width: 100%">
    <!-- @vue-generic {User} -->
    <CsdnTableColumn label="Date" width="180">
      <template #default="scope">
        <div style="display: flex; align-items: center">
          <CsdnIcon name="clock" />
          <span style="margin-left: 10px">{{ scope.row.date }}</span>
        </div>
      </template>
    </CsdnTableColumn>

    <!-- @vue-generic {User} -->
    <CsdnTableColumn label="Name" width="180">
      <template #default="scope">
        <CsdnPopover effect="light" trigger="hover" placement="top" width="auto">
          <template #default>
            <div>name: {{ scope.row.name }}</div>
            <div>address: {{ scope.row.address }}</div>
          </template>
          <template #reference>
            <CsdnTag>{{ scope.row.name }}</CsdnTag>
          </template>
        </CsdnPopover>
      </template>
    </CsdnTableColumn>

    <!-- @vue-generic {User} -->
    <CsdnTableColumn label="Operations" min-width="170">
      <template #default="scope">
        <div style="display: flex; gap: 8px">
          <CsdnButton size="small" @click="handleEdit(scope.$index, scope.row)">
            Edit
          </CsdnButton>
          <CsdnButton size="small" type="danger" @click="handleDelete(scope.$index, scope.row)">
            Delete
          </CsdnButton>
        </div>
      </template>
    </CsdnTableColumn>
  </CsdnTable>
  <output aria-live="polite">{{ result }}</output>
</template>

<script lang="ts" setup>
import { ref } from "vue";
${imports}

interface User {
  date: string;
  name: string;
  address: string;
}

const result = ref("${tip}");

${handlers}

const tableData: User[] = ${data};
</script>`;

  if (mode === "react") return `import { useState } from "react";
${imports}

const tableData = ${data};

export default function Demo() {
  const [result, setResult] = useState("${tip}");

${indent(handlers, 2)}

  return (
    <>
      <CsdnTable data={tableData} style={{ width: "100%" }}>
        <CsdnTableColumn label="Date" width="180" renderCell={({ row }) => (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <CsdnIcon name="clock" />
            <span>{row.date}</span>
          </div>
        )} />
        <CsdnTableColumn label="Name" width="180" renderCell={({ row }) => (
          <CsdnPopover effect="light" trigger="hover" placement="top" width="auto">
            <div>name: {row.name}</div>
            <div>address: {row.address}</div>
            <CsdnTag slot="reference">{row.name}</CsdnTag>
          </CsdnPopover>
        )} />
        <CsdnTableColumn label="Operations" minWidth="170" renderCell={({ row, $index }) => (
          <div style={{ display: "flex", gap: 8 }}>
            <CsdnButton size="small" onClick={() => handleEdit($index, row)}>Edit</CsdnButton>
            <CsdnButton size="small" type="danger" onClick={() => handleDelete($index, row)}>
              Delete
            </CsdnButton>
          </div>
        )} />
      </CsdnTable>
      <output aria-live="polite">{result}</output>
    </>
  );
}`;

  const template = `<csdn-table :data="tableData" style="width: 100%">
  <csdn-table-column label="Date" width="180" :cell-renderer="dateCell"></csdn-table-column>
  <csdn-table-column label="Name" width="180" :cell-renderer="nameCell"></csdn-table-column>
  <csdn-table-column label="Operations" min-width="170" :cell-renderer="actions"></csdn-table-column>
</csdn-table>
<output aria-live="polite" v-text="result"></output>`;
  const script = `const tableData = ${data};
let result = "${tip}";

${handlers}

const dateCell = ({ row }) => {
  const cell = document.createElement("div");
  cell.style.cssText = "display: flex; align-items: center; gap: 10px";
  const icon = document.createElement("csdn-icon");
  icon.name = "clock";
  cell.append(icon, row.date);
  return cell;
};

const nameCell = ({ row }) => {
  const popover = document.createElement("csdn-popover");
  popover.setAttribute("effect", "light");
  popover.setAttribute("trigger", "hover");
  popover.setAttribute("placement", "top");
  popover.setAttribute("width", "auto");
  const tag = document.createElement("csdn-tag");
  tag.slot = "reference";
  tag.textContent = row.name;
  const name = document.createElement("div");
  const address = document.createElement("div");
  name.textContent = "name: " + row.name;
  address.textContent = "address: " + row.address;
  popover.append(name, address, tag);
  return popover;
};

const actions = ({ row, $index }) => {
  const cell = document.createElement("div");
  cell.style.cssText = "display: flex; gap: 8px";
  const edit = document.createElement("csdn-button");
  const remove = document.createElement("csdn-button");
  edit.setAttribute("size", "small");
  remove.setAttribute("size", "small");
  remove.setAttribute("type", "danger");
  edit.textContent = "Edit";
  remove.textContent = "Delete";
  edit.onclick = () => handleEdit($index, row);
  remove.onclick = () => handleDelete($index, row);
  cell.append(edit, remove);
  return cell;
};`;
  if (mode !== "native") return `${template}\n\n<script setup>\n${indent(script, 2)}\n</script>`;
  return nativePage(template, `import { bindModel } from "/csdn-ui/index.js";

${script}
const { state } = bindModel(document, { tableData, result, dateCell, nameCell, actions });`);
}

export function tableHeaderSource(mode, { packageName, indent, nativePage }) {
  const rows = `const rows = [
  { date: "2026-05-12", name: "林晓" },
  { date: "2026-05-14", name: "张辰" },
  { date: "2026-05-18", name: "陈可" },
];`;
  const tip = "点击「查看」读取当前行";
  const summary = '"第 " + ($index + 1) + " 行 · " + row.name + " · " + row.date';
  const imports = `import { CsdnButton, CsdnIcon, CsdnTable, CsdnTableColumn } from "${packageName}/${mode}";`;
  if (mode === "vue") return `<script setup>
import { ref } from "vue";
${imports}

${rows}
const detail = ref("${tip}");
function show({ row, $index }) {
  detail.value = ${summary};
}
</script>

<template>
  <CsdnTable :data="rows">
    <CsdnTableColumn label="日期" width="180">
      <template #default="scope">
        <div style="display: flex; align-items: center; gap: 10px">
          <CsdnIcon name="clock" />
          <span>{{ scope.row.date }}</span>
        </div>
      </template>
    </CsdnTableColumn>
    <CsdnTableColumn prop="name" label="成员" min-width="128" sortable>
      <template #header="{ column }">{{ column.label }}（{{ rows.length }}）</template>
    </CsdnTableColumn>
    <CsdnTableColumn label="操作" width="90">
      <template #default="scope">
        <CsdnButton type="primary" link @click.stop="show(scope)">查看</CsdnButton>
      </template>
    </CsdnTableColumn>
  </CsdnTable>
  <output>{{ detail }}</output>
</template>`;

  if (mode === "react") return `import { useState } from "react";
${imports}

${rows}

export default function Demo() {
  const [detail, setDetail] = useState("${tip}");
  function show({ row, $index }) {
    setDetail(${summary});
  }
  return (
    <>
      <CsdnTable data={rows}>
        <CsdnTableColumn label="日期" width="180" renderCell={({ row }) => (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <CsdnIcon name="clock" />
            <span>{row.date}</span>
          </div>
        )} />
        <CsdnTableColumn prop="name" label="成员" minWidth="128" sortable
          renderHeader={({ column }) => <span>{column.label}（{rows.length}）</span>}
        />
        <CsdnTableColumn label="操作" width="90" renderCell={(scope) => (
          <CsdnButton type="primary" link onClick={(event) => {
            event.stopPropagation();
            show(scope);
          }}>查看</CsdnButton>
        )} />
      </CsdnTable>
      <output>{detail}</output>
    </>
  );
}`;

  const template = `<csdn-table :data="rows">
  <csdn-table-column label="日期" width="180" :cell-renderer="dateCell"></csdn-table-column>
  <csdn-table-column prop="name" label="成员" min-width="128" sortable
    :render-header="memberHeader"></csdn-table-column>
  <csdn-table-column label="操作" width="90" :cell-renderer="actionCell"></csdn-table-column>
</csdn-table>
<output v-text="detail"></output>`;
  const native = mode === "native";
  const script = `${rows}
let detail = "${tip}";
const dateCell = ({ row }) => {
  const cell = document.createElement("div");
  cell.style.cssText = "display: flex; align-items: center; gap: 10px";
  const icon = document.createElement("csdn-icon");
  icon.setAttribute("name", "clock");
  cell.append(icon, row.date);
  return cell;
};
const memberHeader = ({ column }) => column.label + "（" + rows.length + "）";
const actionCell = ({ row, $index }) => {
  const button = document.createElement("csdn-button");
  button.setAttribute("type", "primary");
  button.setAttribute("link", "");
  button.textContent = "查看";
  button.onclick = (event) => {
    event.stopPropagation();
    ${native ? "state." : ""}detail = ${summary};
  };
  return button;
};`;
  if (!native) return `${template}\n\n<script setup>\n${indent(script, 2)}\n</script>`;
  return nativePage(template, `import { bindModel } from "/csdn-ui/index.js";

${script}
const { state } = bindModel(document, { rows, detail, dateCell, memberHeader, actionCell });`);
}
