<script setup>
import { ref } from "vue";
import { CvSplitter, CvSplitterPanel } from "civicui/vue";
import "civicui/style.css";

const widths = ref(["32%", "68%"]);
</script>
<template>
  <CvSplitter v-model="widths" height="145px">
    <CvSplitterPanel min="80" style="background: var(--cv-fill-color-light); padding: 18px">
      文件
    </CvSplitterPanel>
    <CvSplitterPanel min="100" style="padding: 18px">拖动中间的分隔条</CvSplitterPanel>
  </CvSplitter>
  <output>
    面板宽度
    <b>{{ widths }}</b>
  </output>
</template>
