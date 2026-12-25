<script setup>
import { ref } from "vue";
import { CvTooltip, CvButton, CvSegmented } from "civicui/vue";
import "civicui/style.css";

const open = ref(false);
const placement = ref("top");
</script>
<template>
  <CvTooltip content="下载本地副本" v-model:visible="open" :placement="placement">
    <CvButton icon="download">下载</CvButton>
  </CvTooltip>
  <CvTooltip content="下方提示" placement="bottom">
    <CvButton>悬停查看</CvButton>
  </CvTooltip>
  <CvSegmented v-model="placement" :options="['top', 'right', 'bottom', 'left']" />
  <output>
    第一条提示可见
    <b>{{ open }}</b>
  </output>
</template>
