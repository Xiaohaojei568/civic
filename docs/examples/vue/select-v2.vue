<script setup>
import { ref } from "vue";
import { CsdnSelectV2 } from "csdn-ui/vue";

const selected = ref("");
const items = Array.from({ length: 10000 }, (_, i) => ({
  label: "选项 " + (i + 1),
  code: "ID-" + String(i + 1).padStart(5, "0"),
  value: i + 1,
}));
</script>
<template>
  <CsdnSelectV2 v-model="selected" :options="items" filterable clearable placeholder="搜索编号">
    <template #default="{ item }">
      <span>{{ item.label }}</span>
      <small style="margin-left: auto; opacity: 0.75">{{ item.code }}</small>
    </template>
    <template #label="{ label, index }">{{ label }} · 第 {{ index + 1 }} 项</template>
  </CsdnSelectV2>
  <output>
    编号
    <b>{{ selected }}</b>
  </output>
</template>
