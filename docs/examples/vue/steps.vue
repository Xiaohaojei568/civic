<script setup>
import { ref } from "vue";
import { CsdnSteps, CsdnStep, CsdnButton, CsdnInputNumber } from "csdn-ui/vue";

const step = ref(1);
</script>
<template>
  <CsdnSteps :active="step">
    <CsdnStep title="创建" description="填写信息" />
    <CsdnStep title="确认" description="核对内容" />
    <CsdnStep title="完成" description="发布项目" />
  </CsdnSteps>
  <CsdnButton @click="step = (step + 1) % 4">下一步</CsdnButton>
  <label>
    步骤索引
    <CsdnInputNumber v-model="step" min="0" max="3" />
  </label>
</template>
