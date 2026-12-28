<script setup>
import { ref } from "vue";
import { CsdnScrollbar, CsdnButton, CsdnSegmented } from "csdn-ui/vue";

const height = ref("120px");
const scroller = ref(null);
</script>
<template>
  <CsdnScrollbar ref="scroller" :height="height">
    <div
      style="
        height: 360px;
        background: linear-gradient(var(--csdn-fill-color-light), #9cc4ff);
        padding: 16px;
      "
    >
      滚动查看下方内容
    </div>
    已经到底了
  </CsdnScrollbar>
  <CsdnButton @click="scroller.setScrollTop(400)">滚到底部</CsdnButton>
  <CsdnSegmented v-model="height" :options="['120px', '200px']" />
</template>
