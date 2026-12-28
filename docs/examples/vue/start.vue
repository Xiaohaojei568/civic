<script setup>
import { ref } from "vue";
import { CsdnInputNumber, CsdnButton } from "csdn-ui/vue";
const qty = ref(3);
</script>

<template>
  <CsdnInputNumber v-model="qty" :min="0" />
  <CsdnButton type="primary" @click="qty++">增加</CsdnButton>
  <output>数量 {{ qty }}</output>
</template>
