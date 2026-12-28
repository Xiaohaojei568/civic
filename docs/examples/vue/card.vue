<script setup>
import { ref } from "vue";
import { CsdnCard, CsdnButton, CsdnInput, CsdnSegmented } from "csdn-ui/vue";

const title = ref("项目动态");
const shadow = ref("hover");
</script>
<template>
  <CsdnCard :header="title" :shadow="shadow" style="max-width: 440px">
    导航页面已完成，等待设计评审。
    <CsdnButton slot="footer" type="primary" text>查看详情</CsdnButton>
  </CsdnCard>
  <CsdnInput v-model="title" label="卡片标题" placeholder="卡片标题" clearable />
  <CsdnSegmented v-model="shadow" :options="['always', 'hover', 'never']" />
</template>
