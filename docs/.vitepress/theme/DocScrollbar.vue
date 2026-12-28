<script setup lang="ts">
import { onMounted, shallowRef } from 'vue'
import { registerComponent } from '../../../src/utils/registry'

const props = defineProps<{ sidebar?: boolean }>()
const target = shallowRef<Element | null>(null)

onMounted(async () => {
  if (!CSS.supports('selector(:has(*))')) return
  // 只在客户端按需注册，沿用 VitePress 的页面、侧栏与锚点滚动行为。
  await import('../../../src/package/Basic/Basic')
  registerComponent('csdn-scrollbar')
  target.value = props.sidebar ? document.querySelector('.VPSidebar') : document.scrollingElement
})
</script>

<template>
  <csdn-scrollbar v-if="target" class="doc-scrollbar" :class="{ 'sidebar-scrollbar': sidebar }"
    :scrollTarget.prop="target" min-size="36" always aria-hidden="true" @scroll.stop />
</template>

<style>
/* 小屏、触控及高对比度环境保留系统滚动条。 */
.doc-scrollbar { display: none; }
@media (min-width: 960px) and (pointer: fine) and (forced-colors: none) {
  html:has(.doc-scrollbar), .VPSidebar:has(.sidebar-scrollbar) {
    scrollbar-width: none;
  }
  html:has(.doc-scrollbar)::-webkit-scrollbar,
  .VPSidebar:has(.sidebar-scrollbar)::-webkit-scrollbar { display: none; }
  /* transform 在过渡期间也会让固定轨道跟着菜单移动。 */
  .VPSidebar:has(.sidebar-scrollbar) {
    transform: none;
    transition-property: opacity;
  }
  .doc-scrollbar {
    display: block;
    position: fixed;
    pointer-events: none;
    inset: var(--vp-nav-height) 0 2px auto;
    width: 12px;
    z-index: var(--vp-z-index-nav);
    --thumb: color-mix(in srgb, var(--muted) 35%, transparent);
  }
  .sidebar-scrollbar {
    left: calc(var(--vp-sidebar-width) + max(0px, (100vw - var(--vp-layout-max-width)) / 2));
    right: auto;
    translate: -100% 0;
  }
  .doc-scrollbar::part(track-y) { right: 0; width: 100%; pointer-events: auto; }
  .doc-scrollbar::part(track-x) { display: none; }
  .doc-scrollbar::part(thumb) {
    right: 3px;
    width: 5px;
    background: var(--thumb);
    transition: background-color .16s, width .16s;
  }
  .doc-scrollbar:hover::part(thumb) {
    width: 7px;
    background: color-mix(in srgb, var(--vp-c-brand-1) 65%, transparent);
  }
  .doc-scrollbar:active::part(thumb) { background: var(--vp-c-brand-1); }
}
</style>
