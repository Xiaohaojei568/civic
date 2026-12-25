<script setup>
import { ref } from "vue";
import { CvTreeV2 } from "civicui/vue";
import "civicui/style.css";

const keys = ref([]);
const nodes = Array.from({ length: 100 }, (_, i) => ({
  id: i,
  label: "项目 " + (i + 1),
  children: Array.from({ length: 20 }, (_, j) => ({
    id: i + "-" + j,
    label: "任务 " + (j + 1),
  })),
}));
</script>
<template>
  <CvTreeV2 :data="nodes" v-model="keys" height="248" default-expand-all show-checkbox />
  <output>
    已勾选
    <b>{{ keys.length }}</b>
  </output>
</template>
