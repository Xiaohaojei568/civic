<script setup>
import { ref } from "vue";
import { CsdnButton, CsdnInput, CsdnNotification } from "csdn-ui/vue";

const open = ref(false);
const content = ref("组件示例已更新。");
</script>
<template>
  <CsdnButton type="primary" @click="open = true">显示通知</CsdnButton>
  <CsdnInput v-model="content" label="消息内容" placeholder="消息内容" clearable />
  <CsdnNotification v-model="open" :message="content" type="success" show-close duration="3000" />
  <output>
    当前可见
    <b>{{ open }}</b>
  </output>
</template>
