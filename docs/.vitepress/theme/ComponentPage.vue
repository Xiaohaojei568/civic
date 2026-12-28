<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch, ref, nextTick } from 'vue'
import { useData } from 'vitepress'
import FrameworkPicker from './FrameworkPicker.vue'
import type { Framework } from './framework'
import DemoList from './demos/DemoList.vue'
import GettingStarted from './GettingStarted.vue'
import ApiReference from './ApiReference.vue'
import { componentName, componentTags } from '../../data/api/registry'

const props = defineProps<{ slug: string; mode: Framework }>()
const emit = defineEmits<{ change: [mode: Framework] }>()
const mode = computed(() => props.mode)
const { frontmatter } = useData()
const start = computed(() => props.slug === 'start')
const tag = computed(() => start.value ? '' : componentTags(props.slug)[0])
const guide = computed(() => '/examples/start.html' + (mode.value === 'html' ? '' : '?framework=' + mode.value))
const completed = ref(0)
const failed = ref(false)
const expected = computed(() => start.value && mode.value !== 'html' ? 1 : 2)
let active = true
let initialExample = ''

onMounted(() => {
  if (/^#example-\d+$/.test(location.hash)) initialExample = location.hash
  const current = document.querySelector<HTMLElement>('.VPSidebar .is-active .link')
  if (current && current.getBoundingClientRect().bottom > window.innerHeight - 48)
    current.scrollIntoView({ block: 'center', behavior: 'instant' })
  watch(mode, () => {
    completed.value = 0
    failed.value = false
    delete document.documentElement.dataset.ready
  }, { immediate: true, flush: 'sync' })
})
onUnmounted(() => {
  active = false
  delete document.documentElement.dataset.ready
})
async function ready() {
  completed.value++
  if (completed.value !== expected.value) return
  await nextTick()
  if (!active) return
  document.documentElement.dataset.ready = 'true'
  // 直接打开示例链接时，实际组件高度会替换加载占位。只在首次挂载后校正一次。
  const hash = initialExample
  initialExample = ''
  if (hash) requestAnimationFrame(() => {
    if (active && location.hash === hash)
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  })
}
</script>

<template>
  <div class="component-doc">
    <div class="environment">
      <FrameworkPicker :mode="mode" @change="emit('change', $event)" />
      <a v-if="!start" :href="guide">安装与引入 <span aria-hidden="true">→</span></a>
      <a v-else href="/developer.html">开发手册 <span aria-hidden="true">→</span></a>
    </div>
    <template v-if="start">
      <GettingStarted :mode="mode" @ready="ready" @error="failed = true" />
      <p v-if="failed" role="alert">未能加载示例，请刷新页面重试。</p>
      <template v-if="mode === 'html'">
        <h2 id="setup">仓库示例 · HTML 脚本简写</h2>
        <p>以下三例用于在 CSDN UI 源码仓库里编写示例。仓库的 Vite 插件会编译
          <code>&lt;script setup&gt;</code> 并创建绑定。普通网页和独立 Vite 项目请用上方的
          <a href="#data-binding">原生 HTML 双向绑定示例</a>。</p>
        <DemoList :slug="slug" :mode="mode" kind="combined" @ready="ready" />
      </template>
    </template>
    <template v-else>
      <div class="doc-shortcuts">
        <code>{{ mode === 'html' ? '<' + tag + '>' : componentName(tag) }}</code>
        <a href="#variants">用法示例 <small>{{ frontmatter.demos.variants.length }}</small></a>
        <a href="#examples">组合示例</a>
        <a href="#api">API 参考</a>
        <a href="#types">类型声明</a>
      </div>
      <DemoList :slug="slug" :mode="mode" kind="variants" @ready="ready" />
      <DemoList :slug="slug" :mode="mode" kind="combined" @ready="ready" />
      <ApiReference :slug="slug" :mode="mode" />
    </template>
  </div>
</template>
