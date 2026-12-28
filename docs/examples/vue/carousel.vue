<script setup>
import { ref } from "vue";
import { CsdnCarousel, CsdnCarouselItem, CsdnSwitch } from "csdn-ui/vue";

const slide = ref(0);
const autoplay = ref(true);
</script>
<template>
  <CsdnCarousel v-model="slide" :autoplay="autoplay" height="180px" interval="4000">
    <CsdnCarouselItem>春季</CsdnCarouselItem>
    <CsdnCarouselItem style="--accent: #38956b; background: #e1f7ed">夏季</CsdnCarouselItem>
    <CsdnCarouselItem style="--accent: #c57d19; background: #fff4df">秋季</CsdnCarouselItem>
  </CsdnCarousel>
  <CsdnSwitch v-model="autoplay" active-text="自动轮播" />
  <output>
    当前索引
    <b>{{ slide }}</b>
  </output>
</template>
