<script setup>
import { ref } from "vue";
import { CvCollapse, CvCollapseItem } from "civicui/vue";
import "civicui/style.css";

const selected = ref("one");
</script>
<template>
  <CvCollapse accordion v-model="selected">
    <CvCollapseItem name="one" title="如何使用组件？">
      在入口文件导入 src/main.ts 一次。
    </CvCollapseItem>
    <CvCollapseItem name="two" title="如何修改颜色？">
      在父容器覆盖 --cv-color-primary。
    </CvCollapseItem>
  </CvCollapse>
  <output>
    当前值
    <b>{{ selected }}</b>
  </output>
</template>
