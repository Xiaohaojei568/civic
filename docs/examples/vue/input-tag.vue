<script setup>
import { ref } from "vue";
import { CsdnInputTag } from "csdn-ui/vue";

const selected = ref(["CSDN UI", "设计"]);
</script>
<template>
  <CsdnInputTag v-model="selected" max="6" placeholder="输入后按回车" />
  <output>
    当前值
    <b>{{ selected }}</b>
  </output>
</template>
