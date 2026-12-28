<script setup>
import { ref } from "vue";
import { CsdnInput } from "csdn-ui/vue";

const title = ref("");
const password = ref("");
const notes = ref("");
</script>
<template>
  <CsdnInput v-model="title" placeholder="请输入标题" clearable maxlength="24" show-word-limit />
  <CsdnInput v-model="password" type="password" placeholder="密码显示切换" show-password />
  <CsdnInput v-model="notes" type="textarea" rows="3" placeholder="填写备注" />
  <output>
    标题预览
    <b>{{ title }}</b>
  </output>
</template>
