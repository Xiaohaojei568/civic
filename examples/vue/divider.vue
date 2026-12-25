<script setup>
import { ref } from "vue";
import { CvDivider, CvSegmented } from "civicui/vue";
import "civicui/style.css";

const position = ref("left");
</script>
<template>
  <CvDivider :content-position="position">项目成员</CvDivider>
  <span>林澄</span>
  <CvDivider direction="vertical" />
  <span>陈可</span>
  <CvDivider border-style="dashed" />
  <CvSegmented v-model="position" :options="['left', 'center', 'right']" />
</template>
