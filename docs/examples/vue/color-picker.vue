<script setup>
import { ref } from "vue";
import { CsdnColorPicker, CsdnButton } from "csdn-ui/vue";

const color = ref("#5974e6");
</script>
<template>
  <CsdnColorPicker v-model="color" />
  <CsdnButton :color="color">颜色预览</CsdnButton>
  <output>
    颜色
    <b>{{ color }}</b>
  </output>
</template>
