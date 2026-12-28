<script setup>
import { ref } from "vue";
import { CsdnButton, CsdnDrawer, CsdnCard, CsdnSegmented } from "csdn-ui/vue";

const open = ref(false);
const direction = ref("rtl");
</script>
<template>
  <CsdnButton @click="open = true">查看详情</CsdnButton>
  <CsdnDrawer v-model="open" title="项目详情" :direction="direction" size="360px">
    <CsdnCard header="CSDN UI">原生 Web Components 组件库</CsdnCard>
  </CsdnDrawer>
  <CsdnSegmented v-model="direction" :options="['rtl', 'ltr', 'ttb', 'btt']" />
</template>
