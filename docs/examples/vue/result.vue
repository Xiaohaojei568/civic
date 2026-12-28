<script setup>
import { ref } from "vue";
import { CsdnResult, CsdnLink, CsdnInput, CsdnSegmented } from "csdn-ui/vue";

const status = ref("success");
const title = ref("创建成功");
</script>
<template>
  <CsdnResult :icon="status" :title="title">
    <CsdnLink slot="extra" href="/">回到组件总览</CsdnLink>
  </CsdnResult>
  <CsdnInput v-model="title" label="操作结果" placeholder="操作结果" clearable />
  <CsdnSegmented v-model="status" :options="['success', 'warning', 'error']" />
</template>
