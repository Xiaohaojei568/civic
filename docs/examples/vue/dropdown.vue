<script setup>
import { ref } from "vue";
import { CsdnDropdown, CsdnDropdownItem } from "csdn-ui/vue";

const action = ref("");
const open = ref(false);
</script>
<template>
  <CsdnDropdown v-model="action" v-model:visible="open" label="更多操作">
    <CsdnDropdownItem command="复制">复制</CsdnDropdownItem>
    <CsdnDropdownItem command="重命名">重命名</CsdnDropdownItem>
    <CsdnDropdownItem disabled>删除</CsdnDropdownItem>
  </CsdnDropdown>
  <output>{{ action }}</output>
</template>
