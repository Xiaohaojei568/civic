<script setup>
import { ref } from "vue";
import { CvCarousel, CvCarouselItem, CvSwitch } from "civicui/vue";
import "civicui/style.css";

const slide = ref(0);
const autoplay = ref(true);
</script>
<template>
  <CvCarousel v-model="slide" :autoplay="autoplay" height="180px" interval="4000">
    <CvCarouselItem>春季</CvCarouselItem>
    <CvCarouselItem style="--accent: #38956b; background: #e1f7ed">夏季</CvCarouselItem>
    <CvCarouselItem style="--accent: #c57d19; background: #fff4df">秋季</CvCarouselItem>
  </CvCarousel>
  <CvSwitch v-model="autoplay" active-text="自动轮播" />
  <output>
    当前索引
    <b>{{ slide }}</b>
  </output>
</template>
