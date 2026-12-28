import DefaultTheme from 'vitepress/theme'
import { inBrowser, type Theme } from 'vitepress'
import { h } from 'vue'
import DocScrollbar from './DocScrollbar.vue'
import { preserveFramework } from './framework'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, {
    'layout-bottom': () => h(DocScrollbar),
    'sidebar-nav-after': () => h(DocScrollbar, { sidebar: true }),
  }),
  enhanceApp({ router }) {
    if (inBrowser) preserveFramework(router)
  },
} satisfies Theme
