<script setup>
import { ref } from "vue";
import { CvDropdown, CvDropdownItem } from "civicui/vue";
import "civicui/style.css";

const action = ref("");
const open = ref(false);
</script>
<template>
  <CvDropdown v-model="action" v-model:visible="open" label="更多操作">
    <CvDropdownItem command="复制">复制</CvDropdownItem>
    <CvDropdownItem command="重命名">重命名</CvDropdownItem>
    <CvDropdownItem disabled>删除</CvDropdownItem>
  </CvDropdown>
  <output>{{ action }}</output>
</template>
