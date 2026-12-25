<script setup>
import { ref } from "vue";
import { CvIcon, CvInputNumber, CvColorPicker } from "civicui/vue";
import "civicui/style.css";

const size = ref(24);
const color = ref("#5754d9");
</script>
<template>
  <CvIcon name="search" :size="size" :color="color" />
  <CvIcon name="plus" :size="size" :color="color" />
  <CvIcon name="check" :size="size" :color="color" />
  <CvIcon name="edit" :size="size" :color="color" />
  <CvIcon name="delete" :size="size" :color="color" />
  <CvIcon name="download" :size="size" :color="color" />
  <CvIcon name="upload" :size="size" :color="color" />
  <CvIcon name="arrow-right" :size="size" :color="color" />
  <label>
    尺寸
    <CvInputNumber v-model="size" min="12" max="48" />
  </label>
  <CvColorPicker v-model="color" />
</template>
