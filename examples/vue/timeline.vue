<script setup>
import { ref } from "vue";
import { CvTimeline, CvTimelineItem, CvTimePicker, CvInput } from "civicui/vue";
import "civicui/style.css";

const time = ref("14:00");
const status = ref("等待验收");
</script>
<template>
  <CvTimeline>
    <CvTimelineItem timestamp="09:00" type="success">需求已确认</CvTimelineItem>
    <CvTimelineItem timestamp="11:20">设计已评审</CvTimelineItem>
    <CvTimelineItem :timestamp="time" type="warning">{{ status }}</CvTimelineItem>
  </CvTimeline>
  <CvTimePicker v-model="time" />
  <CvInput v-model="status" label="最后一项内容" placeholder="最后一项内容" clearable />
</template>
