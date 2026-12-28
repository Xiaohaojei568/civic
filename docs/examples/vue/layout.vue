<script setup>
import { ref } from "vue";
import { CsdnRow, CsdnCol, CsdnBorder, CsdnInputNumber } from "csdn-ui/vue";

const gap = ref(16);
</script>
<template>
  <CsdnRow :gutter="gap">
    <CsdnCol span="8"><CsdnBorder>8 栏</CsdnBorder></CsdnCol>
    <CsdnCol span="16"><CsdnBorder>16 栏</CsdnBorder></CsdnCol>
  </CsdnRow>
  <CsdnRow :gutter="gap">
    <CsdnCol span="12" offset="6"><CsdnBorder>居中 12 栏</CsdnBorder></CsdnCol>
  </CsdnRow>
  <label>
    列间距
    <CsdnInputNumber v-model="gap" min="0" max="40" />
  </label>
</template>
