<script setup>
import { ref } from "vue";
import { CsdnMenu, CsdnMenuItem } from "csdn-ui/vue";

const current = ref("overview");
</script>
<template>
  <CsdnMenu mode="horizontal" v-model="current">
    <CsdnMenuItem index="overview">概览</CsdnMenuItem>
    <CsdnMenuItem index="tasks">任务</CsdnMenuItem>
    <CsdnMenuItem index="members">成员</CsdnMenuItem>
  </CsdnMenu>
  <output>
    当前栏目
    <b>{{ current }}</b>
  </output>
</template>
