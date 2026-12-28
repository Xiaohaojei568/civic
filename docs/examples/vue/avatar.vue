<script setup>
import { ref } from "vue";
import { CsdnAvatar, CsdnSegmented } from "csdn-ui/vue";

const shape = ref("circle");
</script>
<template>
  <CsdnAvatar :shape="shape" size="large" src="/landscape.svg" alt="山景" />
  <CsdnAvatar shape="square">林</CsdnAvatar>
  <CsdnAvatar :shape="shape" size="small">许</CsdnAvatar>
  <CsdnSegmented v-model="shape" :options="['circle', 'square']" />
</template>
