<script setup>
import { ref } from "vue";
import { CvAnchor, CvAnchorLink } from "civicui/vue";
import "civicui/style.css";

const href = ref("#fw-part-a");
</script>
<template>
  <CvAnchor v-model="href" direction="horizontal">
    <CvAnchorLink href="#fw-part-a" title="概览" />
    <CvAnchorLink href="#fw-part-b" title="使用方式" />
  </CvAnchor>
  <div style="width: 100%; height: 160px; overflow: auto">
    <div
      style="height: 170px; padding: 20px; background: var(--cv-fill-color-light)"
      id="fw-part-a"
    >
      第一节 · 概览
    </div>
    <div style="height: 170px; padding: 20px" id="fw-part-b">第二节 · 使用方式</div>
  </div>
  <output>
    当前锚点
    <b>{{ href }}</b>
  </output>
</template>
