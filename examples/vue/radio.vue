<script setup>
import { ref } from "vue";
import { CvRadioGroup, CvRadio } from "civicui/vue";
import "civicui/style.css";

const selected = ref("month");
</script>
<template>
  <CvRadioGroup v-model="selected">
    <CvRadio value="week">本周</CvRadio>
    <CvRadio value="month">本月</CvRadio>
    <CvRadio value="year">今年</CvRadio>
  </CvRadioGroup>
  <output>
    当前值
    <b>{{ selected }}</b>
  </output>
</template>
