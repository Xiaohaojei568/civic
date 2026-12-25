<script setup>
import { ref } from "vue";
import { CvButton, CvDrawer, CvCard, CvSegmented } from "civicui/vue";
import "civicui/style.css";

const open = ref(false);
const direction = ref("rtl");
</script>
<template>
  <CvButton @click="open = true">查看详情</CvButton>
  <CvDrawer v-model="open" title="项目详情" :direction="direction" size="360px">
    <CvCard header="Civic UI">原生 Web Components 组件库</CvCard>
  </CvDrawer>
  <CvSegmented v-model="direction" :options="['rtl', 'ltr', 'ttb', 'btt']" />
</template>
