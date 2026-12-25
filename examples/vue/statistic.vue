<script setup>
import { ref } from "vue";
import { CvSpace, CvStatistic, CvInputNumber, CvSlider } from "civicui/vue";
import "civicui/style.css";

const visits = ref(12580);
const percent = ref(92.38);
</script>
<template>
  <CvSpace size="36" wrap>
    <CvStatistic title="今日访问" :value="visits" />
    <CvStatistic title="完成率" :value="percent" precision="2" suffix="%" />
  </CvSpace>
  <label>
    访问量
    <CvInputNumber v-model="visits" min="0" max="999999" />
  </label>
  <CvSlider v-model="percent" label="完成率" step="0.01" />
</template>
