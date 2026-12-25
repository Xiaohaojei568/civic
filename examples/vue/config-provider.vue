<script setup>
import { ref } from "vue";
import {
  CvConfigProvider,
  CvSpace,
  CvInput,
  CvButton,
  CvColorPicker,
  CvSegmented,
  CvSwitch,
} from "civicui/vue";
import "civicui/style.css";

const color = ref("#6953ce");
const size = ref("large");
const locked = ref(false);
</script>
<template>
  <CvConfigProvider :color="color" :size="size" :disabled="locked">
    <CvSpace wrap>
      <CvInput placeholder="大号输入框" />
      <CvButton type="primary">保存</CvButton>
    </CvSpace>
  </CvConfigProvider>
  <CvConfigProvider disabled><CvInput placeholder="此处禁用" /></CvConfigProvider>
  <CvColorPicker v-model="color" />
  <CvSegmented v-model="size" :options="['small', 'default', 'large']" />
  <CvSwitch v-model="locked" active-text="整体禁用" />
</template>
