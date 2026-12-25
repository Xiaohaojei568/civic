<script setup>
import { ref } from "vue";
import { CvWatermark, CvInput, CvInputNumber } from "civicui/vue";
import "civicui/style.css";

const text = ref("Civic UI · 预览");
const angle = ref(-18);
</script>
<template>
  <CvWatermark :content="text" :rotate="angle" :gap="[50, 40]">
    <div style="height: 220px; background: var(--cv-fill-color-light); padding: 24px">
      产品设计稿
    </div>
  </CvWatermark>
  <CvInput v-model="text" label="水印内容" placeholder="水印内容" clearable />
  <label>
    角度
    <CvInputNumber v-model="angle" min="-90" max="90" />
  </label>
</template>
