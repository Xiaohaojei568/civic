<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { withBase } from "vitepress";
import CodeSample from "../reference/CodeSample.vue";
import Glyph from "../gallery/Glyph.vue";
import type { Demo } from "./loadDemos";

const props = defineProps<{ demo: Demo; variant: boolean; slug: string }>();
const preview = ref<HTMLElement>();
const code = ref<InstanceType<typeof CodeSample>>();
const native = ref(false);
const open = ref(false);
const source = computed(() => native.value && props.demo.native ? props.demo.native : props.demo.code);
let dispose: (() => void) | undefined;
onMounted(() => { dispose = props.demo.mount(preview.value!); });
onBeforeUnmount(() => dispose?.());
</script>

<template>
  <div class="demo">
    <div ref="preview" :class="variant ? 'variant-preview' : 'stage'"></div>
    <div class="code-bar">
      <div v-if="demo.native" class="source-choices" role="group" aria-label="HTML 写法">
        <button type="button" :aria-pressed="!native" @click="native = false; open = true">项目简写</button>
        <button type="button" :aria-pressed="native" @click="native = true; open = true">原生 HTML</button>
      </div>
      <button type="button" :aria-expanded="open" @click="open = !open">
        <Glyph name="code" :size="16" />{{ open ? "收起代码" : "查看代码" }}
      </button>
      <button type="button" @click="code?.copy()">
        <Glyph name="copy" :size="15" /><span aria-live="polite">{{ code?.status || "复制代码" }}</span>
      </button>
    </div>
    <p v-if="open && native" class="native-help">
      将构建后的 <code>dist/npm</code> 复制到静态站点的 <code>/csdn-ui/</code> 目录，通过 HTTP 打开页面。
      <a v-if="!variant" :href="withBase('/examples/html/' + slug + '.html')" target="_blank" rel="noopener">运行独立示例 ↗</a>
    </p>
    <CodeSample v-show="open" ref="code" plain :source="source" @copy-failed="open = true" />
  </div>
</template>

<style scoped>
.demo .code-bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  flex-wrap: wrap;
  padding: 9px 16px;
  color: var(--vp-c-text-2);
  border-top: 1px solid var(--vp-c-divider);
}
.code-bar button {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  line-height: 26px;
  padding: 0 4px;
  border-radius: 5px;
  white-space: nowrap;
}
.code-bar button:hover, .code-bar button:focus-visible { color: var(--vp-c-brand-1); }
.source-choices {
  display: flex;
  margin-right: auto;
  padding: 3px;
  background: var(--vp-c-bg-soft);
  border-radius: 7px;
}
.source-choices button { padding-inline: 8px; font-size: 12px; }
.source-choices button[aria-pressed=true] {
  color: var(--vp-c-brand-1);
  background: var(--vp-c-bg);
  box-shadow: var(--vp-shadow-1);
}
.demo .native-help {
  font-size: 13px;
  line-height: 22px;
  padding: 0 18px 12px;
  margin: 0;
  color: var(--vp-c-text-2);
}
.demo .code-sample { display: block; border: 0; border-top: 1px solid var(--vp-c-divider); border-radius: 0 0 10px 10px; }
.demo :deep(pre.snippet) { max-height: 520px; overflow: auto; }
@media (max-width: 480px) {
  .demo .code-bar { padding: 8px; gap: 6px; }
  .code-bar button { font-size: 12px; }
  .source-choices button { padding-inline: 5px; }
}
</style>
