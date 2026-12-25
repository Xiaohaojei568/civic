<script setup>
import { ref } from "vue";
import { CvInputTag } from "civicui/vue";
import "civicui/style.css";

const selected = ref(["Civic UI", "设计"]);
</script>
<template>
  <CvInputTag v-model="selected" max="6" placeholder="输入后按回车" />
  <output>
    当前值
    <b>{{ selected }}</b>
  </output>
</template>
