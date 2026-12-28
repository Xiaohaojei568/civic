<script setup>
import { ref } from "vue";
import { CsdnSwitch, CsdnSkeleton, CsdnCard } from "csdn-ui/vue";

const busy = ref(true);
</script>
<template>
  <CsdnSwitch v-model="busy" active-text="加载中" />
  <CsdnSkeleton :loading="busy" rows="3" animated>
    <CsdnCard header="项目周报">已完成本周任务。</CsdnCard>
  </CsdnSkeleton>
</template>
