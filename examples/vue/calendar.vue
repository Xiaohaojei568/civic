<script setup>
import { ref } from "vue";
import { CvCalendar } from "civicui/vue";
import "civicui/style.css";

const selected = ref("2026-05-08");
</script>
<template>
  <CvCalendar v-model="selected">
    <small slot="2026-05-08" style="display: block">评审</small>
    <small slot="2026-05-15" style="display: block">发布</small>
  </CvCalendar>
  <output>
    当前值
    <b>{{ selected }}</b>
  </output>
</template>
