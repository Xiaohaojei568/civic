<script setup>
import { ref } from "vue";
import { CvImage, CvSegmented, CvSwitch } from "civicui/vue";
import "civicui/style.css";

const fit = ref("cover");
const preview = ref(true);
</script>
<template>
  <CvImage
    src="/landscape.svg"
    alt="蓝色山谷"
    :preview="preview"
    :fit="fit"
    style="width: 340px; height: 190px"
  />
  <CvSegmented v-model="fit" :options="['cover', 'contain', 'fill']" />
  <CvSwitch v-model="preview" active-text="允许放大" />
</template>
