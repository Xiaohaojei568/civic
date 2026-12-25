<script setup>
import { ref } from "vue";
import { CvAvatar, CvSegmented } from "civicui/vue";
import "civicui/style.css";

const shape = ref("circle");
</script>
<template>
  <CvAvatar :shape="shape" size="large" src="/landscape.svg" alt="山景" />
  <CvAvatar shape="square">林</CvAvatar>
  <CvAvatar :shape="shape" size="small">许</CvAvatar>
  <CvSegmented v-model="shape" :options="['circle', 'square']" />
</template>
