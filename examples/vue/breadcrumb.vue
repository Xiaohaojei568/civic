<script setup>
import { ref } from "vue";
import { CvBreadcrumb, CvBreadcrumbItem, CvSegmented } from "civicui/vue";
import "civicui/style.css";

const separator = ref("›");
</script>
<template>
  <CvBreadcrumb :separator="separator">
    <CvBreadcrumbItem href="/">组件库</CvBreadcrumbItem>
    <CvBreadcrumbItem href="/#navigation">导航</CvBreadcrumbItem>
    <CvBreadcrumbItem>面包屑</CvBreadcrumbItem>
  </CvBreadcrumb>
  <CvSegmented v-model="separator" :options="['›', '/', '·']" />
</template>
