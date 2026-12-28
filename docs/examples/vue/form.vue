<script setup lang="ts">
import { reactive, ref } from "vue";
import { CsdnForm, CsdnFormItem, CsdnInput, CsdnSelect, CsdnButton } from "csdn-ui/vue";
import type { FormInstance, FormRules } from "csdn-ui/vue";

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
  <CsdnForm ref="formRef" :model="profile" :rules="rules" scroll-to-error>
    <CsdnFormItem label="姓名" prop="name">
      <CsdnInput v-model="profile.name" placeholder="请输入姓名" />
    </CsdnFormItem>
    <CsdnFormItem label="部门" prop="team">
      <CsdnSelect v-model="profile.team" :options="['设计', '研发']" />
    </CsdnFormItem>
    <CsdnFormItem>
      <CsdnButton type="primary" @click="submitForm(formRef)">校验</CsdnButton>
      <CsdnButton @click="resetForm">重置</CsdnButton>
      <output aria-live="polite">{{ feedback }}</output>
    </CsdnFormItem>
  </CsdnForm>
</template>
