<script setup>
import { ref } from "vue";
import { CvButton, CvSegmented, CvSwitch } from "civicui/vue";
import "civicui/style.css";

const tone = ref("primary");
const busy = ref(false);
const locked = ref(false);
</script>
<template>
  <CvButton :type="tone" :loading="busy" :disabled="locked" icon="check">保存项目</CvButton>
  <CvSegmented v-model="tone" :options="['primary', 'success', 'danger']" />
  <CvSwitch v-model="busy" active-text="加载" />
  <CvSwitch v-model="locked" active-text="禁用" />
</template>
