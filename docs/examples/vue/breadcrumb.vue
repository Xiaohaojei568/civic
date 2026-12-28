<script setup>
import { ref } from "vue";
import { CsdnBreadcrumb, CsdnBreadcrumbItem, CsdnSegmented } from "csdn-ui/vue";

const separator = ref("›");
</script>
<template>
  <CsdnBreadcrumb :separator="separator">
    <CsdnBreadcrumbItem href="/">组件库</CsdnBreadcrumbItem>
    <CsdnBreadcrumbItem href="/#navigation">导航</CsdnBreadcrumbItem>
    <CsdnBreadcrumbItem>面包屑</CsdnBreadcrumbItem>
  </CsdnBreadcrumb>
  <CsdnSegmented v-model="separator" :options="['›', '/', '·']" />
</template>
