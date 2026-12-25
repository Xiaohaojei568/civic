<script setup>
import { ref } from "vue";
import { CvColorPicker, CvButton } from "civicui/vue";
import "civicui/style.css";

const color = ref("#5974e6");
</script>
<template>
  <CvColorPicker v-model="color" />
  <CvButton :color="color">颜色预览</CvButton>
  <output>
    颜色
    <b>{{ color }}</b>
  </output>
</template>
