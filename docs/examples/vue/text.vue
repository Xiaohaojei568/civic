<script setup>
import { ref } from "vue";
import { CsdnText, CsdnInput, CsdnSwitch } from "csdn-ui/vue";

const title = ref("常规文本");
const truncate = ref(true);
</script>
<template>
  <CsdnText>{{ title }}</CsdnText>
  <CsdnText type="primary" size="large">主要文本</CsdnText>
  <CsdnText type="danger">错误提示</CsdnText>
  <CsdnText :truncated="truncate" style="width: 140px">过长的单行文字会在这里自动省略</CsdnText>
  <CsdnInput v-model="title" label="输入文本" placeholder="输入文本" clearable />
  <CsdnSwitch v-model="truncate" active-text="单行省略" />
</template>
