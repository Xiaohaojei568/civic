<!-- @content -->

<script setup>
import ComponentPage from '../.vitepress/theme/ComponentPage.vue'
import { useFramework } from '../.vitepress/theme/framework'
const { mode, select } = useFramework()
</script>

<ComponentPage :key="$params.slug" :slug="$params.slug" :mode="mode" @change="select" />
