<script setup lang="ts">
import { ref } from "vue";
import Glyph from "./Glyph.vue";

defineProps<{ modelValue: string; placeholder: string; label: string }>();
defineEmits<{ "update:modelValue": [value: string] }>();
const input = ref<HTMLInputElement>();
</script>

<template>
  <div class="search-box">
    <Glyph name="search" />
    <input
      ref="input" :value="modelValue" :aria-label="label" :placeholder="placeholder"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      @keydown.esc="$emit('update:modelValue', '')"
    />
    <button v-if="modelValue" type="button" aria-label="清空搜索" @click="$emit('update:modelValue', ''); input?.focus()">
      <Glyph name="close" :size="16" />
    </button>
  </div>
</template>

<style scoped>
.search-box {
  display: flex;
  align-items: center;
  gap: 9px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  border-radius: 9px;
  padding: 0 10px 0 13px;
  color: var(--vp-c-text-2);
  min-width: 0;
  height: 40px;
}
.search-box:focus-within {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 3px var(--vp-c-brand-soft);
}
input {
  flex: 1;
  min-width: 0;
  height: 100%;
  color: var(--vp-c-text-1);
  font-size: 14px;
  outline: none;
}
button { display: grid; place-items: center; height: 100%; min-width: 24px; }
button:hover { color: var(--vp-c-brand-1); }
</style>
