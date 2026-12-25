<script setup>
import { ref } from "vue";
import { CvResult, CvLink, CvInput, CvSegmented } from "civicui/vue";
import "civicui/style.css";

const status = ref("success");
const title = ref("创建成功");
</script>
<template>
  <CvResult :icon="status" :title="title">
    <CvLink slot="extra" href="/">回到组件总览</CvLink>
  </CvResult>
  <CvInput v-model="title" label="操作结果" placeholder="操作结果" clearable />
  <CvSegmented v-model="status" :options="['success', 'warning', 'error']" />
</template>
