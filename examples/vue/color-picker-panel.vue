<script setup>
import { ref } from "vue";
import { CvColorPickerPanel } from "civicui/vue";
import "civicui/style.css";

const color = ref("#6554c0");
const colors = ["#6554c0", "#db5e6b", "#447df5"];
</script>
<template>
  <CvColorPickerPanel v-model="color" :predefine="colors" />
  <output>
    颜色
    <b>{{ color }}</b>
  </output>
</template>
