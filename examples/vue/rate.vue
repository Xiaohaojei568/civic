<script setup>
import { ref } from "vue";
import { CvRate } from "civicui/vue";
import "civicui/style.css";

const rating = ref(3.5);
</script>
<template>
  <CvRate v-model="rating" allow-half show-score clearable />
  <CvRate :value="rating" disabled />
  <output>
    评分
    <b>{{ rating }}</b>
  </output>
</template>
