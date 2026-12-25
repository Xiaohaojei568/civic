<script setup>
import { ref } from "vue";
import { CvTabs, CvTabPane } from "civicui/vue";
import "civicui/style.css";

const selected = ref("profile");
</script>
<template>
  <CvTabs v-model="selected">
    <CvTabPane name="profile" label="个人资料">管理头像、姓名和签名。</CvTabPane>
    <CvTabPane name="security" label="安全设置">管理登录方式。</CvTabPane>
    <CvTabPane name="notice" label="消息通知">管理提醒频率。</CvTabPane>
  </CvTabs>
  <output>
    当前值
    <b>{{ selected }}</b>
  </output>
</template>
