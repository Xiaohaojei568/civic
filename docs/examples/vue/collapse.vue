<script setup>
import { ref } from "vue";
import { CsdnCollapse, CsdnCollapseItem } from "csdn-ui/vue";

const selected = ref("one");
</script>
<template>
  <CsdnCollapse accordion v-model="selected">
    <CsdnCollapseItem name="one" title="如何使用组件？">
      在入口文件导入 src/main.ts 一次。
    </CsdnCollapseItem>
    <CsdnCollapseItem name="two" title="如何修改颜色？">
      在父容器覆盖 --csdn-color-primary。
    </CsdnCollapseItem>
  </CsdnCollapse>
  <output>
    当前值
    <b>{{ selected }}</b>
  </output>
</template>
