<script setup>
import { ref } from "vue";
import { CvDatePickerPanel } from "civicui/vue";
import "civicui/style.css";

const date = ref("");
</script>
<template>
  <CvDatePickerPanel v-model="date" />
  <output>{{ date }}</output>
</template>
