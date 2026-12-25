<script setup>
import { ref } from "vue";
import { CvButton, CvDialog, CvInput } from "civicui/vue";
import "civicui/style.css";

const open = ref(false);
const project = ref("Civic UI");
</script>
<template>
  <CvButton @click="open = true" type="primary">打开对话框</CvButton>
  <CvDialog v-model="open" title="编辑项目" width="430px">
    <CvInput v-model="project" label="项目名称" />
  </CvDialog>
  <output>
    项目名称
    <b>{{ project }}</b>
  </output>
</template>
