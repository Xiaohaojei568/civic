<script setup>
import { ref } from "vue";
import { CvMention } from "civicui/vue";
import "civicui/style.css";

const text = ref("");
const items = ["林澄", "陈可", "许安"];
</script>
<template>
  <CvMention placeholder="输入 @ 选择成员" v-model="text" :options="items" />
  <output>
    输入内容
    <b>{{ text }}</b>
  </output>
</template>
