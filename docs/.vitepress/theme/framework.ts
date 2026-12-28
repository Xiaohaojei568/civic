import { computed, onMounted, onUnmounted, ref } from 'vue'
import { inBrowser, type useRouter } from 'vitepress'

export type Framework = 'html' | 'vue' | 'react'

const active = ref<Framework>('html')

function sync() {
  const mode = new URLSearchParams(location.search).get('framework')
  active.value = mode === 'react' || mode === 'vue' ? mode : 'html'
}

// 保留可分享的地址。只切换示例环境时保持当前滚动位置。
export function useFramework() {
  onMounted(() => {
    sync()
    window.addEventListener('popstate', sync)
  })
  onUnmounted(() => window.removeEventListener('popstate', sync))
  return {
    mode: computed(() => active.value),
    select(mode: Framework) {
      if (!inBrowser || active.value === mode) return
      const url = new URL(location.href)
      if (mode === 'html') url.searchParams.delete('framework')
      else url.searchParams.set('framework', mode)
      history.replaceState(history.state, '', url)
      active.value = mode
    },
  }
}

export function preserveFramework(router: ReturnType<typeof useRouter>) {
  router.onBeforeRouteChange = href => {
    if (active.value === 'html') return
    const url = new URL(href, location.href)
    if (url.searchParams.has('framework') || !/^\/(examples\/|$|index.html)/.test(url.pathname)) return
    url.searchParams.set('framework', active.value)
    void router.go(url.href)
    return false
  }
  // 首次水合时保持服务端的 HTML 结构，由 onMounted 应用 URL 中的环境。
  let initialized = false
  router.onAfterRouteChange = () => {
    if (initialized) sync()
    initialized = true
  }
}
