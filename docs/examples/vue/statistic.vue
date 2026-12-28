<script setup>
import { ref } from "vue";
import { CsdnSpace, CsdnStatistic, CsdnInputNumber, CsdnSlider } from "csdn-ui/vue";

const visits = ref(12580);
const percent = ref(92.38);
</script>
<template>
  <CsdnSpace size="36" wrap>
    <CsdnStatistic title="今日访问" :value="visits" />
    <CsdnStatistic title="完成率" :value="percent" precision="2" suffix="%" />
  </CsdnSpace>
  <label>
    访问量
    <CsdnInputNumber v-model="visits" min="0" max="999999" />
  </label>
  <CsdnSlider v-model="percent" label="完成率" step="0.01" />
</template>
