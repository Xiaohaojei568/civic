<script setup>
import { ref } from "vue";
import { CvTimePicker } from "civicui/vue";
import "civicui/style.css";

const selected = ref(["09:30", "17:30"]);
</script>
<template>
  <CvTimePicker is-range v-model="selected" />
  <output>
    当前值
    <b>{{ selected }}</b>
  </output>
</template>
