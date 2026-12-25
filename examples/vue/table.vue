<script setup>
import { ref } from "vue";
import { CvTable, CvTableColumn } from "civicui/vue";
import "civicui/style.css";

const selected = ref([]);
const rows = [
  { name: "林澄", team: "设计", count: 9 },
  { name: "许安", team: "研发", count: 12 },
  { name: "陈可", team: "运营", count: 5 },
];
</script>
<template>
  <CvTable v-model="selected" :data="rows" border stripe>
    <CvTableColumn type="selection" width="56" />
    <CvTableColumn prop="name" label="成员" />
    <CvTableColumn prop="team" label="部门" />
    <CvTableColumn prop="count" label="任务数" sortable />
  </CvTable>
  <output>
    已选
    <span>{{ selected.length }}</span>
    人
  </output>
</template>
