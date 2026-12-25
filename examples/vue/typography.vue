<script setup>
import { ref } from "vue";
import { CvTypography, CvInputNumber } from "civicui/vue";
import "civicui/style.css";

const size = ref(26);
</script>
<template>
  <div>
    <CvTypography :size="size" weight="700">页面标题</CvTypography>
    <br />
    <CvTypography size="18" weight="600">小节标题</CvTypography>
    <br />
    <CvTypography size="14" line-height="2">清晰的字号与行距让长段落更易阅读。</CvTypography>
  </div>
  <label>
    标题字号
    <CvInputNumber v-model="size" min="16" max="48" />
  </label>
</template>
