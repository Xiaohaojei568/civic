<script setup>
import { ref } from "vue";
import { CsdnInputOtp, CsdnSwitch } from "csdn-ui/vue";

const code = ref("");
const mask = ref(false);
</script>
<template>
  <CsdnInputOtp length="6" v-model="code" :mask="mask" />
  <output>
    已输入
    <span>{{ code.length }}</span>
    / 6 位
  </output>
  <CsdnSwitch v-model="mask" active-text="隐藏数字" />
</template>
