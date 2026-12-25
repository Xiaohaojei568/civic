<script setup>
import { ref } from "vue";
import { CvForm, CvFormItem, CvInput, CvSelect, CvButton } from "civicui/vue";
import "civicui/style.css";

const profile = ref({ name: "", team: "" });
const rules = { name: [{ min: 2, message: "姓名至少两个字" }] };
const feedback = ref("");
</script>
<template>
  <CvForm
    @submit="feedback = $event.detail.name + '，校验通过'"
    @reset="feedback = ''"
    v-model="profile"
    :rules="rules"
    label-width="72px"
  >
    <CvFormItem label="姓名" prop="name" required><CvInput placeholder="请输入姓名" /></CvFormItem>
    <CvFormItem label="部门" prop="team" required>
      <CvSelect :options="['设计', '研发']" />
    </CvFormItem>
    <CvButton native-type="submit" type="primary">校验</CvButton>
    <CvButton native-type="reset">重置</CvButton>
    <output>{{ feedback }}</output>
  </CvForm>
</template>
