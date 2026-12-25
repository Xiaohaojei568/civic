<script setup>
import { ref } from "vue";
import { CvProgress, CvSlider } from "civicui/vue";
import "civicui/style.css";

const amount = ref(65);
</script>
<template>
  <CvProgress :percentage="amount" striped stroke-width="14" />
  <CvProgress :percentage="amount" type="circle" status="success" />
  <CvProgress :percentage="amount" type="dashboard" status="warning" />
  <CvSlider v-model="amount" label="完成比例" />
</template>
