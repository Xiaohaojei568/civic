<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";

const props = defineProps<{ source: string; file?: string; command?: boolean; plain?: boolean }>();
const emit = defineEmits<{ copyFailed: [] }>();
const block = ref<HTMLPreElement>();
const status = ref("");
let timer: ReturnType<typeof setTimeout>;

// HTML 转义由 Vue 处理，复制时保留源文件的原始缩进。
const tokens = computed(() =>
  (props.command ? [props.source] : props.source.split(
    /(<\/?[\w-]+|"(?:[^"\\]|\\.)*"|'[^']*'|\b(?:import|from|const|let|function|return|async|await|true|false|export|type)\b|[\w-]+(?==))/g,
  )).map((value, i) => ({
    value,
    kind: i % 2 === 0 ? "" : value.startsWith("<") ? "tag" : /^["']/.test(value) ? "string" : "keyword",
  })),
);

watch(() => props.source, () => { status.value = ""; });
onBeforeUnmount(() => clearTimeout(timer));

async function copy() {
  const source = props.source;
  try {
    await navigator.clipboard.writeText(source);
    if (!block.value || source !== props.source) return;
    status.value = "已复制";
  } catch {
    emit("copyFailed");
    await nextTick();
    if (!block.value || source !== props.source) return;
    const range = document.createRange();
    range.selectNodeContents(block.value);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    status.value = "请手动复制";
  }
  clearTimeout(timer);
  timer = setTimeout(() => { status.value = ""; }, 1700);
}
defineExpose({ copy, status });
</script>

<template>
  <div class="code-sample" :class="{ 'guide-file': file, 'install-line': command, plain }">
    <div v-if="!plain" class="copy-row">
      <span v-if="file">{{ file }}</span>
      <button type="button" class="guide-copy" :aria-label="'复制' + (file || (command ? '命令' : '代码'))" @click="copy">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
          <rect x="8" y="8" width="13" height="13" rx="2" />
          <path d="M16 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1"/>
        </svg>
        <span aria-live="polite">{{ status || "复制" }}</span>
      </button>
    </div>
    <pre ref="block" :class="{ snippet: !command }" tabindex="0"><code><template v-for="(token, index) in tokens" :key="index"><span v-if="token.kind" :class="token.kind">{{ token.value }}</span><template v-else>{{ token.value }}</template></template></code></pre>
  </div>
</template>

<style scoped>
.code-sample {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-code-block-bg, var(--vp-c-bg-soft));
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
  overflow: hidden;
}
.copy-row {
  grid-column: 2;
  grid-row: 1;
  padding: 12px;
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 500;
}
.guide-file .copy-row {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px 8px 16px;
  border-bottom: 1px solid var(--vp-c-divider);
}
.guide-copy {
  display: flex;
  align-items: center;
  gap: 5px;
  border-radius: 6px;
  line-height: 24px;
  padding: 0 6px;
  font-size: 12px;
  white-space: nowrap;
  transition: color .15s, background .15s;
}
.guide-copy:hover, .guide-copy:focus-visible {
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}
.code-sample pre {
  grid-column: 1;
  grid-row: 1;
  margin: 0;
  padding: 12px 16px;
  overflow-x: auto;
  max-width: 100%;
  line-height: 24px;
  font-size: 13px;
  tab-size: 2;
  white-space: pre;
}
.code-sample.guide-file pre.snippet { grid-row: 2; grid-column: 1 / -1; padding-block: 16px; }
.code-sample.plain { display: block; border: 0; border-radius: 0; }
.code-sample pre code {
  padding: 0;
  font-size: inherit;
  color: var(--vp-c-text-1);
  background: none;
}
.install-line pre::before {
  content: "$";
  color: var(--vp-c-text-3);
  margin-right: 12px;
  user-select: none;
}
.tag { color: var(--vp-c-brand-1); }
.string { color: var(--vp-c-green-1); }
.keyword { color: var(--vp-c-purple-1); }
</style>
