<script setup>
import { ref } from "vue";
import { CvEmpty, CvLink, CvInput } from "civicui/vue";
import "civicui/style.css";

const hint = ref("暂无收藏");
</script>
<template>
  <CvEmpty :description="hint">
    <CvLink href="/">前往组件目录</CvLink>
  </CvEmpty>
  <CvInput v-model="hint" label="空状态文案" placeholder="空状态文案" clearable />
</template>
