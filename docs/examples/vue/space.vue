<script setup>
import { ref } from "vue";
import { CsdnSpace, CsdnButton, CsdnTag, CsdnInputNumber } from "csdn-ui/vue";

const gap = ref(18);
</script>
<template>
  <CsdnSpace :size="gap" wrap>
    <CsdnButton>上一步</CsdnButton>
    <CsdnButton type="primary">下一步</CsdnButton>
  </CsdnSpace>
  <CsdnSpace direction="vertical" size="small">
    <CsdnTag>未读</CsdnTag>
    <CsdnTag type="success">完成</CsdnTag>
  </CsdnSpace>
  <label>
    间距
    <CsdnInputNumber v-model="gap" min="0" max="48" />
  </label>
</template>
