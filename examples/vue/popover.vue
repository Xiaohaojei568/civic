<script setup>
import { ref } from "vue";
import { CvPopover, CvButton, CvInput } from "civicui/vue";
import "civicui/style.css";

const open = ref(false);
const name = ref("林澄");
</script>
<template>
  <CvPopover v-model:visible="open" title="成员信息" trigger="click" placement="bottom">
    <CvButton slot="reference">查看成员</CvButton>
    <div slot="content">
      <b>{{ name }}</b>
      · 产品设计师
    </div>
  </CvPopover>
  <CvInput v-model="name" label="成员姓名" placeholder="成员姓名" clearable />
  <output>
    浮层可见
    <b>{{ open }}</b>
  </output>
</template>
