<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { componentBaseName, componentTags, reference } from "../../data/api/registry";
import type { Mode } from "./reference/start-source";
import ApiSource from "./reference/ApiSource.vue";

const props = defineProps<{ slug: string; mode: Mode }>();
const headings = [
  ["props", "属性", "类型 / 可选值"],
  ["events", "事件", "事件参数"],
  ["methods", "方法", "返回值"],
  ["slots", "插槽", ""],
] as const;

const search = ref("");
const query = computed(() => search.value.trim().toLowerCase());
const tag = computed(() => componentTags(props.slug)[0]);
const tableEvents: Record<string, string> = {
  "select": "(selection, row)",
  "select-all": "(selection)",
  "selection-change": "(selection)",
  "current-change": "(currentRow, oldCurrentRow)",
  "expand-change": "(row, expandedRows | expanded)",
  "sort-change": "({ column, prop, order })",
  "filter-change": "(filters)",
  "header-dragend": "(newWidth, oldWidth, column, event)",
  "scroll": "({ scrollLeft, scrollTop })",
  "load-error": "(event)",
};
function vueTableEvent(name: string) {
  if (name.startsWith("cell-")) return "(row, column, cell, event)";
  if (name.startsWith("row-")) return "(row, column, event)";
  return tableEvents[name] ?? "(column, event)";
}
const treeEvents = {
  "node-click": "(data, node, tree, event)", "node-contextmenu": "(event, data, node, tree)",
  "node-expand": "(data, node, tree)", "node-collapse": "(data, node, tree)",
  "current-change": "(data, node)", "check-change": "(data, checked, indeterminate)", check: "(data, state)",
  "node-drag-start": "(draggingNode, event)", "node-drag-enter": "(draggingNode, dropNode, event)",
  "node-drag-leave": "(draggingNode, dropNode, event)", "node-drag-over": "(draggingNode, dropNode, event)",
  "node-drop": "(draggingNode, dropNode, type, event)", "node-drag-end": "(draggingNode, dropNode, type, event)",
};
const imageEvents = { switch: "(index)", rotate: "(degrees)" };
const vueEvents: Record<string, Record<string, string>> = {
  tree: treeEvents,
  "tree-v2": { ...treeEvents, "node-click": "(data, node, event)", "check-change": "(data, checked)",
    "node-expand": "(data, node)", "node-collapse": "(data, node)" },
  tag: { close: "(event: MouseEvent)" },
  form: { validate: "(prop, valid, message)" },
  transfer: { change: "(value, direction, movedKeys)", "left-check-change": "(keys, movedKeys)", "right-check-change": "(keys, movedKeys)" },
  carousel: { change: "(index, previousIndex)" }, steps: { change: "(active, previous)" },
  collapse: { change: "(activeNames)" }, "check-tag": { change: "(checked)" }, countdown: { change: "(remaining)" },
  image: imageEvents, "image-viewer": imageEvents,
  menu: { select: "(index, indexPath, item)", open: "(index, indexPath)", close: "(index, indexPath)" },
  dropdown: { command: "(command)" },
  scrollbar: { scroll: "({ scrollTop, scrollLeft })", "end-reached": "(direction)" },
  splitter: { "resize-start": "(index, sizes)", resize: "(index, sizes)", "resize-end": "(index, sizes)", collapse: "(index, type, sizes)" },
  drawer: { "resize-start": "(event, size)", resize: "(event, size)", "resize-end": "(event, size)" },
  pagination: { change: "(currentPage, pageSize)", "prev-click": "(page)", "next-click": "(page)",
    "current-change": "(page)", "size-change": "(pageSize)" },
};
const groups = computed(() => {
  const api = reference[props.slug];
  return [ [tag.value, api] as const, ...Object.entries(api.children ?? {}) ]
    .map(([name, spec], index) => ({
      name,
      label: componentBaseName(name),
      id: index ? "api-" + name : "api-main",
      sections: headings.flatMap(([kind, title, heading]) => {
        const rows = spec[kind];
        if (!rows?.length) return [];
        return [{
          id: "api-" + (index ? name + "-" : "") + kind,
          title, heading, kind, rows: props.mode === "vue" && kind === "events"
            ? rows.map(row => {
              const source = name.replace(/^csdn-/, "");
              const signature = source === "table" ? vueTableEvent(row.name) : vueEvents[source]?.[row.name];
              return signature ? { ...row, type: signature } : row;
            }) : rows,
          hasDefault: rows.some(row => row.initial !== undefined),
        }];
      }),
    }));
});
const results = computed(() => groups.value.map(group => ({
  ...group,
  sections: group.sections.map(section => ({
    ...section,
    rows: query.value ? section.rows.filter(row =>
      [group.name, group.label, section.title, row.name, row.type, row.description, row.initial]
        .join(" ").toLowerCase().includes(query.value),
    ) : section.rows,
  })),
})));
const matches = computed(() => results.value.flatMap(group =>
  group.sections.filter(section => section.rows.length).map(section => ({
    ...section, label: group.name === tag.value ? section.title : group.label + " " + section.title,
  })),
));
const total = computed(() => matches.value.reduce((sum, section) => sum + section.rows.length, 0));
const hasKey = computed(() => groups.value.some(group =>
  group.sections.some(section => section.rows.some(row => /\bKey\b/.test(row.type))),
));
const hasEvents = computed(() => groups.value.some(group =>
  group.sections.some(section => section.kind === "events"),
));

watch(() => props.slug, () => { search.value = ""; });
// 目录中的锚点可能已被过滤。跳转到该标题前恢复表格，保留页面内搜索体验。
function revealHeading(event: MouseEvent) {
  if (!query.value || !(event.target instanceof Element)) return;
  const link = event.target.closest("a");
  if (link?.hash.startsWith("#api") && link.pathname === location.pathname && !link.closest(".api-jumps"))
    search.value = "";
}
onMounted(() => document.addEventListener("click", revealHeading, true));
onBeforeUnmount(() => document.removeEventListener("click", revealHeading, true));
</script>

<template>
  <section id="api" class="api-reference">
    <div class="api-heading">
      <h2 id="api-main">{{ groups[0].label }} API<a class="header-anchor" href="#api-main" aria-label="定位到 API"></a></h2>
      <label class="api-search">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>
        </svg>
        <input v-model="search" type="search" aria-label="搜索当前组件 API" placeholder="搜索名称、类型或说明" @keydown.esc="search = ''" />
      </label>
      <a class="back" href="#variants">回到示例 ↑</a>
    </div>
    <p class="api-help">
      <template v-if="mode === 'react'">
        React 属性使用驼峰命名。<code>v-model</code> 对应 <code>value</code> 和 <code>onValueChange</code>。
        具名绑定如 <code>currentPage</code> 和 <code>onCurrentPageChange</code>，回调直接接收新值。
      </template>
      <template v-else-if="mode === 'vue'">
        在 Vue 中用 <code>:属性名</code> 传入动态值，用 <code>v-model</code> 双向绑定，通过 <code>@事件名</code> 监听事件。
      </template>
      <template v-else>
        原生 HTML 可直接设置元素属性。使用本项目的 <code>&lt;script setup&gt;</code> 简写时，
        <code>:属性名</code> 传入动态值，<code>v-model</code> 与 <code>v-module</code> 都支持双向绑定。
      </template>
      <template v-if="mode === 'vue' && slug === 'table'">表格回调直接接收事件表列出的参数。例如 <code>@selection-change</code> 的第一个参数是选中行数组。</template>
      <template v-else-if="mode === 'vue' && hasEvents">事件表中括号内的参数可直接在回调中使用。其余自定义事件从 <code>event.detail</code> 取值。</template>
      <template v-else-if="hasEvents">自定义事件通过 <code>event.detail</code> 读取参数。</template>
      <template v-if="hasKey"><code>Key</code> 表示字符串或数字键。</template>
    </p>
    <nav class="api-jumps" aria-label="跳转到 API 分类">
      <a v-for="item in matches" :key="item.id" :href="'#' + item.id">{{ item.label }}<span>{{ item.rows.length }}</span></a>
    </nav>
    <p v-if="query" role="status" :class="total ? 'api-count' : 'no-results'">
      {{ total ? `找到 ${total} 条结果` : "没有匹配的 API" }}
      <button type="button" @click="search = ''">清空搜索</button>
    </p>
    <template v-for="(group, i) in results" :key="group.name">
      <h2 v-if="i" v-show="group.sections.some(section => section.rows.length)" :id="group.id" class="api-group">
        {{ group.label }} API<a :href="'#' + group.id" class="header-anchor" :aria-label="'定位到 ' + group.label + ' API'"></a>
      </h2>
      <div v-for="section in group.sections" v-show="section.rows.length" :key="section.kind" class="api-block"
        :data-tag="group.name" :data-title="section.title">
        <h3 :id="section.id">
          <code class="ignore-header">{{ group.name }}</code>{{ section.title }}
          <a :href="'#' + section.id" class="header-anchor" :aria-label="'定位到 ' + group.label + ' ' + section.title"></a>
        </h3>
        <div v-if="section.rows.length" class="api-table" tabindex="0" role="region" :aria-labelledby="section.id">
          <table>
            <thead>
              <tr>
                <th scope="col">名称</th>
                <th v-if="section.heading" scope="col">{{ section.heading }}</th>
                <th v-if="section.hasDefault" scope="col">默认值</th>
                <th scope="col">说明</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in section.rows" :key="row.name + index">
                <th scope="row"><code>{{ row.name }}</code></th>
                <td v-if="section.heading" :data-label="section.heading"><code>{{ row.type }}</code></td>
                <td v-if="section.hasDefault" data-label="默认值">{{ row.initial ?? "—" }}</td>
                <td>{{ row.description }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </section>
  <ApiSource :key="tag" :mode="mode" :slug="slug" :tag="tag" />
</template>

<style scoped>
.api-reference {
  margin-top: 48px;
  border-top: 1px solid var(--vp-c-divider);
  padding-top: 24px;
  scroll-margin-top: 90px;
}
.api-heading {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}
.api-heading h2 { padding: 0; border: none; margin: 0 auto 0 0; }
.api-heading h2 .header-anchor { top: 0; }
.api-heading .back { font-size: 13px; text-decoration: none; }
.api-search {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  font-size: 14px;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
  width: min(100%, 250px);
}
.api-search:focus-within { border-color: var(--vp-c-brand-1); box-shadow: 0 0 0 3px var(--vp-c-brand-soft); }
.api-search input { background: none; color: var(--vp-c-text-1); min-width: 0; width: 100%; font: inherit; outline: none; }
.api-search svg { flex-shrink: 0; }
.api-help, .api-count, .no-results { font-size: 14px; color: var(--vp-c-text-2); }
.api-jumps { display: flex; gap: 8px; flex-wrap: wrap; }
.api-jumps a {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--vp-c-text-1);
  font-size: 13px;
  text-decoration: none;
  background: var(--vp-c-bg-soft);
  padding: 3px 10px;
  border-radius: 6px;
}
.api-jumps a:hover, .api-jumps a:focus-visible { background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); }
.api-jumps span { color: var(--vp-c-text-2); font-size: 12px; }
.no-results { text-align: center; padding: 20px; border: 1px dashed var(--vp-c-divider); border-radius: 10px; }
.api-reference button { color: var(--vp-c-brand-1); margin-left: 8px; }
.api-reference h3 { font-size: 17px; margin: 28px 0 12px; }
.api-reference h3 code { margin-right: 9px; }
.api-table { overflow-x: auto; border: 1px solid var(--vp-c-divider); border-radius: 10px; }
.api-table table {
  display: table;
  width: 100%;
  min-width: 520px;
  margin: 0;
  font-size: 14px;
  text-align: left;
  line-height: 1.7;
}
.api-table tr { background: var(--vp-c-bg); border: none; }
.api-table tbody tr:hover { background: var(--vp-c-bg-soft); }
.api-table td, .api-table th {
  padding: 11px 14px;
  border: none;
  border-bottom: 1px solid var(--vp-c-divider);
  vertical-align: top;
  overflow-wrap: anywhere;
  font-weight: 400;
  line-height: inherit;
}
.api-table thead th { background: var(--vp-c-bg-soft); color: var(--vp-c-text-2); font-weight: 500; white-space: nowrap; }
.api-table tbody th { width: 21%; background: transparent; }
.api-table tbody tr:last-child > * { border-bottom: none; }
.api-table tbody td:last-child { min-width: 175px; width: 38%; }
.api-table tbody td:nth-child(2):last-child { width: auto; }
.api-table tbody td[data-label="默认值"] { width: 15%; }
.api-table code { font-size: 13px; white-space: pre-wrap; background: transparent; padding: 0; color: inherit; }
.api-table th code { color: var(--vp-c-brand-1); }
@media (max-width: 640px) {
  .api-search { order: 3; width: 100%; }
  .api-table table { min-width: 0; }
  .api-table thead { display: none; }
  .api-table tr { display: block; padding: 12px 14px; }
  .api-table tr + tr { border-top: 1px solid var(--vp-c-divider); }
  .api-table tbody tr > * { display: block; width: 100% !important; min-width: 0; border: none; padding: 3px 0; }
  .api-table td[data-label] { color: var(--vp-c-text-2); font-size: 13px; }
  .api-table td[data-label]::before { content: attr(data-label); margin-right: 8px; font-size: 12px; }
  .api-table th code { font-size: 15px; }
}
</style>
