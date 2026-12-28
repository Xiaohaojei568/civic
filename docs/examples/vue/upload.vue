<script setup>
import { ref } from "vue";
import { CsdnUpload } from "csdn-ui/vue";

const files = ref([]);
const uploader = ref();
</script>
<template>
  <CsdnUpload ref="uploader" v-model:file-list="files" list-type="picture" drag multiple accept="image/*" limit="3" style="width: 100%">
    拖入图片或点击选择，最多 3 张
    <template #file="{ file, index }">
      <img v-if="file.url" :src="file.url" width="48" height="48" alt="" />
      <span style="flex: 1; overflow-wrap: anywhere">{{ index + 1 }}. {{ file.name }}</span>
      <button type="button" @click="uploader.handleRemove(file)">移除</button>
    </template>
  </CsdnUpload>
  <output>
    已选文件数
    <b>{{ files.length }}</b>
  </output>
</template>
