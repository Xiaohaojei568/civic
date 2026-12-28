<script setup>
import { ref } from "vue";
import { CsdnProgress, CsdnSlider } from "csdn-ui/vue";

const amount = ref(65);
</script>
<template>
  <CsdnProgress :percentage="amount" striped stroke-width="14" />
  <CsdnProgress :percentage="amount" type="circle" status="success" />
  <CsdnProgress :percentage="amount" type="dashboard" status="warning" />
  <CsdnSlider v-model="amount" label="完成比例" />
</template>
