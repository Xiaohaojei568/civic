<script setup>
import { ref } from "vue";
import { CsdnWatermark, CsdnInput, CsdnInputNumber } from "csdn-ui/vue";

const text = ref("CSDN UI · 预览");
const angle = ref(-18);
</script>
<template>
  <CsdnWatermark :content="text" :rotate="angle" :gap="[50, 40]">
    <div style="height: 220px; background: var(--csdn-fill-color-light); padding: 24px">
      产品设计稿
    </div>
  </CsdnWatermark>
  <CsdnInput v-model="text" label="水印内容" placeholder="水印内容" clearable />
  <label>
    角度
    <CsdnInputNumber v-model="angle" min="-90" max="90" />
  </label>
</template>
