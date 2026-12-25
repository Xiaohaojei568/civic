<script setup>
import { ref } from "vue";
import { CvMenu, CvMenuItem } from "civicui/vue";
import "civicui/style.css";

const current = ref("overview");
</script>
<template>
  <CvMenu mode="horizontal" v-model="current">
    <CvMenuItem index="overview">概览</CvMenuItem>
    <CvMenuItem index="tasks">任务</CvMenuItem>
    <CvMenuItem index="members">成员</CvMenuItem>
  </CvMenu>
  <output>
    当前栏目
    <b>{{ current }}</b>
  </output>
</template>
