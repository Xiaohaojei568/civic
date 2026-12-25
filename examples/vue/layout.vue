<script setup>
import { ref } from "vue";
import { CvRow, CvCol, CvBorder, CvInputNumber } from "civicui/vue";
import "civicui/style.css";

const gap = ref(16);
</script>
<template>
  <CvRow :gutter="gap">
    <CvCol span="8"><CvBorder>8 栏</CvBorder></CvCol>
    <CvCol span="16"><CvBorder>16 栏</CvBorder></CvCol>
  </CvRow>
  <CvRow :gutter="gap">
    <CvCol span="12" offset="6"><CvBorder>居中 12 栏</CvBorder></CvCol>
  </CvRow>
  <label>
    列间距
    <CvInputNumber v-model="gap" min="0" max="40" />
  </label>
</template>
