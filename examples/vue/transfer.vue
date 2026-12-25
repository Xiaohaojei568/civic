<script setup>
import { ref } from "vue";
import { CvTransfer } from "civicui/vue";
import "civicui/style.css";

const members = ["林澄", "陈可", "许安", "张明"].map((label, i) => ({
  key: i + 1,
  label,
}));
const selected = ref([2]);
</script>
<template>
  <CvTransfer :data="members" v-model="selected" />
  <output>
    成员编号
    <b>{{ selected }}</b>
  </output>
</template>
