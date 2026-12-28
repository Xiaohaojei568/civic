<script setup>
import { ref } from "vue";
import {
  CsdnConfigProvider,
  CsdnSpace,
  CsdnInput,
  CsdnButton,
  CsdnColorPicker,
  CsdnSegmented,
  CsdnSwitch,
} from "csdn-ui/vue";

const locale = ref("zh-CN");
const color = ref("#6953ce");
const size = ref("large");
const locked = ref(false);
</script>
<template>
  <CsdnConfigProvider :locale="locale" :color="color" :size="size" :disabled="locked">
    <CsdnSpace wrap>
      <CsdnInput />
      <CsdnButton type="primary">保存</CsdnButton>
    </CsdnSpace>
  </CsdnConfigProvider>
  <CsdnConfigProvider disabled><CsdnInput placeholder="此处禁用" /></CsdnConfigProvider>
  <CsdnSegmented v-model="locale" :options="['zh-CN', 'en']" />
  <CsdnColorPicker v-model="color" />
  <CsdnSegmented v-model="size" :options="['small', 'default', 'large']" />
  <CsdnSwitch v-model="locked" active-text="整体禁用" />
</template>
