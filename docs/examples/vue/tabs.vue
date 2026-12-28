<script setup>
import { ref } from "vue";
import { CsdnTabs, CsdnTabPane } from "csdn-ui/vue";

const selected = ref("profile");
</script>
<template>
  <CsdnTabs v-model="selected">
    <CsdnTabPane name="profile" label="个人资料">管理头像、姓名和签名。</CsdnTabPane>
    <CsdnTabPane name="security" label="安全设置">管理登录方式。</CsdnTabPane>
    <CsdnTabPane name="notice" label="消息通知">管理提醒频率。</CsdnTabPane>
  </CsdnTabs>
  <output>
    当前值
    <b>{{ selected }}</b>
  </output>
</template>
