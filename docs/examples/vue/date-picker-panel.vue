<script setup>
import { ref } from "vue";
import { CsdnDatePickerPanel } from "csdn-ui/vue";

const date = ref("");
</script>
<template>
  <CsdnDatePickerPanel v-model="date" />
  <output>{{ date }}</output>
</template>
