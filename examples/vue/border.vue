<script setup>
import { ref } from "vue";
import { CvBorder, CvSegmented, CvColorPicker } from "civicui/vue";
import "civicui/style.css";

const style = ref("solid");
const tone = ref("#5754d9");
</script>
<template>
  <CvBorder :type="style" :color="tone">{{ style }}</CvBorder>
  <CvBorder type="dashed" color="var(--cv-color-primary)">虚线</CvBorder>
  <CvBorder type="dotted" width="2px" radius="14px">点线</CvBorder>
  <CvSegmented v-model="style" :options="['solid', 'dashed', 'dotted']" />
  <CvColorPicker v-model="tone" />
</template>
