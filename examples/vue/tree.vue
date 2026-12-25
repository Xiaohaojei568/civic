<script setup>
import { ref } from "vue";
import { CvInput, CvTree } from "civicui/vue";
import "civicui/style.css";

const nodes = [
  {
    id: 1,
    label: "产品组",
    children: [
      { id: 11, label: "体验设计" },
      { id: 12, label: "研发" },
    ],
  },
  {
    id: 2,
    label: "运营组",
    children: [
      { id: 21, label: "内容运营" },
      { id: 22, label: "用户研究" },
    ],
  },
];
const keys = ref([]);
const search = ref("");
const tree = ref(null);
</script>
<template>
  <CvInput
    @input="tree.el.filter($event.detail)"
    v-model="search"
    placeholder="输入部门名称"
    clearable
  />
  <CvTree ref="tree" :data="nodes" v-model="keys" show-checkbox default-expand-all />
  <output>
    勾选编号
    <b>{{ keys }}</b>
  </output>
</template>
