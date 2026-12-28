<script setup>
import { ref } from "vue";
import { CsdnSegmented } from "csdn-ui/vue";

const selected = ref("本周");
</script>
<template>
  <CsdnSegmented v-model="selected" :options="['今天', '本周', '本月', '全年']" />
  <output>
    当前值
    <b>{{ selected }}</b>
  </output>
</template>
