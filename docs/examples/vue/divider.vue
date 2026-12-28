<script setup>
import { ref } from "vue";
import { CsdnDivider, CsdnSegmented } from "csdn-ui/vue";

const position = ref("left");
</script>
<template>
  <CsdnDivider :content-position="position">项目成员</CsdnDivider>
  <span>林澄</span>
  <CsdnDivider direction="vertical" />
  <span>陈可</span>
  <CsdnDivider border-style="dashed" />
  <CsdnSegmented v-model="position" :options="['left', 'center', 'right']" />
</template>
