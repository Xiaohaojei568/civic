import { defineConfig } from 'vite'
import { csdnSetup } from '../scripts/csdn-setup.mjs'

// 仅为原生 HTML 的绑定、组件和独立片段测试提供编译环境。
export default defineConfig({
  publicDir: 'docs/public',
  plugins: [csdnSetup()],
})
