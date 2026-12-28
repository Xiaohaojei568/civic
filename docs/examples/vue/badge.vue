<script setup>
import { ref } from "vue";
import { CsdnBadge, CsdnButton, CsdnInputNumber, CsdnSwitch } from "csdn-ui/vue";

const count = ref(8);
const hide = ref(false);
</script>
<template>
  <CsdnBadge :value="count" :hide="hide"><CsdnButton>评论</CsdnButton></CsdnBadge>
  <CsdnBadge value="123" max="99" type="warning"><CsdnButton>消息</CsdnButton></CsdnBadge>
  <CsdnBadge is-dot><CsdnButton>通知</CsdnButton></CsdnBadge>
  <label>
    评论数
    <CsdnInputNumber v-model="count" min="0" max="150" />
  </label>
  <CsdnSwitch v-model="hide" active-text="隐藏评论数" />
</template>
