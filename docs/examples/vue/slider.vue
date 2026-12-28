<script setup>
import { ref } from "vue";
import { CsdnSlider } from "csdn-ui/vue";

const value = ref(35);
const range = ref([20, 75]);
</script>
<template>
  <CsdnSlider v-model="value" step="5" show-input />
  <CsdnSlider range v-model="range" />
  <output>
    区间
    <b>{{ range }}</b>
  </output>
</template>
