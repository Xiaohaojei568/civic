<script setup>
import { ref } from "vue";
import { CsdnDatePicker } from "csdn-ui/vue";

const date = ref("2026-05-01");
const period = ref(["2026-05-01", "2026-05-07"]);
</script>
<template>
  <CsdnDatePicker clearable v-model="date" />
  <CsdnDatePicker type="daterange" v-model="period" />
  <output>
    日期
    <b>{{ date }}</b>
  </output>
  <output>
    区间
    <b>{{ period }}</b>
  </output>
</template>
