<script setup>
import { ref } from "vue";
import { CvSwitch } from "civicui/vue";
import "civicui/style.css";

const autosave = ref(true);
const access = ref("private");
</script>
<template>
  <CvSwitch active-text="自动保存" v-model="autosave" />
  <CvSwitch
    v-model="access"
    active-text="公开"
    inactive-text="私密"
    active-value="public"
    inactive-value="private"
  />
  <output>
    自动保存
    <b>{{ autosave }}</b>
  </output>
  <output>
    权限
    <b>{{ access }}</b>
  </output>
</template>
