<script setup>
import { ref } from "vue";
import { CsdnPopover, CsdnButton, CsdnInput } from "csdn-ui/vue";

const open = ref(false);
const name = ref("林澄");
</script>
<template>
  <CsdnPopover v-model:visible="open" title="成员信息" trigger="click" placement="bottom">
    <CsdnButton slot="reference">查看成员</CsdnButton>
    <div slot="content">
      <b>{{ name }}</b>
      · 产品设计师
    </div>
  </CsdnPopover>
  <CsdnInput v-model="name" label="成员姓名" placeholder="成员姓名" clearable />
  <output>
    浮层可见
    <b>{{ open }}</b>
  </output>
</template>
