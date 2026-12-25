<script setup>
import { ref } from "vue";
import { CvPageHeader, CvButton, CvInput } from "civicui/vue";
import "civicui/style.css";

const title = ref("项目详情");
</script>
<template>
  <CvPageHeader @back="title = '返回列表'" title="返回" :content="title">
    <CvButton slot="extra" type="primary">编辑</CvButton>
  </CvPageHeader>
  <CvInput v-model="title" label="标题" placeholder="标题" clearable />
</template>
