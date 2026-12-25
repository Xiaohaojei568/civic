<script setup>
import { ref } from "vue";
import { CvInput } from "civicui/vue";
import "civicui/style.css";

const title = ref("");
const password = ref("");
const notes = ref("");
</script>
<template>
  <CvInput v-model="title" placeholder="请输入标题" clearable maxlength="24" show-word-limit />
  <CvInput v-model="password" type="password" placeholder="密码显示切换" show-password />
  <CvInput v-model="notes" type="textarea" rows="3" placeholder="填写备注" />
  <output>
    标题预览
    <b>{{ title }}</b>
  </output>
</template>
