<script setup>
import { ref } from "vue";
import { CvCard, CvButton, CvInput, CvSegmented } from "civicui/vue";
import "civicui/style.css";

const title = ref("项目动态");
const shadow = ref("hover");
</script>
<template>
  <CvCard :header="title" :shadow="shadow" style="max-width: 440px">
    导航页面已完成，等待设计评审。
    <CvButton slot="footer" type="primary" text>查看详情</CvButton>
  </CvCard>
  <CvInput v-model="title" label="卡片标题" placeholder="卡片标题" clearable />
  <CvSegmented v-model="shadow" :options="['always', 'hover', 'never']" />
</template>
