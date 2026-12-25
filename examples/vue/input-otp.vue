<script setup>
import { ref } from "vue";
import { CvInputOtp, CvSwitch } from "civicui/vue";
import "civicui/style.css";

const code = ref("");
const mask = ref(false);
</script>
<template>
  <CvInputOtp length="6" v-model="code" :mask="mask" />
  <output>
    已输入
    <span>{{ code.length }}</span>
    / 6 位
  </output>
  <CvSwitch v-model="mask" active-text="隐藏数字" />
</template>
