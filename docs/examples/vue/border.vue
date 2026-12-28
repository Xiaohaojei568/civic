<script setup>
import { ref } from "vue";
import { CsdnBorder, CsdnSegmented, CsdnColorPicker } from "csdn-ui/vue";

const style = ref("solid");
const tone = ref("#5754d9");
</script>
<template>
  <CsdnBorder :type="style" :color="tone">{{ style }}</CsdnBorder>
  <CsdnBorder type="dashed" color="var(--csdn-color-primary)">虚线</CsdnBorder>
  <CsdnBorder type="dotted" width="2px" radius="14px">点线</CsdnBorder>
  <CsdnSegmented v-model="style" :options="['solid', 'dashed', 'dotted']" />
  <CsdnColorPicker v-model="tone" />
</template>
