<script setup>
import { ref } from "vue";
import { CsdnInfiniteScroll, CsdnSwitch } from "csdn-ui/vue";

const paused = ref(false);
const count = ref(10);
</script>
<template>
  <CsdnInfiniteScroll
    @load="count += 10"
    :disabled="paused || count >= 100"
    distance="22"
    height="180px"
  >
    <p v-for="i in count" :key="i" style="padding: 8px">记录 {{ i }}</p>
  </CsdnInfiniteScroll>
  <CsdnSwitch v-model="paused" active-text="暂停加载" />
  <output>
    已加载
    <b>{{ count }}</b>
  </output>
</template>
