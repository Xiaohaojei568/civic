<script setup>
import { ref } from "vue";
import { CsdnColor, CsdnColorPicker } from "csdn-ui/vue";

const accent = ref("#5754d9");
</script>
<template>
  <CsdnColor color="var(--csdn-color-primary)">primary</CsdnColor>
  <CsdnColor color="var(--csdn-color-success)">success</CsdnColor>
  <CsdnColor color="var(--csdn-color-warning)">warning</CsdnColor>
  <CsdnColor color="var(--csdn-color-danger)">danger</CsdnColor>
  <CsdnColor color="var(--csdn-color-info)">info</CsdnColor>
  <CsdnColorPicker v-model="accent" />
  <CsdnColor :color="accent">{{ accent }}</CsdnColor>
</template>
