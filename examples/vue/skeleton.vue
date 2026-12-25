<script setup>
import { ref } from "vue";
import { CvSwitch, CvSkeleton, CvCard } from "civicui/vue";
import "civicui/style.css";

const busy = ref(true);
</script>
<template>
  <CvSwitch v-model="busy" active-text="加载中" />
  <CvSkeleton :loading="busy" rows="3" animated>
    <CvCard header="项目周报">已完成本周任务。</CvCard>
  </CvSkeleton>
</template>
