<script setup>
import { ref } from "vue";
import { CsdnCalendar } from "csdn-ui/vue";

const selected = ref("2026-05-08");
</script>
<template>
  <CsdnCalendar v-model="selected">
    <small slot="2026-05-08" style="display: block">评审</small>
    <small slot="2026-05-15" style="display: block">发布</small>
  </CsdnCalendar>
  <output>
    当前值
    <b>{{ selected }}</b>
  </output>
</template>
