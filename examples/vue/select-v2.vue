<script setup>
import { ref } from "vue";
import { CvSelectV2 } from "civicui/vue";
import "civicui/style.css";

const selected = ref("");
const items = Array.from({ length: 10000 }, (_, i) => ({
  label: "选项 " + (i + 1),
  value: i + 1,
}));
</script>
<template>
  <CvSelectV2 v-model="selected" :options="items" filterable clearable placeholder="搜索编号" />
  <output>
    编号
    <b>{{ selected }}</b>
  </output>
</template>
