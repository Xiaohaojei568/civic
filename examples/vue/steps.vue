<script setup>
import { ref } from "vue";
import { CvSteps, CvStep, CvButton, CvInputNumber } from "civicui/vue";
import "civicui/style.css";

const step = ref(1);
</script>
<template>
  <CvSteps :active="step">
    <CvStep title="创建" description="填写信息" />
    <CvStep title="确认" description="核对内容" />
    <CvStep title="完成" description="发布项目" />
  </CvSteps>
  <CvButton @click="step = (step + 1) % 4">下一步</CvButton>
  <label>
    步骤索引
    <CvInputNumber v-model="step" min="0" max="3" />
  </label>
</template>
