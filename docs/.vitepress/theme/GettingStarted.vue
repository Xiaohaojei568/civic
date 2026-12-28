<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { withBase } from "vitepress";
import { name, version } from "../../../package.json";
import Glyph from "./gallery/Glyph.vue";
import ComponentPicker from "./reference/ComponentPicker.vue";
import { componentTags } from "../../data/api/registry";
import { loadDemos } from "./demos/loadDemos";
import { componentImport, entryPath, exportNames, sample, vueInstall, type Mode } from "./reference/start-source";
import CodeSample from "./reference/CodeSample.vue";

const props = defineProps<{ mode: Mode; slug: string }>();
const emit = defineEmits<{ ready: []; error: [error: unknown] }>();
const environments = {
  html: { label: "HTML", file: "index.html", template: "vanilla", hint: "支持 Vite 项目和静态网页，无需安装框架。" },
  vue: { label: "Vue", file: "src/App.vue", template: "vue", hint: "适用于 Vue 3.5 及以上的 3.x 项目，无需配置自定义标签。" },
  react: { label: "React", file: "src/App.jsx", template: "react", hint: "请使用 React 19 和对应版本的 react-dom。" },
};
const env = computed(() => environments[props.mode]);
const archive = `${name}-${version}.tgz`;
const commands = {
  npm: "npm install " + name,
  pnpm: "pnpm add " + name,
  Yarn: "yarn add " + name,
  本地包: "npm install ./" + archive,
};
const manager = ref<keyof typeof commands>("npm");
const runner = computed(() => manager.value === "pnpm" ? "pnpm dev" : manager.value === "Yarn" ? "yarn dev" : "npm run dev");
const scaffold = computed(() => `npm create vite@latest csdn-demo -- --template ${env.value.template}\ncd csdn-demo\nnpm install`);
const partial = ref(false);
const staticHtml = ref(false);
const staticSite = computed(() => props.mode === "html" && staticHtml.value);
const setup = computed(() => props.mode === "vue" && !partial.value);
const entry = computed(() => entryPath(props.mode, staticSite.value));
const code = computed(() => sample(props.mode, partial.value, staticSite.value));
const selected = ref("button");
const tags = computed(() => componentTags(selected.value));
const choices = computed(() => exportNames(props.mode, selected.value));
const chosen = ref<string[]>([]);
watch(choices, names => { chosen.value = names.slice(0, 1); }, { immediate: true });
const single = computed(() => componentImport(props.mode, staticSite.value, selected.value, chosen.value));
const href = computed(() => withBase(`/examples/${selected.value}.html`) +
  (props.mode === "html" ? "" : "?framework=" + props.mode));

function toggle(item: string) {
  if (!chosen.value.includes(item)) chosen.value.push(item);
  else if (chosen.value.length > 1) chosen.value = chosen.value.filter(name => name !== item);
}

const qty = ref(3);
const counter = ref<HTMLElement & { value: number }>();
const stage = ref<HTMLElement>();
function change(event: Event) {
  qty.value = Number((event as CustomEvent).detail);
}
function increment() {
  if (!counter.value) return;
  // 与原生示例一样，仅在操作时写入控件，切换安装选项时保留当前输入。
  counter.value.value = ++qty.value;
}

// 在浏览器内加载当前环境的真实示例，切换框架时解除旧实例与节点的关联。
onMounted(() => {
  watch(() => props.mode, async (mode, _previous, onCleanup) => {
    let disposed = false;
    let unmount: (() => void) | undefined;
    onCleanup(() => { disposed = true; unmount?.(); });
    try {
      if (mode === "html") {
        qty.value = 3;
        await nextTick();
        await Promise.all([customElements.whenDefined("csdn-input-number"), customElements.whenDefined("csdn-button")]);
        if (!disposed) emit("ready");
        return;
      }
      const [demo] = await loadDemos("start", mode, "combined");
      if (disposed || !stage.value) return;
      unmount = demo.mount(stage.value);
      emit("ready");
    } catch (error) {
      if (!disposed) emit("error", error);
    }
  }, { immediate: true, flush: "post" });
});
</script>

<template>
  <div class="quick-guide">
    <section id="install">
      <h2 id="installation">安装组件库<a class="header-anchor" href="#installation" aria-label="定位到安装组件库"></a></h2>
      <p>{{ env.hint }}在项目根目录安装一次，三种环境共用同一个包。</p>
      <div class="guide-options" role="group" aria-label="安装方式">
        <button v-for="(_, key) in commands" :key="key" type="button"
          :aria-pressed="key === manager" @click="manager = key">{{ key }}</button>
      </div>
      <p v-if="manager === '本地包'">将 <code>{{ archive }}</code> 放在应用的 <code>package.json</code> 同级目录。</p>
      <CodeSample :source="commands[manager]" command />
      <details>
        <summary>还没有项目？用 Vite 创建 {{ env.label }} 项目</summary>
        <CodeSample :source="scaffold" command />
        <p>创建完成后，在 <code>csdn-demo</code> 目录执行上面的组件库安装命令。</p>
      </details>
    </section>

    <section id="import">
      <h2 id="first-component">引入与使用<a class="header-anchor" href="#first-component" aria-label="定位到引入与使用"></a></h2>
      <div class="guide-tools">
        <div class="guide-options import-options" role="group" aria-label="引入方式">
          <button type="button" :aria-pressed="!partial" @click="partial = false">全量引入</button>
          <button type="button" :aria-pressed="partial" @click="partial = true">按需引入</button>
        </div>
        <div v-if="mode === 'html'" class="guide-options html-options" role="group" aria-label="HTML 运行方式">
          <button type="button" :aria-pressed="!staticSite" @click="staticHtml = false">Vite 项目</button>
          <button type="button" :aria-pressed="staticSite" @click="staticHtml = true">静态网页</button>
        </div>
      </div>
      <p>
        <template v-if="mode === 'html'">
          <template v-if="partial">按组件路径引入，例如 <code>{{ entryPath(mode, staticSite, "button") }}</code>。本例使用数字输入框和按钮。</template>
          <template v-else>从 <code>{{ entry }}</code> 一次注册全部组件，直接在页面中使用 <code>csdn-</code> 标签。</template>
        </template>
        <template v-else-if="partial">从 <code>{{ entry }}</code> 具名导入需要的组件。构建工具可移除未使用的组件模块。</template>
        <template v-else-if="setup">在 <code>src/main.js</code> 中从 <code>{{ entry }}</code> 导入插件并调用 <code>app.use(CsdnUI)</code>，即可在模板中直接使用组件。</template>
        <template v-else>从 <code>{{ entry }}</code> 默认导入组件集合，在 JSX 中使用 <code>&lt;CsdnUI.CsdnButton /&gt;</code>。</template>
        组件首次注册时会自动加载默认主题。
      </p>
      <p v-if="staticSite">
        将 <code>node_modules/csdn-ui/</code> 中的 <code>index.js</code> 和整个 <code>core/</code> 目录复制到网站的
        <code>/csdn-ui/</code> 目录。按需引入时再复制 <code>components/</code> 目录。保留目录结构，通过 HTTP 服务访问网页。
      </p>
      <div class="starter-example">
        <div class="guide-preview">
          <span>运行效果</span>
          <div v-if="mode === 'html'" class="counter-demo">
            <csdn-input-number ref="counter" min="0" value="3" @change="change" />
            <csdn-button type="primary" @click="increment">增加</csdn-button>
            <output>数量 {{ qty }}</output>
          </div>
          <div v-else ref="stage" class="stage"></div>
        </div>
        <CodeSample v-if="setup" file="src/main.js" :source="vueInstall" />
        <CodeSample :file="env.file" :source="code" />
      </div>
      <p>
        <template v-if="setup">把两段代码分别放入对应文件，</template>
        <template v-else>把代码放入 <code>{{ env.file }}</code>，</template>
        <template v-if="staticSite">打开已部署的页面。</template>
        <template v-else>在项目目录运行 <code>{{ runner }}</code>。</template>
        点击“增加”，数量会从 3 变为 4。
      </p>
      <details v-if="!staticSite">
        <summary>可选 · 提前加载主题变量</summary>
        <p>需要在组件挂载前使用主题变量时，可在应用入口添加以下代码。</p>
        <CodeSample :file="mode === 'html' ? 'index.html · 模块脚本' : mode === 'vue' ? 'src/main.js' : 'src/main.jsx'"
          :source="`import &quot;${name}/style.css&quot;;`" />
      </details>
    </section>

    <section id="component-import">
      <h2 id="entry-lookup">查找按需入口<a class="header-anchor" href="#entry-lookup" aria-label="定位到查找按需入口"></a></h2>
      <p>
        <template v-if="mode === 'html'">选择组件，复制导入语句后即可使用下方标签。</template>
        <template v-else>选择组件，勾选需要的导出项，即可复制对应的导入语句。</template>
        请先移除项目中的全量引入代码。
      </p>
      <div class="import-panel">
        <div class="selection">
          <ComponentPicker v-model="selected" />
          <a :href="href">查看示例与 API <Glyph name="arrow-right" :size="14" /></a>
        </div>
        <div class="guide-exports" role="group" aria-label="当前组件可用入口">
          <template v-if="mode === 'html'">
            <code v-for="tag in tags" :key="tag">&lt;{{ tag }}&gt;</code>
          </template>
          <template v-else>
            <button v-for="item in choices" :key="item" type="button"
              :aria-pressed="chosen.includes(item)" @click="toggle(item)">
              <Glyph v-if="chosen.includes(item)" name="check" :size="14" />{{ item }}
            </button>
          </template>
        </div>
        <CodeSample class="entry-line" :source="single" />
      </div>
    </section>
  </div>
</template>

<style scoped>
.quick-guide { font-size: 15px; }
.quick-guide section { scroll-margin-top: 90px; }
.quick-guide p { margin: 12px 0; color: var(--vp-c-text-2); line-height: 1.85; }
.quick-guide details { margin: 14px 0; }
.quick-guide details summary {
  width: fit-content;
  margin: 0 0 10px;
  cursor: pointer;
  color: var(--vp-c-brand-1);
  font-size: 14px;
  font-weight: 500;
}
.quick-guide details p { font-size: 14px; }
.guide-tools, .selection, .guide-exports, .guide-preview, .counter-demo, .quick-guide .stage {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.guide-tools, .selection { justify-content: space-between; }
.guide-options {
  display: inline-flex;
  flex-wrap: wrap;
  padding: 4px;
  gap: 4px;
  background: var(--vp-c-bg-soft);
  border-radius: 9px;
  margin-bottom: 12px;
}
.guide-tools .guide-options { margin-bottom: 0; }
.guide-options button, .guide-exports button {
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  padding: 3px 12px;
  min-height: 30px;
  white-space: nowrap;
  color: var(--vp-c-text-2);
  border: 1px solid transparent;
  border-radius: 6px;
  transition: background .15s, color .15s, border-color .15s;
}
.guide-options button[aria-pressed="true"] {
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
  box-shadow: 0 1px 4px #1f23651a;
}
.guide-exports button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--vp-c-bg);
  border-color: var(--vp-c-divider);
  font-family: var(--vp-font-family-mono);
}
.guide-exports button[aria-pressed="true"] { color: var(--vp-c-brand-1); border-color: currentColor; background: var(--vp-c-brand-soft); }
.quick-guide button:hover, .quick-guide button:focus-visible { color: var(--vp-c-brand-1); }
.starter-example { border: 1px solid var(--vp-c-divider); border-radius: 12px; overflow: hidden; margin: 16px 0; }
.guide-preview { padding: 24px; gap: 18px; min-height: 86px; }
.guide-preview > span { color: var(--vp-c-text-2); font-size: 13px; }
.guide-preview :deep(output) { color: var(--vp-c-brand-1); font-size: 14px; font-weight: 500; }
.guide-preview :deep(csdn-input-number) { width: min(100%, 150px); }
.quick-guide .stage, .counter-demo { min-width: 0; min-height: 0; padding: 0; }
.starter-example :deep(.code-sample) { border-width: 1px 0 0; border-radius: 0; }
.import-panel {
  margin-top: 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
}
.selection { padding: 20px 20px 0; }
.selection a {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  text-decoration: none;
}
.guide-exports { gap: 8px; margin: 14px 20px 18px; }
.entry-line {
  border-width: 1px 0 0;
  border-radius: 0 0 12px 12px;
  background: var(--vp-c-bg-soft);
}
.entry-line :deep(pre.snippet) { white-space: pre-wrap; overflow-wrap: anywhere; }
.guide-exports button { max-width: 100%; white-space: normal; overflow-wrap: anywhere; }
@media (max-width: 480px) {
  .guide-options button { padding-inline: 8px; }
  .guide-preview { padding: 16px; }
  .selection { padding: 14px 14px 0; }
  .guide-exports { margin: 12px 14px 14px; }
}
</style>
