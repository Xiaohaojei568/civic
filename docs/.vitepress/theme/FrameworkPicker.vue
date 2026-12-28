<script setup lang="ts">
import type { Framework } from './framework'
defineProps<{ mode: Framework }>()
defineEmits<{ change: [mode: Framework] }>()
const labels = { html: 'HTML', vue: 'Vue', react: 'React' } as const
</script>

<template>
  <div class="framework-picker" role="group" aria-label="示例环境">
    <button v-for="(label, key) in labels" :key="key" type="button" :aria-pressed="mode === key" @click="$emit('change', key)">
      <svg v-if="key === 'html'" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#e44d26" d="M2 1h20l-2 20-8 2-8-2Z"/><path fill="#fff" d="M6 5h12l-.2 2.4H8.5l.2 2.4h8.8l-.8 7.2-4.7 1.4L7.3 17 7 13.6h2.4l.2 1.6 2.4.7 2.5-.7.3-3.1H6.6Z"/>
      </svg>
      <svg v-else-if="key === 'vue'" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#41b883" d="M0 2h5l7 12L19 2h5L12 23Z"/><path fill="#35495e" d="M5 2h4.5L12 6l2.5-4H19l-7 12Z"/>
      </svg>
      <svg v-else viewBox="0 0 24 24" fill="none" stroke="#16b7dd" stroke-width="1.5" aria-hidden="true">
        <circle cx="12" cy="12" r="1.6" fill="#16b7dd"/>
        <ellipse v-for="angle in [0,60,120]" :key="angle" cx="12" cy="12" rx="11.2" ry="4.2" :transform="'rotate('+angle+' 12 12)'"/>
      </svg>
      {{ label }}
    </button>
  </div>
</template>

<style scoped>
.framework-picker { display: inline-flex; align-items: center; gap: 2px; padding: 4px; background: var(--tint); border: 1px solid var(--line); border-radius: 11px; font-size: 13px; line-height: 22px; }
.framework-picker button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 4px 12px; border: 1px solid transparent; border-radius: 7px; color: var(--muted); font-weight: 550; }
.framework-picker button:hover { color: var(--ink); }
.framework-picker button[aria-pressed="true"] { background: var(--paper); color: var(--ink); border-color: var(--line); box-shadow: 0 1px 4px #15205110; }
.framework-picker svg { width: 16px; height: 16px; }
@media (max-width: 440px) { .framework-picker button { padding-inline: 8px; } }
</style>
