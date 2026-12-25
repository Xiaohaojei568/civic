<script setup>
import { ref } from "vue";
import { CvInputNumber, CvButton } from "civicui/vue";
import "civicui/style.css";
const qty = ref(3);
</script>

<template>
  <CvInputNumber v-model="qty" :min="0" />
  <CvButton type="primary" @click="qty++">增加</CvButton>
  <output>数量 {{ qty }}</output>
</template>
