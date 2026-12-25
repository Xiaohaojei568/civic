<script setup>
import { ref } from "vue";
import { CvSelect, CvOption } from "civicui/vue";
import "civicui/style.css";

const project = ref("");
const roles = ref(["设计"]);
const items = ["设计", "研发", "运营", "测试"];
</script>
<template>
  <CvSelect v-model="project" placeholder="选择项目" clearable>
    <CvOption label="设计系统" value="design" />
    <CvOption label="管理后台" value="admin" />
  </CvSelect>
  <CvSelect multiple filterable clearable :options="items" v-model="roles" />
  <output>
    项目
    <b>{{ project }}</b>
  </output>
  <output>
    角色
    <b>{{ roles }}</b>
  </output>
</template>
