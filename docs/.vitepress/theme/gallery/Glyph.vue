<script setup lang="ts">
import { iconSvg, type IconName } from "../../../../src/icons/glyphs";

defineProps<{ name: IconName; size?: number }>();
</script>

<template>
  <span class="ui-glyph" aria-hidden="true" v-html="iconSvg(name, { size: size ?? 18 })"></span>
</template>

<style scoped>
.ui-glyph { display: inline-flex; flex: none; vertical-align: middle; }
</style>
