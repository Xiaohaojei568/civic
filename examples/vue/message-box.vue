<script setup>
import { ref } from "vue";
import { CvButton, CvInput, CvMessageBox } from "civicui/vue";
import "civicui/style.css";

const open = ref(false);
const content = ref("是否保存当前草稿？");
</script>
<template>
  <CvButton type="primary" @click="open = true">显示确认框</CvButton>
  <CvInput v-model="content" label="消息内容" placeholder="消息内容" clearable />
  <CvMessageBox v-model="open" :message="content" title="保存草稿" />
  <output>
    当前可见
    <b>{{ open }}</b>
  </output>
</template>
