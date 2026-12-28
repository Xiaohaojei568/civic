<script setup>
import { ref } from "vue";
import { CsdnDatetimePicker } from "csdn-ui/vue";

const selected = ref("2026-05-12T09:30");
</script>
<template>
  <CsdnDatetimePicker v-model="selected" clearable />
  <output>
    当前值
    <b>{{ selected }}</b>
  </output>
</template>
