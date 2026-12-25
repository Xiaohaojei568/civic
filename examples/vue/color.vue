<script setup>
import { ref } from "vue";
import { CvColor, CvColorPicker } from "civicui/vue";
import "civicui/style.css";

const accent = ref("#5754d9");
</script>
<template>
  <CvColor color="var(--cv-color-primary)">primary</CvColor>
  <CvColor color="var(--cv-color-success)">success</CvColor>
  <CvColor color="var(--cv-color-warning)">warning</CvColor>
  <CvColor color="var(--cv-color-danger)">danger</CvColor>
  <CvColor color="var(--cv-color-info)">info</CvColor>
  <CvColorPicker v-model="accent" />
  <CvColor :color="accent">{{ accent }}</CvColor>
</template>
