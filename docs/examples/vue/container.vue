<script setup>
import { ref } from "vue";
import { CsdnContainer, CsdnHeader, CsdnAside, CsdnMain, CsdnSegmented } from "csdn-ui/vue";

const direction = ref("vertical");
const width = ref("28%");
</script>
<template>
  <CsdnContainer :direction="direction">
    <CsdnHeader style="background: #dbe9ff; line-height: 60px; color: #214375">工作台</CsdnHeader>
    <CsdnContainer>
      <CsdnAside :width="width" style="background: #edf4ff; padding: 20px; color: #214375">
        菜单
      </CsdnAside>
      <CsdnMain style="height: 140px; background: var(--csdn-fill-color-light)">内容面板</CsdnMain>
    </CsdnContainer>
  </CsdnContainer>
  <CsdnSegmented v-model="direction" :options="['vertical', 'horizontal']" />
  <CsdnSegmented v-model="width" :options="['28%', '45%']" />
</template>
