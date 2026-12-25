<script setup>
import { ref } from "vue";
import { CvButton, CvInput, CvMessage } from "civicui/vue";
import "civicui/style.css";

const open = ref(false);
const content = ref("保存成功");
</script>
<template>
  <CvButton type="primary" @click="open = true">显示消息</CvButton>
  <CvInput v-model="content" label="消息内容" placeholder="消息内容" clearable />
  <CvMessage v-model="open" :message="content" type="success" show-close duration="3000" />
  <output>
    当前可见
    <b>{{ open }}</b>
  </output>
</template>
