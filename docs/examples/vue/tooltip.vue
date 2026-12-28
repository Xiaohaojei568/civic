<script setup>
import { ref } from "vue";
import { CsdnTooltip, CsdnButton, CsdnSegmented } from "csdn-ui/vue";

const open = ref(false);
const placement = ref("top");
</script>
<template>
  <CsdnTooltip content="下载本地副本" v-model:visible="open" :placement="placement">
    <CsdnButton icon="download">下载</CsdnButton>
  </CsdnTooltip>
  <CsdnTooltip content="下方提示" placement="bottom">
    <CsdnButton>悬停查看</CsdnButton>
  </CsdnTooltip>
  <CsdnSegmented v-model="placement" :options="['top', 'right', 'bottom', 'left']" />
  <output>
    第一条提示可见
    <b>{{ open }}</b>
  </output>
</template>
