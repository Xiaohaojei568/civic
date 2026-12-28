<script setup>
import { ref } from "vue";
import { CsdnPopconfirm, CsdnButton, CsdnTag } from "csdn-ui/vue";

const open = ref(false);
const removed = ref(false);
</script>
<template>
  <CsdnPopconfirm @confirm="removed = true" v-model:visible="open" title="确认移除此标签？">
    <CsdnButton type="danger" plain>移除标签</CsdnButton>
  </CsdnPopconfirm>
  <CsdnTag v-if="!removed">草稿</CsdnTag>
  <output>
    确认框可见
    <b>{{ open }}</b>
  </output>
</template>
