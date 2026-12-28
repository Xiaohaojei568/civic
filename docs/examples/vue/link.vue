<script setup>
import { ref } from "vue";
import { CsdnLink, CsdnSwitch } from "csdn-ui/vue";

const locked = ref(false);
</script>
<template>
  <CsdnLink :disabled="locked" href="/">组件目录</CsdnLink>
  <CsdnLink :disabled="locked" type="success" href="/examples/button.html" underline="always">
    查看按钮
  </CsdnLink>
  <CsdnLink disabled>暂不可用</CsdnLink>
  <CsdnSwitch v-model="locked" active-text="禁用链接" />
</template>
