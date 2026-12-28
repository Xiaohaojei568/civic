<script setup>
import { ref } from "vue";
import { CsdnSwitch } from "csdn-ui/vue";

const autosave = ref(true);
const access = ref("private");
</script>
<template>
  <CsdnSwitch active-text="自动保存" v-model="autosave" />
  <CsdnSwitch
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
