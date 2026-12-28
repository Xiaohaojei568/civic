<script setup>
import { ref } from "vue";
import { CsdnTypography, CsdnInputNumber } from "csdn-ui/vue";

const size = ref(26);
</script>
<template>
  <div>
    <CsdnTypography :size="size" weight="700">页面标题</CsdnTypography>
    <br />
    <CsdnTypography size="18" weight="600">小节标题</CsdnTypography>
    <br />
    <CsdnTypography size="14" line-height="2">清晰的字号与行距让长段落更易阅读。</CsdnTypography>
  </div>
  <label>
    标题字号
    <CsdnInputNumber v-model="size" min="16" max="48" />
  </label>
</template>
