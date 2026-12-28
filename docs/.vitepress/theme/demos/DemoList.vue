<script setup lang="ts">
import { computed, nextTick, onMounted, ref, shallowRef, watch } from "vue";
import { useData } from "vitepress";
import { componentTags } from "../../../data/api/registry";
import DemoCard from "./DemoCard.vue";
import { loadDemos, type Demo, type Mode, type Kind } from "./loadDemos";

interface Entry {
  id: string;
  title: string;
  description: string;
  script?: string;
  bindings?: [string, string][];
}
const props = defineProps<{ slug: string; mode: Mode; kind: Kind }>();
const emit = defineEmits<{ ready: [] }>();
const { frontmatter } = useData();
const isVariant = computed(() => props.kind === "variants");
const entries = computed<Entry[]>(() => {
  const list = frontmatter.value.demos?.[props.kind] ?? [];
  return props.mode === "html" || isVariant.value ? list : list.slice(0, 1);
});
const bindings = computed(() => {
  if (props.mode !== "html" || isVariant.value || props.slug === "start") return [];
  const tags = componentTags(props.slug);
  return [...new Set(entries.value[0]?.bindings?.filter(([tag]) => tags.includes(tag)).map(([, value]) => value))];
});
const key = computed(() => [props.slug, props.mode, props.kind].join("/"));
const loaded = shallowRef<{ key: string; rows: Demo[] }>();
const failed = ref(false);

function attribute(text: string) {
  if (props.mode !== "react") return text;
  return text.replace(/^(?!aria-)([a-z]+(?:-[a-z]+)+)(?==|$)/, name =>
    name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()));
}

onMounted(() => {
  watch(key, async (target, _, onCleanup) => {
    let active = true;
    onCleanup(() => { active = false; });
    failed.value = false;
    try {
      const rows = await loadDemos(props.slug, props.mode, props.kind);
      if (!active) return;
      if (rows.length !== entries.value.length) throw Error("示例数与目录不一致 " + target);
      loaded.value = { key: target, rows };
      await nextTick();
      if (active) emit("ready");
    } catch (error) {
      if (!active) return;
      failed.value = true;
      console.error(error);
    }
  }, { immediate: true });
});
</script>

<template>
  <div :id="isVariant ? 'variants' : undefined" :class="{ 'combined-examples': !isVariant }">
    <p v-if="failed" role="alert">示例加载失败，请刷新页面重试。</p>
    <section
      v-for="(item, index) in entries"
      :key="key + item.id"
      :class="{ 'variant-cell': isVariant }"
      :data-example="isVariant ? item.id : undefined"
      :data-script="mode === 'html' ? item.script : undefined"
      :data-csdn-setup="mode === 'html' ? item.script : undefined"
    >
      <h2 :id="item.id">{{ item.title }}<a class="header-anchor" :href="'#' + item.id" :aria-label="'定位到' + item.title"></a></h2>
      <p v-for="(line, i) in item.description.split('\n').filter(Boolean)" :key="i">
        <template v-for="(part, j) in line.split('`')" :key="j">
          <code v-if="j % 2">{{ attribute(part) }}</code><template v-else>{{ part }}</template>
        </template>
      </p>
      <div v-if="index === 0 && bindings.length" class="binding-note">
        <span>本例绑定</span>
        <code v-for="binding in bindings" :key="binding">{{ binding }}</code>
      </div>
      <div v-if="!isVariant && mode !== 'html'" class="binding-note">
        <span>{{ mode === 'vue' ? 'Vue 3' : 'React 19' }}</span>
        <code>{{ slug }}.{{ mode === 'vue' ? 'vue' : 'jsx' }}</code>
        <span v-if="slug === 'form'">校验后查看结果，重置可清空表单。</span>
        <span v-else>{{ mode === 'vue' ? '通过组件 ref 的 .el 访问原生元素' : '通过 ref.current 访问原生元素' }}</span>
      </div>
      <DemoCard
        v-if="loaded?.key === key"
        :demo="loaded.rows[index]"
        :variant="isVariant"
        :slug="slug"
      />
      <div v-else-if="!failed" class="demo demo-loading" aria-busy="true">正在加载示例…</div>
    </section>
  </div>
</template>

<style scoped>
.demo-loading {
  padding: 32px;
  font-size: 14px;
  color: var(--vp-c-text-2);
}
</style>
