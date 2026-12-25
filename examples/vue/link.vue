<script setup>
import { ref } from "vue";
import { CvLink, CvSwitch } from "civicui/vue";
import "civicui/style.css";

const locked = ref(false);
</script>
<template>
  <CvLink :disabled="locked" href="/">组件目录</CvLink>
  <CvLink :disabled="locked" type="success" href="/examples/button.html" underline="always">
    查看按钮
  </CvLink>
  <CvLink disabled>暂不可用</CvLink>
  <CvSwitch v-model="locked" active-text="禁用链接" />
</template>
