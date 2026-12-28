<script setup>
import { ref } from "vue";
import { CsdnTimePicker } from "csdn-ui/vue";

const selected = ref(["09:30", "17:30"]);
</script>
<template>
  <CsdnTimePicker is-range v-model="selected" />
  <output>
    当前值
    <b>{{ selected }}</b>
  </output>
</template>
