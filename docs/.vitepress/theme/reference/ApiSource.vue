<script setup lang="ts">
import { computed, ref } from "vue";
import { name } from "../../../../package.json";
import { componentBaseName } from "../../../data/api/registry";
import { data as paths } from "./sources.data";
import type { Mode } from "./start-source";
import CodeSample from "./CodeSample.vue";

const props = defineProps<{ slug: string; tag: string; mode: Mode }>();
const declaration = computed(() => {
  const type = componentBaseName(props.tag) + "Instance";
  const entry = props.mode === "html" ? name : name + "/" + props.mode;
  const names = props.slug === "form" ? type + ", FormRule" : type;
  const imports = `import type { ${names} } from "${entry}";`;
  const code = props.mode === "vue"
    ? `import { ref } from "vue";\n${imports}\n\nconst componentRef = ref<${type}>();`
    : props.mode === "react"
      ? `import { useRef } from "react";\n${imports}\n\n// 在函数组件中声明\nconst componentRef = useRef<HTMLElementTagNameMap["${props.tag}"]>(null);\nconst instance: ${type} | null = componentRef.current;`
      : `${imports}\n\nconst element: ${type} | null = document.querySelector("${props.tag}");`;
  if (props.slug !== "form") return code;
  return code + `\n\nconst rules: Record<string, FormRule[]> = {\n  count: [{ type: "integer", min: 1, max: 50, message: "请输入 1 至 50 的整数" }]\n};`;
});

const files = import.meta.glob<string>("../../../../src/{package/*,icons}/*.ts", {
  query: "?raw",
  import: "default",
});
const path = paths[props.tag];
const load = files["../../../../src/" + path];
if (!load) throw Error("缺少组件源码 " + props.tag);
const source = ref("");
const failed = ref(false);

async function showSource(event: Event) {
  if (!(event.currentTarget as HTMLDetailsElement).open || source.value) return;
  failed.value = false;
  try {
    source.value = await load();
  } catch {
    failed.value = true;
  }
}
</script>

<template>
  <h2 id="types">类型声明<a class="header-anchor" href="#types" aria-label="定位到类型声明"></a></h2>
  <p>使用 TypeScript 时，可从对应入口导入实例类型，挂载后通过引用调用组件的公开方法。</p>
  <CodeSample file="TypeScript" :source="declaration" />
  <h2 id="source">组件源码<a class="header-anchor" href="#source" aria-label="定位到组件源码"></a></h2>
  <details class="component-source" @toggle="showSource">
    <summary>src/{{ path }}</summary>
    <p v-if="failed" role="alert">源码加载失败，请重新展开。</p>
    <pre v-else class="snippet" tabindex="0"><code>{{ source || "加载中…" }}</code></pre>
  </details>
</template>

<style scoped>
.component-source { border: 1px solid var(--vp-c-divider); border-radius: 10px; overflow: hidden; }
.component-source summary {
  padding: 12px 16px;
  cursor: pointer;
  margin: 0;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  color: var(--vp-c-brand-1);
  overflow-wrap: anywhere;
}
.component-source .snippet {
  padding: 16px;
  max-height: 60vh;
  overflow: auto;
  font-size: 13px;
  line-height: 1.8;
  border-top: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}
.component-source code { color: inherit; font-size: inherit; background: none; }
.component-source p { padding-inline: 16px; font-size: 14px; }
</style>
