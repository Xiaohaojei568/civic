<script setup>
import { ref } from "vue";
import { CsdnButton, CsdnInput, CsdnMessage } from "csdn-ui/vue";

const open = ref(false);
const content = ref("保存成功");
</script>
<template>
  <CsdnButton type="primary" @click="open = true">显示消息</CsdnButton>
  <CsdnInput v-model="content" label="消息内容" placeholder="消息内容" clearable />
  <CsdnMessage v-model="open" :message="content" type="success" show-close duration="3000" />
  <output>
    当前可见
    <b>{{ open }}</b>
  </output>
</template>
