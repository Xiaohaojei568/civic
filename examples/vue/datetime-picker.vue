<script setup>
import { ref } from "vue";
import { CvDatetimePicker } from "civicui/vue";
import "civicui/style.css";

const selected = ref("2026-05-12T09:30");
</script>
<template>
  <CvDatetimePicker v-model="selected" clearable />
  <output>
    当前值
    <b>{{ selected }}</b>
  </output>
</template>
