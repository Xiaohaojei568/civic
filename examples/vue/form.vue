<script setup lang="ts">
import { reactive, ref } from "vue";
import { CvForm, CvFormItem, CvInput, CvSelect, CvButton } from "civicui/vue";
import type { FormInstance, FormRules } from "civicui/vue";
import "civicui/style.css";

const formRef = ref<FormInstance>();
const profile = reactive({ name: "", team: "" });
const feedback = ref("");
const rules: FormRules<typeof profile> = {
  name: [
    { required: true, message: "请填写姓名", trigger: "blur" },
    { min: 2, message: "姓名至少两个字", trigger: "blur" }
  ],
  team: { required: true, message: "请选择部门", trigger: "change" }
};

const submitForm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  await formEl.validate((valid, fields) => {
    if (valid) {
      feedback.value = profile.name + "，校验通过";
    } else {
      feedback.value = Object.values(fields ?? {}).flat().map(error => error.message).join("、");
    }
  });
};

function resetForm() {
  formRef.value?.resetFields();
  feedback.value = "";
}
</script>

<template>
  <CvForm ref="formRef" :model="profile" :rules="rules" label-width="72px" scroll-to-error>
    <CvFormItem label="姓名" prop="name">
      <CvInput v-model="profile.name" placeholder="请输入姓名" />
    </CvFormItem>
    <CvFormItem label="部门" prop="team">
      <CvSelect v-model="profile.team" :options="['设计', '研发']" />
    </CvFormItem>
    <CvButton type="primary" @click="submitForm(formRef)">校验</CvButton>
    <CvButton @click="resetForm">重置</CvButton>
    <output aria-live="polite">{{ feedback }}</output>
  </CvForm>
</template>
