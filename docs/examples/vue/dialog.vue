<script setup>
import { ref } from "vue";
import { CsdnButton, CsdnDialog, CsdnInput } from "csdn-ui/vue";

const open = ref(false);
const project = ref("CSDN UI");
</script>
<template>
  <CsdnButton @click="open = true" type="primary">打开对话框</CsdnButton>
  <CsdnDialog v-model="open" title="编辑项目" width="430px">
    <CsdnInput v-model="project" label="项目名称" />
  </CsdnDialog>
  <output>
    项目名称
    <b>{{ project }}</b>
  </output>
</template>
