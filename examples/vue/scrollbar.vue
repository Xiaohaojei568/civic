<script setup>
import { ref } from "vue";
import { CvScrollbar, CvButton, CvSegmented } from "civicui/vue";
import "civicui/style.css";

const height = ref("120px");
const scroller = ref(null);
</script>
<template>
  <CvScrollbar ref="scroller" :height="height">
    <div
      style="
        height: 360px;
        background: linear-gradient(var(--cv-fill-color-light), #9cc4ff);
        padding: 16px;
      "
    >
      滚动查看下方内容
    </div>
    已经到底了
  </CvScrollbar>
  <CvButton @click="scroller.el.setScrollTop(400)">滚到底部</CvButton>
  <CvSegmented v-model="height" :options="['120px', '200px']" />
</template>
