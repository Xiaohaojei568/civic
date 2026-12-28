<script setup>
import { ref } from "vue";
import { CsdnTag, CsdnSwitch, CsdnSegmented } from "csdn-ui/vue";

const closable = ref(true);
const tone = ref("primary");
</script>
<template>
  <CsdnTag :type="tone" :closable="closable">设计</CsdnTag>
  <CsdnTag type="success" effect="dark" :closable="closable">完成</CsdnTag>
  <CsdnTag type="warning" effect="plain" round>待确认</CsdnTag>
  <CsdnSwitch v-model="closable" active-text="允许关闭" />
  <CsdnSegmented v-model="tone" :options="['primary', 'success', 'danger']" />
</template>
