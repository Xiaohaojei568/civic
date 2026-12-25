<script setup>
import { ref } from "vue";
import { CvPagination } from "civicui/vue";
import "civicui/style.css";

const page = ref(3);
const size = ref(20);
const total = 326;
</script>
<template>
  <CvPagination
    :total="total"
    v-model:page-size="size"
    v-model:current-page="page"
    layout="total,sizes,prev,pager,next,jumper"
  />
  <output>
    当前页
    <b>{{ page }}</b>
  </output>
  <output>
    每页条数
    <b>{{ size }}</b>
  </output>
</template>
