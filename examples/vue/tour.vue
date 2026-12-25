<script setup>
import { ref } from "vue";
import { CvButton, CvTour, CvTourStep } from "civicui/vue";
import "civicui/style.css";

const show = ref(false);
</script>
<template>
  <CvButton id="fw-create">新建项目</CvButton>
  <CvButton id="fw-share">邀请成员</CvButton>
  <CvButton type="primary" @click="show = true">开始引导</CvButton>
  <CvTour v-model="show">
    <CvTourStep target="#fw-create" title="创建项目">先选择一个模板。</CvTourStep>
    <CvTourStep target="#fw-share" title="添加成员">邀请协作者加入项目。</CvTourStep>
  </CvTour>
  <output>
    引导中
    <b>{{ show }}</b>
  </output>
</template>
