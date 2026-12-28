<script setup>
import { ref } from "vue";
import { CsdnIcon, CsdnInputNumber, CsdnColorPicker } from "csdn-ui/vue";

const size = ref(24);
const color = ref("#5754d9");
</script>
<template>
  <CsdnIcon name="search" :size="size" :color="color" />
  <CsdnIcon name="plus" :size="size" :color="color" />
  <CsdnIcon name="check" :size="size" :color="color" />
  <CsdnIcon name="edit" :size="size" :color="color" />
  <CsdnIcon name="delete" :size="size" :color="color" />
  <CsdnIcon name="download" :size="size" :color="color" />
  <CsdnIcon name="upload" :size="size" :color="color" />
  <CsdnIcon name="arrow-right" :size="size" :color="color" />
  <label>
    尺寸
    <CsdnInputNumber v-model="size" min="12" max="48" />
  </label>
  <CsdnColorPicker v-model="color" />
</template>
