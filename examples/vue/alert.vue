<script setup>
import { ref } from "vue";
import { CvAlert, CvSwitch } from "civicui/vue";
import "civicui/style.css";

const icons = ref(true);
const closable = ref(true);
</script>
<template>
  <CvAlert type="success" title="保存成功" :closable="closable" :show-icon="icons" />
  <CvAlert
    type="warning"
    title="请检查表单"
    description="请填写所有必填字段。"
    :show-icon="icons"
  />
  <CvAlert type="error" title="连接失败" :closable="false" :show-icon="icons" />
  <CvSwitch v-model="icons" active-text="显示图标" />
  <CvSwitch v-model="closable" active-text="允许关闭第一条" />
</template>
