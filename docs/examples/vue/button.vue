<script setup>
import { ref } from "vue";
import { CsdnButton, CsdnSegmented, CsdnSwitch } from "csdn-ui/vue";

const tone = ref("primary");
const busy = ref(false);
const locked = ref(false);
</script>
<template>
  <CsdnButton :type="tone" :loading="busy" :disabled="locked" icon="check">保存项目</CsdnButton>
  <CsdnSegmented v-model="tone" :options="['primary', 'success', 'danger']" />
  <CsdnSwitch v-model="busy" active-text="加载" />
  <CsdnSwitch v-model="locked" active-text="禁用" />
</template>
