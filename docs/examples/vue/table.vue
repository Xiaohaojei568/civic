<script setup>
import { ref } from "vue";
import { CsdnTable, CsdnTableColumn } from "csdn-ui/vue";

const selected = ref([]);
const rows = [
  { name: "林澄", team: "设计", count: 9 },
  { name: "许安", team: "研发", count: 12 },
  { name: "陈可", team: "运营", count: 5 },
];
</script>
<template>
  <CsdnTable v-model="selected" :data="rows" border stripe>
    <CsdnTableColumn type="selection" width="56" />
    <CsdnTableColumn prop="name" label="成员" />
    <CsdnTableColumn prop="team" label="部门" />
    <CsdnTableColumn prop="count" label="任务数" sortable />
  </CsdnTable>
  <output>
    已选
    <span>{{ selected.length }}</span>
    人
  </output>
</template>
