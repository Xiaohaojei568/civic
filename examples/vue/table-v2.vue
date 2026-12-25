<script setup>
import { ref } from "vue";
import { CvTableV2 } from "civicui/vue";
import "civicui/style.css";

const selected = ref([]);
const columns = [
  { type: "selection", width: 50 },
  { dataKey: "id", title: "序号", width: 90 },
  { dataKey: "name", title: "名称" },
  { dataKey: "status", title: "状态" },
];
const rows = Array.from({ length: 10000 }, (_, i) => ({
  id: i + 1,
  name: "项目 " + (i + 1),
  status: i % 2 ? "已完成" : "进行中",
}));
</script>
<template>
  <CvTableV2 v-model="selected" :data="rows" :columns="columns" height="300" row-height="40" />
  <output>
    已选行数
    <b>{{ selected.length }}</b>
  </output>
</template>
