<script setup>
import { ref } from "vue";
import { CvPopconfirm, CvButton, CvTag } from "civicui/vue";
import "civicui/style.css";

const open = ref(false);
const removed = ref(false);
</script>
<template>
  <CvPopconfirm @confirm="removed = true" v-model:visible="open" title="确认移除此标签？">
    <CvButton type="danger" plain>移除标签</CvButton>
  </CvPopconfirm>
  <CvTag v-if="!removed">草稿</CvTag>
  <output>
    确认框可见
    <b>{{ open }}</b>
  </output>
</template>
