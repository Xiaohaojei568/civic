<script setup>
import { ref } from "vue";
import { CsdnRadioGroup, CsdnRadio } from "csdn-ui/vue";

const selected = ref("month");
</script>
<template>
  <CsdnRadioGroup v-model="selected">
    <CsdnRadio value="week">本周</CsdnRadio>
    <CsdnRadio value="month">本月</CsdnRadio>
    <CsdnRadio value="year">今年</CsdnRadio>
  </CsdnRadioGroup>
  <output>
    当前值
    <b>{{ selected }}</b>
  </output>
</template>
