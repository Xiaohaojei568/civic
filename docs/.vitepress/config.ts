import { defineConfig } from 'vitepress'
import { cpSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { groups } from '../data/catalog'
import { searchSections } from './search'
import { variantExamples } from '../../scripts/variants.mjs'

const site = resolve('dist/site')
const library = resolve('dist/npm')
const project = resolve('.')
const assets = ['index.js', 'style.css', 'core', 'components']

variantExamples()

export default defineConfig({
  lang: 'zh-CN',
  title: 'CSDN UI',
  description: '原生 HTML、Vue 和 React 共用的 Web Components 组件库',
  head: [['link', { rel: 'icon', href: '/csdn.svg' }]],
  outDir: site,
  // 这些离线索引由相同数据生成，站点使用组件页中的可筛选 API。
  srcExclude: ['api/**', 'EXAMPLES.md', 'examples/.variants/**'],
  appearance: { storageKey: 'csdn:theme', initialValue: 'light' },
  lastUpdated: false,
  vue: {
    template: { compilerOptions: { isCustomElement: tag => tag.startsWith('csdn-') } },
  },
  vite: {
    optimizeDeps: { include: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime'] },
    resolve: {
      alias: {
        '/src/main.ts': resolve('src/main.ts'),
        '/csdn-ui/index.js': resolve('src/main.ts'),
        'csdn-ui/vue': resolve('src/vue.ts'),
        'csdn-ui/react': resolve('src/react.ts'),
        'csdn-ui/style.css': resolve('src/styles/theme.css'),
      },
      dedupe: ['vue', 'react', 'react-dom', '@vue/reactivity'],
    },
    esbuild: { jsx: 'automatic' },
    server: { fs: { allow: [project] } },
    plugins: [{
      name: 'csdn:standalone-examples',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          // 仅直接打开 HTML 时返回整页，示例源码的 ?raw 导入仍由 Vite 处理。
          const route = req.url ?? ''
          if (route === '/csdn-ui/style.css') {
            res.setHeader('Content-Type', 'text/css;charset=utf-8')
            return res.end(readFileSync('src/styles/theme.css'))
          }
          if (route === '/favicon.ico') {
            res.writeHead(302, { Location: '/csdn.svg' })
            return res.end()
          }
          if (!/^\/examples\/html\/[\w-]+\.html$/.test(route)) return next()
          try {
            const page = readFileSync(resolve('docs' + route), 'utf8')
            res.setHeader('Content-Type', 'text/html;charset=utf-8')
            res.end(page)
          } catch { next() }
        })
      },
    }],
  },
  // 独立 HTML 示例使用发布包中的原生入口，无需加载文档主题和 Vue。
  buildEnd() {
    cpSync('docs/examples/html', site + '/examples/html', { recursive: true })
    for (const asset of assets) {
      cpSync(library + '/' + asset, site + '/csdn-ui/' + asset, {
        recursive: true, filter: file => !file.endsWith('.d.ts'),
      })
    }
  },
  themeConfig: {
    logo: '/csdn.svg',
    nav: [
      { text: '组件', link: '/', activeMatch: '^/(?:index(?:\\.html)?|examples/(?!start)[^/]+)?$' },
      { text: '快速上手', link: '/examples/start', activeMatch: '^/examples/start' },
      { text: '图标库', link: '/icons' },
      { text: '开发手册', link: '/developer' },
    ],
    sidebar: {
      '/examples/': [
        { text: '使用指南', items: [{ text: '快速上手', link: '/examples/start' }] },
        ...groups.map(group => ({
          text: group.name,
          collapsed: false,
          items: group.items.map(({slug, title, name}) => ({ text: name + '  ' + title, link: '/examples/' + slug })),
        })),
      ],
    },
    outline: { level: [2, 3], label: '本页目录' },
    search: {
      provider: 'local',
      options: {
        miniSearch: { _splitIntoSections: searchSections },
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            displayDetails: '显示详情', resetButtonTitle: '清空搜索', noResultsText: '没有找到相关内容',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
          },
        },
      },
    },
    docFooter: { prev: '上一篇', next: '下一篇' },
    sidebarMenuLabel: '组件目录',
    returnToTopLabel: '回到顶部',
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    notFound: { title: '页面不存在', quote: '可以从组件目录重新开始。', linkLabel: '返回首页', linkText: '返回组件目录' },
  },
})
