<script setup>
import { ref } from "vue";
import { CvSwitch, CvLoading, CvCard } from "civicui/vue";
import "civicui/style.css";

const busy = ref(true);
</script>
<template>
  <CvSwitch active-text="显示加载层" v-model="busy" />
  <CvLoading v-model="busy" text="正在读取…">
    <CvCard><div style="height: 105px">内容已就绪</div></CvCard>
  </CvLoading>
</template>
