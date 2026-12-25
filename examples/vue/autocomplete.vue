<script setup>
import { ref } from "vue";
import { CvAutocomplete } from "civicui/vue";
import "civicui/style.css";

const text = ref("");
const items = ["南京", "南昌", "南宁", "济南", "上海"];
</script>
<template>
  <CvAutocomplete placeholder="输入「南」试试" v-model="text" :options="items" />
  <output>
    输入内容
    <b>{{ text }}</b>
  </output>
</template>
