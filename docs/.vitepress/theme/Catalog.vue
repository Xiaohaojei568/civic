<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { withBase } from "vitepress";
import { components, groups } from "../../data/catalog";
import type { IconName } from "../../../src/icons/glyphs";
import FrameworkPicker from "./FrameworkPicker.vue";
import { useFramework } from "./framework";
import Glyph from "./gallery/Glyph.vue";
import SearchBox from "./gallery/SearchBox.vue";
import { preview } from "./gallery/preview";

const { mode, select } = useFramework();
const paths = (slug: string) =>
  withBase("/examples/" + slug + ".html") + (mode.value === "html" ? "" : "?framework=" + mode.value);
const symbols: Record<string, IconName> = {
  all: "grid", basic: "layers", config: "settings", form: "clipboard", data: "chart",
  navigation: "compass", feedback: "chat", others: "apps", star: "star",
};
const active = ref("all");
const layout = ref<"grid" | "list">("grid");
const stars = ref(new Set<string>());
const query = ref("");
const categories = computed(() => [
  { id: "all", name: "全部组件", count: components.length },
  ...groups.map(group => ({ id: group.id, name: group.name, count: group.items.length })),
  { id: "star", name: "我的收藏", count: stars.value.size },
]);

function normalize(name: string) {
  return name.toLowerCase().replace(/[\s_-]/g, "");
}
const matching = computed(() => {
  const key = normalize(query.value).replace(/^csdn/, "");
  return groups
    .filter(({ id }) => ["all", "star", id].includes(active.value))
    .map(group => ({
      ...group,
      items: group.items.filter(({ slug, title, name }) =>
        (active.value !== "star" || stars.value.has(slug)) &&
        normalize(title + name + slug).includes(key),
      ),
    }))
    .filter(group => group.items.length);
});
const count = computed(() => matching.value.reduce((total, group) => total + group.items.length, 0));

function readCategory() {
  const key = location.hash.slice(1);
  active.value = categories.value.some(group => group.id === key) ? key : "all";
}
function filter(id: string) {
  active.value = id;
  query.value = "";
  const url = new URL(location.href);
  url.hash = id === "all" ? "" : id;
  history.replaceState(history.state, "", url);
  window.scrollTo(0, 0);
}
function save(key: string, value: string) {
  try { localStorage.setItem("csdn:" + key, value); } catch { /* 存储被禁用时保留本页状态 */ }
}
function favorite(slug: string) {
  if (stars.value.has(slug)) stars.value.delete(slug);
  else stars.value.add(slug);
  save("stars", JSON.stringify([...stars.value]));
}
onMounted(() => {
  readCategory();
  window.addEventListener("hashchange", readCategory);
  try {
    if (localStorage.getItem("csdn:layout") === "list") layout.value = "list";
    const saved = JSON.parse(localStorage.getItem("csdn:stars") ?? "[]");
    if (Array.isArray(saved))
      stars.value = new Set(components.filter(item => saved.includes(item.slug)).map(item => item.slug));
  } catch { /* 旧数据损坏时仍可浏览组件 */ }
});
onUnmounted(() => window.removeEventListener("hashchange", readCategory));
</script>

<template>
  <div id="catalog" class="ui-gallery">
    <div class="catalog-hero">
      <div>
        <h1>组件总览</h1>
        <p>浏览 {{ groups.length }} 个分类的 {{ components.length }} 个组件，切换框架查看示例和 API。</p>
        <div class="hero-links">
          <a :href="paths('start')">快速上手 <Glyph name="arrow-right" :size="16" /></a>
          <a :href="withBase('/developer.html')"><Glyph name="notebook" :size="16" /> 开发手册</a>
        </div>
      </div>
      <img :src="withBase('/catalog.svg')" width="430" height="160" alt="" />
    </div>

    <div class="catalog-layout">
      <nav class="categories" aria-label="组件分类">
        <h2>组件分类</h2>
        <button
          v-for="category of categories" :key="category.id" type="button"
          :aria-pressed="active === category.id" @click="filter(category.id)"
        >
          <Glyph :name="symbols[category.id]" />
          {{ category.name }}
          <span>{{ category.count }}</span>
        </button>
      </nav>

      <div class="results">
        <div class="catalog-toolbar">
          <SearchBox v-model="query" label="搜索组件" placeholder="搜索组件名称或标签" />
          <FrameworkPicker :mode="mode" @change="select" />
          <div class="view-mode" role="group" aria-label="切换布局">
            <button
              v-for="key of (['grid', 'list'] as const)" :key="key" type="button"
              :aria-pressed="layout === key" :title="key === 'list' ? '列表视图' : '网格视图'"
              :aria-label="key === 'list' ? '列表视图' : '网格视图'"
              @click="layout = key; save('layout', key)"
            >
              <Glyph :name="key" />
            </button>
          </div>
        </div>
        <p v-if="query" class="match-count" role="status">找到 {{ count }} 个组件</p>
        <section v-for="group of matching" :key="group.id">
          <h2 class="group-title">{{ group.name }} <small>{{ group.items.length }}</small></h2>
          <div class="entries" :class="layout">
            <article v-for="item of group.items" :key="item.slug">
              <a :href="paths(item.slug)">
                <div class="mini" aria-hidden="true">
                  <svg viewBox="0 0 160 100" v-html="preview(item.slug)" />
                </div>
                <div class="caption"><b>{{ item.title }}</b><span>{{ item.name }}</span></div>
              </a>
              <a class="api-link" :href="paths(item.slug) + '#api'" :aria-label="item.title + ' API'">
                API <Glyph name="arrow-right" :size="14" />
              </a>
              <button
                class="star" type="button" :title="stars.has(item.slug) ? '取消收藏' : '收藏'"
                :aria-label="'收藏' + item.title" :aria-pressed="stars.has(item.slug)"
                @click="favorite(item.slug)"
              >
                <Glyph name="star" :size="16" />
              </button>
            </article>
          </div>
        </section>
        <div v-if="!count" class="gallery-empty">
          <Glyph :name="query ? 'search' : 'star'" :size="30" />
          <p>{{ query ? "当前分类没有匹配的组件" : "点击组件右上角的星标，即可在这里查看收藏。" }}</p>
          <button type="button" @click="filter('all')">查看全部组件</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped src="./gallery/common.css"></style>
<style scoped src="./gallery/catalog.css"></style>
