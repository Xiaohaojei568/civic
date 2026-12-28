import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { components } from '../data/catalog'
import { componentName, componentTags, reference } from '../data/api/registry'

// VitePress 的默认索引只读 Markdown 文件，动态组件路由没有对应的独立文件。
export function searchSections(file: string) {
  const slug = basename(file, '.md')
  if (slug === 'index') return [{ titles: ['组件总览'], text: '组件目录 分类 收藏' }]
  if (slug === 'icons') return [{ titles: ['图标库'], text: '图标 Icons SVG 下载' }]
  if (slug === 'start') return [
    { titles: ['快速上手'], text: '原生 HTML Vue 3 React 19 Web Components' },
    { titles: ['快速上手', '安装与准备'], anchor: 'installation', text: '安装 CDN 免安装 UNPKG Vite npm pnpm Yarn 本地包 静态资源自托管' },
    { titles: ['快速上手', '引入与使用'], anchor: 'first-component', text: '全量引入 按需引入 按组件路径引入 importmap 下载示例' },
    { titles: ['快速上手', '运行与验证'], anchor: 'run-example', text: '启动开发服务器 构建 部署' },
    { titles: ['快速上手', '数据绑定与事件'], anchor: 'data-binding', text: '双向绑定 bindModel v-model v-module onValueChange useState' },
    { titles: ['快速上手', '查找按需入口'], anchor: 'entry-lookup', text: '组件路径 导入语句' },
    { titles: ['快速上手', '常见问题'], anchor: 'common-questions', text: '样式 无法加载 服务端渲染' },
  ]
  const component = components.find(item => item.slug === slug)
  // 返回空值让普通 Markdown（如开发手册）继续使用内置的标题和段落索引。
  if (!component) return undefined!

  const title = component.title + ' ' + component.name
  const tags = componentTags(slug)
  const sections: { titles: string[]; anchor?: string; text: string }[] = [
    { titles: [title], text: [slug, ...tags, ...tags.map(componentName)].join(' ') },
  ]
  const demos = JSON.parse(readFileSync('docs/examples/.variants/' + slug + '/meta.json', 'utf8'))
  for (const demo of demos.variants) {
    sections.push({ titles: [title, demo.title], anchor: demo.id, text: demo.description })
  }
  const api = reference[slug]
  for (const [i, tag] of tags.entries()) {
    const spec = i === 0 ? api : api.children![tag]
    const fields = [spec.props, spec.methods, spec.events, spec.slots]
    sections.push({
      titles: [title, componentName(tag) + ' API'],
      anchor: i === 0 ? 'api-main' : 'api-' + tag,
      text: fields.flatMap(rows => rows?.map(row => row.name) ?? []).join(' '),
    })
  }
  return sections
}
