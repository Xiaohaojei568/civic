<script setup>
import { ref } from "vue";
import { CsdnEmpty, CsdnLink, CsdnInput } from "csdn-ui/vue";

const hint = ref("暂无收藏");
</script>
<template>
  <CsdnEmpty :description="hint">
    <CsdnLink href="/">前往组件目录</CsdnLink>
  </CsdnEmpty>
  <CsdnInput v-model="hint" label="空状态文案" placeholder="空状态文案" clearable />
</template>
