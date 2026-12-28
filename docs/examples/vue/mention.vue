<script setup>
import { ref } from "vue";
import { CsdnMention } from "csdn-ui/vue";

const text = ref("");
const items = ["林澄", "陈可", "许安"];
</script>
<template>
  <CsdnMention placeholder="输入 @ 选择成员" v-model="text" :options="items" />
  <output>
    输入内容
    <b>{{ text }}</b>
  </output>
</template>
