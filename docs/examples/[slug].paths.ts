import { readFileSync } from 'node:fs'
import { components } from '../data/catalog'

export default {
  paths() {
    return [...components, { slug: 'start', title: '快速上手', name: 'CSDN UI' }].map(({slug, title, name}) => {
      const source = readFileSync('docs/examples/setup/' + slug + '.html', 'utf8')
      const intro = source.match(/<p class="intro">([\s\S]+?)<\/p>/)?.[1]
      if (!intro) throw Error('缺少组件介绍 ' + slug)
      const demos = readFileSync('docs/examples/.variants/' + slug + '/meta.json', 'utf8').trim()
      const description = intro.replace(/<[^>]+>/g, '')
      return {
        params: { slug },
        content: [
          '---',
          'title: ' + JSON.stringify(slug === 'start' ? title : title + ' ' + name),
          'description: ' + JSON.stringify(description),
          'demos: ' + demos,
          '---',
          '',
          '# ' + title + ' <span class="component-title">' + name + '</span>',
          '',
          '<p class="intro">' + intro + '</p>',
        ].join('\n'),
      }
    })
  },
}
