<script setup>
import { ref } from "vue";
import { CvSpace, CvButton, CvTag, CvInputNumber } from "civicui/vue";
import "civicui/style.css";

const gap = ref(18);
</script>
<template>
  <CvSpace :size="gap" wrap>
    <CvButton>上一步</CvButton>
    <CvButton type="primary">下一步</CvButton>
  </CvSpace>
  <CvSpace direction="vertical" size="small">
    <CvTag>未读</CvTag>
    <CvTag type="success">完成</CvTag>
  </CvSpace>
  <label>
    间距
    <CvInputNumber v-model="gap" min="0" max="48" />
  </label>
</template>
