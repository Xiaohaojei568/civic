<script setup>
import { ref } from "vue";
import { CsdnCheckbox, CsdnCheckboxGroup } from "csdn-ui/vue";

const send = ref(true);
const teams = ref(["设计"]);
</script>
<template>
  <CsdnCheckbox v-model="send">发送邮件</CsdnCheckbox>
  <CsdnCheckboxGroup v-model="teams" max="2">
    <CsdnCheckbox value="设计">设计</CsdnCheckbox>
    <CsdnCheckbox value="研发">研发</CsdnCheckbox>
    <CsdnCheckbox value="测试">测试</CsdnCheckbox>
  </CsdnCheckboxGroup>
  <output>
    已选
    <b>{{ teams }}</b>
  </output>
</template>
