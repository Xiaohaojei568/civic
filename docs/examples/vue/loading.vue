<script setup>
import { ref } from "vue";
import { CsdnSwitch, CsdnLoading, CsdnCard } from "csdn-ui/vue";

const busy = ref(true);
</script>
<template>
  <CsdnSwitch active-text="显示加载层" v-model="busy" />
  <CsdnLoading v-model="busy" text="正在读取…">
    <CsdnCard><div style="height: 105px">内容已就绪</div></CsdnCard>
  </CsdnLoading>
</template>
