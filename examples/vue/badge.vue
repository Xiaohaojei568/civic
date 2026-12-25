<script setup>
import { ref } from "vue";
import { CvBadge, CvButton, CvInputNumber, CvSwitch } from "civicui/vue";
import "civicui/style.css";

const count = ref(8);
const hide = ref(false);
</script>
<template>
  <CvBadge :value="count" :hide="hide"><CvButton>评论</CvButton></CvBadge>
  <CvBadge value="123" max="99" type="warning"><CvButton>消息</CvButton></CvBadge>
  <CvBadge is-dot><CvButton>通知</CvButton></CvBadge>
  <label>
    评论数
    <CvInputNumber v-model="count" min="0" max="150" />
  </label>
  <CvSwitch v-model="hide" active-text="隐藏评论数" />
</template>
