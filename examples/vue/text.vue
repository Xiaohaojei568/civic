<script setup>
import { ref } from "vue";
import { CvText, CvInput, CvSwitch } from "civicui/vue";
import "civicui/style.css";

const title = ref("常规文本");
const truncate = ref(true);
</script>
<template>
  <CvText>{{ title }}</CvText>
  <CvText type="primary" size="large">主要文本</CvText>
  <CvText type="danger">错误提示</CvText>
  <CvText :truncated="truncate" style="width: 140px">过长的单行文字会在这里自动省略</CvText>
  <CvInput v-model="title" label="输入文本" placeholder="输入文本" clearable />
  <CvSwitch v-model="truncate" active-text="单行省略" />
</template>
