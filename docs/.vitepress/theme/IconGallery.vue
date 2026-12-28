<script setup lang="ts">
import { computed, nextTick, onUnmounted, reactive, ref, shallowRef } from "vue";
import { withBase } from "vitepress";
import { icons, iconSvg, type Glyph as Icon } from "../../../src/icons/glyphs";
import Glyph from "./gallery/Glyph.vue";
import SearchBox from "./gallery/SearchBox.vue";

const categories = ["全部", ...new Set(icons.map(item => item.category))];
const category = ref("全部");
const query = ref("");
const selected = shallowRef(icons.find(icon => icon.name === "rocket") ?? icons[0]);
const defaults = { size: 40, strokeWidth: 1.8, color: "#5754d9", accent: "#089786" };
const options = reactive({ ...defaults, variant: "duotone" as "line" | "duotone" });
const styles = { line: "线性", duotone: "双色" } as const;
const inspector = ref<HTMLElement>();
const grid = ref<HTMLElement>();
const output = ref<HTMLTextAreaElement>();
const message = ref("");
let timer: number;

function normalize(name: string) {
  return name.toLowerCase().replace(/[\s_-]/g, "");
}
const filtered = computed(() => {
  const key = normalize(query.value);
  return icons.filter(item =>
    (category.value === "全部" || item.category === category.value) &&
    normalize(item.name + item.label).includes(key),
  );
});
const svg = computed(() => iconSvg(selected.value.name, { ...options, label: selected.value.label }));
const tag = computed(() => {
  const { size, strokeWidth, color, variant, accent } = options;
  const duo = variant === "duotone" ? ` variant="duotone" accent="${accent}"` : "";
  return `<csdn-icon name="${selected.value.name}" size="${size}" color="${color}"${duo} stroke-width="${strokeWidth}" label="${selected.value.label}"></csdn-icon>`;
});
const format = ref<"tag" | "svg">("tag");

function choose(icon: Icon) {
  selected.value = icon;
  message.value = "";
  if (matchMedia("(max-width: 780px)").matches) {
    inspector.value?.focus({ preventScroll: true });
    inspector.value?.scrollIntoView({ block: "start" });
  }
}
function returnToGrid() {
  grid.value?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')?.focus();
}
async function copy(kind: "tag" | "svg") {
  format.value = kind;
  try {
    await navigator.clipboard.writeText(kind === "tag" ? tag.value : svg.value);
    message.value = kind === "tag" ? "已复制组件标签" : "已复制 SVG";
  } catch {
    await nextTick();
    output.value?.focus();
    output.value?.select();
    message.value = "已选中代码，请手动复制";
  }
  clearTimeout(timer);
  timer = window.setTimeout(() => { message.value = ""; }, 2200);
}
function download() {
  const anchor = document.createElement("a");
  const url = URL.createObjectURL(new Blob([svg.value], { type: "image/svg+xml" }));
  anchor.href = url;
  anchor.download = selected.value.name + ".svg";
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
onUnmounted(() => clearTimeout(timer));
</script>

<template>
  <div id="gallery" class="ui-gallery">
    <div class="icon-heading">
      <div>
        <h1>CSDN Icons</h1>
        <p>{{ icons.length }} 个图标，采用 24 × 24 网格。选择图标，调整样式并复制代码。</p>
      </div>
      <SearchBox v-model="query" label="搜索图标" placeholder="搜索中文或英文名称" />
    </div>
    <div class="icon-layout">
      <div>
        <div class="icon-categories" role="group" aria-label="图标分类">
          <button
            v-for="item in categories" :key="item" type="button"
            :aria-pressed="category === item" @click="category = item"
          >{{ item }}</button>
        </div>
        <div v-if="filtered.length" ref="grid" class="glyphs">
          <button
            v-for="icon in filtered" :key="icon.name" type="button"
            :title="icon.label" :aria-pressed="selected.name === icon.name" @click="choose(icon)"
          >
            <span aria-hidden="true" v-html="iconSvg(icon.name, {
              variant: options.variant, strokeWidth: options.strokeWidth, accent: options.accent, size: 28
            })"></span>
            {{ icon.name }}
          </button>
        </div>
        <div v-else class="gallery-empty">
          <Glyph name="search" :size="30" />
          <p>当前分类没有匹配的图标</p>
          <button type="button" @click="category = '全部'; query = ''">查看全部图标</button>
        </div>
      </div>

      <aside ref="inspector" class="inspector" tabindex="-1" aria-label="调整图标">
        <div class="inspector-heading">
          <h2>{{ selected.name }} <small>{{ selected.label }}</small></h2>
          <button type="button" @click="Object.assign(options, defaults, { variant: 'duotone' }); format = 'tag'">
            <Glyph name="refresh" :size="14" /> 重置
          </button>
        </div>
        <div class="canvas" v-html="svg"></div>
        <div class="view-mode" role="group" aria-label="图标风格">
          <button
            v-for="(label, key) in styles" :key="key" type="button"
            :aria-pressed="options.variant === key" @click="options.variant = key"
          >{{ label }}</button>
        </div>
        <label class="adjust">
          尺寸
          <input v-model.number="options.size" type="range" min="16" max="96" step="2" />
          <output>{{ options.size }}px</output>
        </label>
        <label class="adjust">
          线宽
          <input v-model.number="options.strokeWidth" type="range" min="1" max="3" step=".1" />
          <output>{{ options.strokeWidth.toFixed(1) }}</output>
        </label>
        <div class="palette">
          <label>主色 <input v-model="options.color" type="color" /><span>{{ options.color }}</span></label>
          <label v-if="options.variant === 'duotone'">
            辅色 <input v-model="options.accent" type="color" /><span>{{ options.accent }}</span>
          </label>
        </div>
        <textarea
          ref="output" readonly :aria-label="format === 'tag' ? '图标标签' : 'SVG 源码'"
          :value="format === 'tag' ? tag : svg"
        ></textarea>
        <div class="actions">
          <button type="button" @click="copy('tag')"><Glyph name="copy" :size="16" />复制标签</button>
          <button type="button" @click="copy('svg')">复制 SVG</button>
          <button type="button" aria-label="下载 SVG" title="下载 SVG" @click="download">
            <Glyph name="download" :size="16" />
          </button>
        </div>
        <div class="notice" role="status">
          <span v-if="message">{{ message }}</span>
          <a v-else :href="withBase('/examples/icon.html')">图标组件用法 <Glyph name="arrow-right" :size="14" /></a>
          <button v-if="filtered.includes(selected)" type="button" @click="returnToGrid">
            返回图标列表
          </button>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped src="./gallery/common.css"></style>
<style scoped src="./gallery/icons.css"></style>
