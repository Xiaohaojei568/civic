<script setup>
import { ref } from "vue";
import { CvSlider } from "civicui/vue";
import "civicui/style.css";

const value = ref(35);
const range = ref([20, 75]);
</script>
<template>
  <CvSlider v-model="value" step="5" show-input />
  <CvSlider range v-model="range" />
  <output>
    区间
    <b>{{ range }}</b>
  </output>
</template>
