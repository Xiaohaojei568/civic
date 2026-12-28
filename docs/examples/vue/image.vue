<script setup>
import { ref } from "vue";
import { CsdnImage, CsdnSegmented, CsdnSwitch } from "csdn-ui/vue";

const fit = ref("cover");
const preview = ref(true);
</script>
<template>
  <CsdnImage
    src="/landscape.svg"
    alt="蓝色山谷"
    :preview="preview"
    :fit="fit"
    style="width: 340px; height: 190px"
  />
  <CsdnSegmented v-model="fit" :options="['cover', 'contain', 'fill']" />
  <CsdnSwitch v-model="preview" active-text="允许放大" />
</template>
