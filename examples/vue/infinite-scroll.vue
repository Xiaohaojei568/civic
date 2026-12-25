<script setup>
import { ref } from "vue";
import { CvInfiniteScroll, CvSwitch } from "civicui/vue";
import "civicui/style.css";

const paused = ref(false);
const count = ref(10);
</script>
<template>
  <CvInfiniteScroll
    @load="count += 10"
    :disabled="paused || count >= 100"
    distance="22"
    height="180px"
  >
    <p v-for="i in count" :key="i" style="padding: 8px">记录 {{ i }}</p>
  </CvInfiniteScroll>
  <CvSwitch v-model="paused" active-text="暂停加载" />
  <output>
    已加载
    <b>{{ count }}</b>
  </output>
</template>
