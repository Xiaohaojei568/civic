<script setup>
import { ref } from "vue";
import { CvCheckbox, CvCheckboxGroup } from "civicui/vue";
import "civicui/style.css";

const send = ref(true);
const teams = ref(["设计"]);
</script>
<template>
  <CvCheckbox v-model="send">发送邮件</CvCheckbox>
  <CvCheckboxGroup v-model="teams" max="2">
    <CvCheckbox value="设计">设计</CvCheckbox>
    <CvCheckbox value="研发">研发</CvCheckbox>
    <CvCheckbox value="测试">测试</CvCheckbox>
  </CvCheckboxGroup>
  <output>
    已选
    <b>{{ teams }}</b>
  </output>
</template>
