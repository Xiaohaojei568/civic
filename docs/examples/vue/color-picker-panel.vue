<script setup>
import { ref } from "vue";
import { CsdnColorPickerPanel } from "csdn-ui/vue";

const color = ref("#6554c0");
const colors = ["#6554c0", "#db5e6b", "#447df5"];
</script>
<template>
  <CsdnColorPickerPanel v-model="color" :predefine="colors" />
  <output>
    颜色
    <b>{{ color }}</b>
  </output>
</template>
