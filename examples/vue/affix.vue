<script setup>
import { ref } from "vue";
import { CvAffix, CvButton, CvInputNumber } from "civicui/vue";
import "civicui/style.css";

const offset = ref(6);
</script>
<template>
  <div style="height: 184px; width: 100%; overflow: auto">
    <p style="padding: 20px">向下滚动以查看固定效果</p>
    <CvAffix :offset="offset"><CvButton type="primary">固定操作</CvButton></CvAffix>
    <div style="height: 480px; background: linear-gradient(transparent, #9bbefe)" />
  </div>
  <label>
    顶部偏移
    <CvInputNumber v-model="offset" min="0" max="100" />
  </label>
</template>
