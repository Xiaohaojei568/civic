<script setup>
import { ref } from "vue";
import { CsdnPageHeader, CsdnButton, CsdnInput } from "csdn-ui/vue";

const title = ref("项目详情");
</script>
<template>
  <CsdnPageHeader @back="title = '返回列表'" title="返回" :content="title">
    <CsdnButton slot="extra" type="primary">编辑</CsdnButton>
  </CsdnPageHeader>
  <CsdnInput v-model="title" label="标题" placeholder="标题" clearable />
</template>
