<script setup>
import { ref } from "vue";
import { CvInputNumber } from "civicui/vue";
import "civicui/style.css";

const qty = ref(3);
const price = ref(1.5);
</script>
<template>
  <CvInputNumber min="1" max="10" v-model="qty" />
  <CvInputNumber v-model="price" step="0.25" precision="2" />
  <output>
    数量
    <b>{{ qty }}</b>
  </output>
  <output>
    单价
    <b>{{ price }}</b>
  </output>
</template>
