<script setup>
import { ref } from "vue";
import { CsdnTimeline, CsdnTimelineItem, CsdnTimePicker, CsdnInput } from "csdn-ui/vue";

const time = ref("14:00");
const status = ref("等待验收");
</script>
<template>
  <CsdnTimeline>
    <CsdnTimelineItem timestamp="09:00" type="success">需求已确认</CsdnTimelineItem>
    <CsdnTimelineItem timestamp="11:20">设计已评审</CsdnTimelineItem>
    <CsdnTimelineItem :timestamp="time" type="warning">{{ status }}</CsdnTimelineItem>
  </CsdnTimeline>
  <CsdnTimePicker v-model="time" />
  <CsdnInput v-model="status" label="最后一项内容" placeholder="最后一项内容" clearable />
</template>
