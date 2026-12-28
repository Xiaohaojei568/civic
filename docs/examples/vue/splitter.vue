<script setup>
import { ref } from "vue";
import { CsdnSplitter, CsdnSplitterPanel } from "csdn-ui/vue";

const widths = ref(["32%", "68%"]);
</script>
<template>
  <CsdnSplitter v-model="widths" height="145px">
    <CsdnSplitterPanel min="80" style="background: var(--csdn-fill-color-light); padding: 18px">
      文件
    </CsdnSplitterPanel>
    <CsdnSplitterPanel min="100" style="padding: 18px">拖动中间的分隔条</CsdnSplitterPanel>
  </CsdnSplitter>
  <output>
    面板宽度
    <b>{{ widths }}</b>
  </output>
</template>
