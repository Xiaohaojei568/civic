<script setup>
import { ref } from "vue";
import { CvDatePicker } from "civicui/vue";
import "civicui/style.css";

const date = ref("2026-05-01");
const period = ref(["2026-05-01", "2026-05-07"]);
</script>
<template>
  <CvDatePicker clearable v-model="date" />
  <CvDatePicker type="daterange" v-model="period" />
  <output>
    日期
    <b>{{ date }}</b>
  </output>
  <output>
    区间
    <b>{{ period }}</b>
  </output>
</template>
