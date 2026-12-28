<script setup>
import { ref } from "vue";
import { CsdnSelect, CsdnOption, CsdnTag } from "csdn-ui/vue";

const project = ref("");
const roles = ref(["设计"]);
const items = ["设计", "研发", "运营", "测试"];
</script>
<template>
  <CsdnSelect v-model="project" placeholder="选择项目" clearable>
    <CsdnOption label="设计系统" value="design" />
    <CsdnOption label="管理后台" value="admin" />
    <template #label="{ label, value }">{{ label }}（{{ value }}）</template>
  </CsdnSelect>
  <CsdnSelect multiple filterable clearable :options="items" v-model="roles">
    <template #tag="{ data, selectDisabled, deleteTag }">
      <CsdnTag v-for="item in data" :key="item.value" size="small"
        :closable="!selectDisabled && !item.isDisabled" @close="deleteTag($event, item)">
        {{ item.currentLabel }}
      </CsdnTag>
    </template>
  </CsdnSelect>
  <output>
    项目
    <b>{{ project }}</b>
  </output>
  <output>
    角色
    <b>{{ roles }}</b>
  </output>
</template>
