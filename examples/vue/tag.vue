<script setup>
import { ref } from "vue";
import { CvTag, CvSwitch, CvSegmented } from "civicui/vue";
import "civicui/style.css";

const closable = ref(true);
const tone = ref("primary");
</script>
<template>
  <CvTag :type="tone" :closable="closable">设计</CvTag>
  <CvTag type="success" effect="dark" :closable="closable">完成</CvTag>
  <CvTag type="warning" effect="plain" round>待确认</CvTag>
  <CvSwitch v-model="closable" active-text="允许关闭" />
  <CvSegmented v-model="tone" :options="['primary', 'success', 'danger']" />
</template>
