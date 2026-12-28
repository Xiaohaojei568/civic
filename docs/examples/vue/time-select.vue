<script setup>
import { ref } from "vue";
import { CsdnTimeSelect } from "csdn-ui/vue";

const selected = ref("09:00");
</script>
<template>
  <CsdnTimeSelect start="08:30" step="00:15" end="11:30" v-model="selected" />
  <output>
    当前值
    <b>{{ selected }}</b>
  </output>
</template>
