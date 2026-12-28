<script setup>
import { ref } from "vue";
import { CsdnButton, CsdnInput, CsdnMessageBox } from "csdn-ui/vue";

const open = ref(false);
const content = ref("是否保存当前草稿？");
</script>
<template>
  <CsdnButton type="primary" @click="open = true">显示确认框</CsdnButton>
  <CsdnInput v-model="content" label="消息内容" placeholder="消息内容" clearable />
  <CsdnMessageBox v-model="open" :message="content" title="保存草稿" />
  <output>
    当前可见
    <b>{{ open }}</b>
  </output>
</template>
