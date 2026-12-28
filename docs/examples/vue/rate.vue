<script setup>
import { ref } from "vue";
import { CsdnRate } from "csdn-ui/vue";

const rating = ref(3.5);
</script>
<template>
  <CsdnRate v-model="rating" allow-half show-score clearable />
  <CsdnRate :value="rating" disabled />
  <output>
    评分
    <b>{{ rating }}</b>
  </output>
</template>
