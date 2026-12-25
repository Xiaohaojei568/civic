<script setup>
import { ref } from "vue";
import { CvTimeSelect } from "civicui/vue";
import "civicui/style.css";

const selected = ref("09:00");
</script>
<template>
  <CvTimeSelect start="08:30" step="00:15" end="11:30" v-model="selected" />
  <output>
    当前值
    <b>{{ selected }}</b>
  </output>
</template>
