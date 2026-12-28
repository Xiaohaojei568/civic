<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from "vue";
import { components, groups } from "../../../data/catalog";
import { componentTags } from "../../../data/api/registry";
import Glyph from "../gallery/Glyph.vue";
import { preview } from "../gallery/preview";

const selected = defineModel<string>({ required: true });
const current = computed(() => components.find(item => item.slug === selected.value)!);
const picker = ref<HTMLElement>();
const trigger = ref<HTMLButtonElement>();
const search = ref<HTMLInputElement>();
const list = ref<HTMLElement>();
const listId = useId();
const open = ref(false);
const above = ref(false);
const height = ref(0);
const query = ref("");
const active = ref("");
// 搜索框、分组标题和六个完整选项。
const panelHeight = 46 + 33 + 6 * 39 + 8;

const normalize = (text: string) => text.toLowerCase().replace(/[\s_-]/g, "");
const catalog = groups.map(group => ({
  ...group,
  items: group.items.map(item => ({
    ...item,
    keywords: [item.title, item.name, item.slug, ...componentTags(item.slug)].map(normalize),
  })),
}));
const matches = computed(() => {
  const key = normalize(query.value);
  if (!key) return catalog;
  return catalog.map(group => ({
    ...group,
    items: group.items.filter(item => item.keywords.some(word => word.includes(key))),
  })).filter(group => group.items.length);
});
const items = computed(() => matches.value.flatMap(group => group.items));

function position() {
  const rect = trigger.value!.getBoundingClientRect();
  const viewport = window.visualViewport;
  const top = viewport?.offsetTop ?? 0;
  const header = Math.max(...[".VPNav", ".VPLocalNav"].map(selector =>
    document.querySelector(selector)?.getBoundingClientRect().bottom ?? 0));
  const before = rect.top - Math.max(top, header) - 14;
  const after = top + (viewport?.height ?? window.innerHeight) - rect.bottom - 14;
  above.value = after < panelHeight && before > after;
  height.value = Math.min(panelHeight, Math.max(120, above.value ? before : after));
}

// 只移动列表的滚动条，避免把文档一并滚动。
function reveal(initial = false) {
  const box = list.value;
  const row = document.getElementById(listId + "-" + active.value);
  if (!box || !row) return;
  if (initial) box.scrollTop = row.parentElement!.offsetTop;
  if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop;
  else if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight)
    box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight + 6;
}

function show() {
  query.value = "";
  active.value = selected.value;
  position();
  open.value = true;
  nextTick(() => {
    search.value?.focus({ preventScroll: true });
    reveal(true);
  });
}

function close() {
  open.value = false;
  trigger.value?.focus({ preventScroll: true });
}

function choose(slug: string) {
  selected.value = slug;
  close();
}

function onKey(event: KeyboardEvent) {
  if (event.isComposing) return;
  if (event.key === "Escape") {
    event.preventDefault();
    close();
  } else if (event.key === "Enter" && active.value) {
    event.preventDefault();
    choose(active.value);
  } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const rows = items.value;
    if (!rows.length) return;
    const index = rows.findIndex(item => item.slug === active.value);
    const direction = event.key === "ArrowDown" ? 1 : -1;
    active.value = rows[(index + direction + rows.length) % rows.length].slug;
    reveal();
  }
}

watch(query, () => {
  active.value = query.value ? items.value[0]?.slug ?? "" : selected.value;
  if (list.value) list.value.scrollTop = 0;
  nextTick(() => reveal(true));
});

watch(open, (visible, _, onCleanup) => {
  if (!visible) return;
  const outside = (event: Event) => {
    if (!picker.value?.contains(event.target as Node)) open.value = false;
  };
  const controller = new AbortController();
  const options = { signal: controller.signal };
  document.addEventListener("pointerdown", outside, options);
  document.addEventListener("focusin", outside, options);
  window.addEventListener("resize", position, options);
  window.addEventListener("scroll", position, options);
  window.visualViewport?.addEventListener("resize", position, options);
  window.visualViewport?.addEventListener("scroll", position, options);
  onCleanup(() => controller.abort());
});
</script>

<template>
  <div ref="picker" class="component-picker">
    <button ref="trigger" type="button" class="picker-trigger" aria-haspopup="listbox"
      :aria-expanded="open" :aria-controls="open ? listId : undefined"
      :aria-label="'选择组件，当前为' + current.title + ' ' + current.name"
      @click="open ? close() : show()" @keydown.down.prevent="show" @keydown.up.prevent="show"
      @keydown.esc="close">
      <svg class="thumbnail" aria-hidden="true" viewBox="0 0 160 100" v-html="preview(current.slug)" />
      <span>{{ current.title }}</span>
      <span class="english">{{ current.name }}</span>
      <Glyph class="caret" name="arrow-down" :size="15" />
    </button>
    <div v-if="open" class="picker-panel" :class="{ above }" :style="{ maxHeight: height + 'px' }">
      <div class="picker-search">
        <Glyph name="search" :size="17" />
        <input ref="search" v-model="query" role="combobox" autocomplete="off" spellcheck="false"
          aria-label="搜索组件" placeholder="搜索中文名、英文名或标签" aria-autocomplete="list"
          aria-expanded="true" :aria-controls="listId"
          :aria-activedescendant="active ? listId + '-' + active : undefined" @keydown="onKey" />
        <button v-if="query" type="button" aria-label="清空搜索" @click="query = ''; search?.focus()" @keydown.esc="close">
          <Glyph name="close" :size="15" />
        </button>
        <span v-else class="count">{{ items.length }}</span>
      </div>
      <div ref="list" :id="listId" role="listbox" aria-label="组件列表" class="picker-list">
        <div v-for="group in matches" :key="group.id" role="group" :aria-label="group.name">
          <div class="group-label" aria-hidden="true">{{ group.name }}</div>
          <div v-for="item in group.items" :key="item.slug" :id="listId + '-' + item.slug"
            class="picker-option" :class="{ active: active === item.slug }" role="option"
            :aria-selected="selected === item.slug" :data-slug="item.slug"
            @pointermove="active = item.slug" @mousedown.prevent @click="choose(item.slug)">
            <svg class="thumbnail" aria-hidden="true" viewBox="0 0 160 100" v-html="preview(item.slug)" />
            <span>{{ item.title }}</span>
            <span class="english">{{ item.name }}</span>
            <Glyph v-if="selected === item.slug" name="check" :size="17" />
          </div>
        </div>
      </div>
      <div v-if="!items.length" class="empty" role="status">没有找到匹配的组件</div>
    </div>
  </div>
</template>

<style scoped>
.component-picker {
  position: relative;
  width: min(100%, 354px);
  min-width: 0;
  font-size: 14px;
  line-height: 1.5;
}
.picker-trigger, .picker-option, .picker-search {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--vp-c-text-1);
}
.picker-trigger, .picker-option {
  white-space: nowrap;
  font-weight: 500;
}
.picker-trigger {
  width: 100%;
  padding: 7px 13px 7px 9px;
  border: 1px solid var(--vp-c-gray-2);
  border-radius: 9px;
  background: var(--vp-c-bg);
  transition: border-color .15s, box-shadow .15s;
}
.picker-trigger:hover { border-color: var(--vp-c-brand-1); }
.picker-trigger:is(:focus-visible, [aria-expanded="true"]) {
  outline: none;
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 3px var(--vp-c-brand-soft);
}
.caret { color: var(--vp-c-text-2); transition: transform .15s; }
[aria-expanded="true"] .caret { color: var(--vp-c-brand-1); transform: rotate(180deg); }
.thumbnail {
  flex: none;
  width: 42px;
  height: 27px;
  background: var(--vp-c-bg-soft);
  border-radius: 5px;
}
.english {
  flex: 1;
  text-align: left;
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 400;
  white-space: normal;
  overflow-wrap: anywhere;
}
.picker-panel {
  display: flex;
  flex-direction: column;
  position: absolute;
  z-index: 10;
  inset: calc(100% + 7px) 0 auto;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  box-shadow: 0 12px 32px -8px #121a4a29, 0 3px 9px #121a4a0a;
  overflow: hidden;
}
.picker-panel.above { inset-block: auto calc(100% + 7px); }
.picker-search {
  flex: none;
  padding: 0 15px;
  height: 46px;
  color: var(--vp-c-text-2);
  border-bottom: 1px solid var(--vp-c-divider);
}
.picker-search input {
  min-width: 0;
  flex: 1;
  height: 100%;
  color: var(--vp-c-text-1);
  font: inherit;
  outline: none;
}
.picker-search button { display: flex; padding: 4px; border-radius: 5px; }
.picker-search button:hover { background: var(--vp-c-bg-soft); }
.count { font-size: 12px; color: var(--vp-c-text-2); font-variant-numeric: tabular-nums; }
.picker-list {
  position: relative;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0 6px 6px;
  scrollbar-width: thin;
  scrollbar-color: var(--vp-c-gray-2) transparent;
}
.group-label {
  padding: 10px 10px 5px;
  font-size: 12px;
  font-weight: 500;
  color: var(--vp-c-text-2);
}
.picker-option { cursor: pointer; border-radius: 7px; padding: 6px 9px; }
.picker-option.active { background: var(--vp-c-brand-soft); }
.picker-option[aria-selected="true"], .picker-option.active { color: var(--vp-c-brand-1); }
.picker-option.active .english { color: inherit; }
.empty { padding: 22px 12px; text-align: center; color: var(--vp-c-text-2); }
@media (max-width: 480px) {
  .picker-search input { font-size: 16px; }
  .picker-search input::placeholder { font-size: 13px; }
  .picker-trigger, .picker-option { gap: 7px; }
  .english { font-size: 12px; }
}
</style>
