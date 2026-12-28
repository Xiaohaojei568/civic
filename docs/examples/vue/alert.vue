<script setup>
import { ref } from "vue";
import { CsdnAlert, CsdnSwitch } from "csdn-ui/vue";

const icons = ref(true);
const closable = ref(true);
</script>
<template>
  <CsdnAlert type="success" title="保存成功" :closable="closable" :show-icon="icons" />
  <CsdnAlert
    type="warning"
    title="请检查表单"
    description="请填写所有必填字段。"
    :show-icon="icons"
  />
  <CsdnAlert type="error" title="连接失败" :closable="false" :show-icon="icons" />
  <CsdnSwitch v-model="icons" active-text="显示图标" />
  <CsdnSwitch v-model="closable" active-text="允许关闭第一条" />
</template>
