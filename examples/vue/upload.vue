<script setup>
import { ref } from "vue";
import { CvUpload } from "civicui/vue";
import "civicui/style.css";

const files = ref([]);
</script>
<template>
  <CvUpload v-model="files" drag multiple accept="image/*" limit="3" style="width: 100%">
    拖入图片或点击选择，最多 3 张
  </CvUpload>
  <output>
    已选文件数
    <b>{{ files.length }}</b>
  </output>
</template>
