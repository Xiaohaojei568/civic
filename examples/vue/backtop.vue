<script setup>
import { ref } from "vue";
import { CvBacktop, CvInputNumber } from "civicui/vue";
import "civicui/style.css";

const right = ref(40);
</script>
<template>
  <div id="fw-scroll" style="height: 180px; overflow: auto; width: 100%">
    <p style="height: 560px; background: linear-gradient(transparent, #9bbefe)">在此区域向下滚动</p>
    到底了
  </div>
  <CvBacktop :right="right" target="#fw-scroll" visibility-height="60" />
  <label>
    按钮距右侧
    <CvInputNumber v-model="right" min="10" max="160" />
  </label>
</template>
