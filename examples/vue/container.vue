<script setup>
import { ref } from "vue";
import { CvContainer, CvHeader, CvAside, CvMain, CvSegmented } from "civicui/vue";
import "civicui/style.css";

const direction = ref("vertical");
const width = ref("28%");
</script>
<template>
  <CvContainer :direction="direction">
    <CvHeader style="background: #dbe9ff; line-height: 60px; color: #214375">工作台</CvHeader>
    <CvContainer>
      <CvAside :width="width" style="background: #edf4ff; padding: 20px; color: #214375">
        菜单
      </CvAside>
      <CvMain style="height: 140px; background: var(--cv-fill-color-light)">内容面板</CvMain>
    </CvContainer>
  </CvContainer>
  <CvSegmented v-model="direction" :options="['vertical', 'horizontal']" />
  <CvSegmented v-model="width" :options="['28%', '45%']" />
</template>
