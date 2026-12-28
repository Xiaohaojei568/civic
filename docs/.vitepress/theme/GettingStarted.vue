<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { withBase } from "vitepress";
import { name, version } from "../../../package.json";
import Glyph from "./gallery/Glyph.vue";
import ComponentPicker from "./reference/ComponentPicker.vue";
import { componentTags } from "../../data/api/registry";
import { loadDemos } from "./demos/loadDemos";
import {
  bindingSample, buttonSample, componentImport, exportNames, reactMount, sample, vueInstall, vueMount,
  type Delivery, type ImportKind, type Mode,
} from "./reference/start-source";
import CodeSample from "./reference/CodeSample.vue";

const props = defineProps<{ mode: Mode }>();
const emit = defineEmits<{ ready: []; error: [error: unknown] }>();
const environments = {
  html: { label: "原生 HTML", file: "index.html", template: "vanilla", hint: "原生 HTML 直接使用 csdn- 标签，无需安装 Vue 或 React。" },
  vue: { label: "Vue 3", file: "src/App.vue", template: "vue", hint: "使用 Vue 3.5 及以上的 3.x 版本，组件名以 Csdn 开头。保留 Vue 默认的模板编译配置。" },
  react: { label: "React 19", file: "src/App.jsx", template: "react", hint: "使用 React 19 和同版本的 react-dom。组件名以 Csdn 开头，事件通过回调传入。" },
};
const env = computed(() => environments[props.mode]);
const methods = {
  cdn: { title: "CDN 直连", icon: "globe", hint: "免安装，单文件运行" },
  vite: { title: "Vite 项目", icon: "terminal", hint: "通过包管理器安装" },
  static: { title: "静态资源自托管", icon: "folder", hint: "从自己的服务器加载" },
} as const;
const deliveries = computed<Delivery[]>(() => props.mode === "html" ? ["cdn", "vite", "static"] : ["vite", "cdn"]);
const delivery = ref<Delivery>(deliveries.value[0]);
const kind = ref<ImportKind>("full");
const vite = computed(() => delivery.value === "vite");
const cdn = computed(() => delivery.value === "cdn");
const framework = computed(() => props.mode !== "html");
const full = computed(() => kind.value === "full");
watch(() => props.mode, () => {
  delivery.value = deliveries.value[0];
  kind.value = "full";
});
watch(delivery, () => {
  if (!vite.value && kind.value === "direct") kind.value = "partial";
});
const archive = `${name}-${version}.tgz`;
const commands = {
  npm: "npm install " + name,
  pnpm: "pnpm add " + name,
  Yarn: "yarn add " + name,
  本地包: "npm install ./" + archive,
};
const manager = ref<keyof typeof commands>("npm");
const tool = computed(() => manager.value === "pnpm" ? "pnpm" : manager.value === "Yarn" ? "yarn" : "npm");
const run = computed(() => tool.value === "npm" ? "npm run" : tool.value);
const scaffold = computed(() => {
  const npm = tool.value === "npm";
  const create = npm ? "npm create vite@latest csdn-demo --" : tool.value + " create vite csdn-demo";
  return `${create} --template ${env.value.template}\ncd csdn-demo\n${tool.value} install`;
});
const staticTree = computed(() => `site/
├── index.html
└── csdn-ui/
    ├── core/
    └── ${full.value ? "index.js" : "components/"}`);
const code = computed(() => sample(props.mode, kind.value, delivery.value));
const file = computed(() => vite.value ? env.value.file : "index.html");
const bindings = computed(() => bindingSample(delivery.value));
function download(source: string, filename: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([source], { type: "text/html;charset=utf-8" }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const selected = ref("button");
const tags = computed(() => componentTags(selected.value));
const choices = computed(() => exportNames(props.mode, selected.value));
const chosen = ref<string[]>([]);
watch(choices, names => { chosen.value = names.slice(0, 1); }, { immediate: true });
const single = computed(() => componentImport(props.mode, delivery.value, selected.value, chosen.value, kind.value === "direct"));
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
  qty.value = (event as CustomEvent<number | null>).detail ?? 0;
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
    <div class="delivery-options" role="group" aria-label="接入方式">
      <button v-for="key in deliveries" :key="key" type="button" :data-delivery="key"
        :aria-pressed="key === delivery" @click="delivery = key">
        <Glyph :name="methods[key].icon" :size="20" />
        <span><strong>{{ methods[key].title }}</strong><small>{{ methods[key].hint }}</small></span>
        <Glyph v-if="key === delivery" name="check" :size="16" />
      </button>
    </div>

    <section id="install">
      <h2 id="installation" data-step="1">安装与准备<a class="header-anchor" href="#installation" aria-label="定位到安装与准备"></a></h2>
      <template v-if="cdn">
        <p>新建 <code>index.html</code>，或直接下载下面的完整示例。无需安装 Node.js 和 npm，联网后用现代浏览器打开即可。</p>
        <p v-if="mode === 'html'">页面通过 <code>&lt;script type="module"&gt;</code> 加载 UNPKG 上的 <code>{{ name }}@{{ version }}</code>。所有组件使用 <code>csdn-</code> 前缀和成对标签。</p>
        <p v-else>本例用 <code>importmap</code> 指定 {{ env.label }} 的地址，让页面和组件库共享同一个框架实例。请保留它在模块脚本之前。
          <template v-if="mode === 'vue'">Vue 的浏览器版本可以直接编译下方的模板字符串。</template>
          <template v-else>浏览器无法直接执行 JSX，因此这里使用 <code>createElement</code>。需要 JSX 时，选择上方的 Vite 项目。</template>
        </p>
      </template>
      <template v-else>
        <p v-if="vite">{{ env.hint }}已有项目请在 <code>package.json</code> 所在目录执行安装命令。</p>
        <p v-else>在本地下载组件库，再把运行文件复制到静态站点。部署后浏览器只访问自己的服务器。已有 <code>node_modules/csdn-ui/</code> 时可跳过安装。</p>
        <div class="guide-options" role="group" aria-label="安装方式">
          <button v-for="(_, key) in commands" :key="key" type="button"
            :aria-pressed="key === manager" @click="manager = key">{{ key }}</button>
        </div>
        <details v-if="vite">
          <summary>从零开始？先创建 {{ env.label }} 项目</summary>
          <p>安装 Node.js 后，在准备存放项目的目录执行以下命令。如果脚手架询问是否立即安装并启动，选择否。进入新项目后继续安装组件库。</p>
          <CodeSample class="scaffold" :source="scaffold" command />
        </details>
        <p v-if="manager === '本地包'">将已有的 <code>{{ archive }}</code> 放在当前目录，再执行下方命令。</p>
        <CodeSample class="install-command" :source="commands[manager]" command />
        <template v-if="!vite">
          <p>新建 <code>site/csdn-ui/</code>，从 <code>node_modules/csdn-ui/</code> 复制整个 <code>core/</code> 目录，再根据下方引入方式复制 <code>{{ full ? "index.js" : "components/" }}</code>。请保留原文件名和目录结构。</p>
          <pre class="tree">{{ staticTree }}</pre>
        </template>
      </template>
    </section>

    <section id="import">
      <h2 id="first-component" data-step="2">引入与使用<a class="header-anchor" href="#first-component" aria-label="定位到引入与使用"></a></h2>
      <div class="guide-tools">
        <div class="guide-options import-options" role="group" aria-label="引入方式">
          <button type="button" data-kind="full" :aria-pressed="full" @click="kind = 'full'">全量引入</button>
          <button type="button" data-kind="partial" :aria-pressed="kind === 'partial'" @click="kind = 'partial'">按需引入</button>
          <button v-if="framework && vite" type="button" data-kind="direct" :aria-pressed="kind === 'direct'" @click="kind = 'direct'">按组件路径引入</button>
        </div>
        <button v-if="cdn" class="download" type="button" @click="download(code, 'index.html')"><Glyph name="download" :size="16" />下载 index.html</button>
      </div>
      <p>
        <template v-if="!framework">
          <template v-if="full">导入入口文件即可注册全部标签，适合先试用多个组件。</template>
          <template v-else>按组件路径分别导入数字输入框和按钮。新增组件时，可以在<a href="#entry-lookup">下方查询导入语句</a>。</template>
        </template>
        <template v-else-if="full">
          <template v-if="mode === 'vue'">在挂载前执行一次 <code>app.use(CsdnUI)</code>，所有模板都能直接使用 <code>&lt;CsdnButton /&gt;</code> 等组件。</template>
          <template v-else>默认导入组件集合 <code>CsdnUI</code>，通过 <code>CsdnUI.CsdnButton</code> 等属性使用组件。React 无需全局注册插件。</template>
        </template>
        <template v-else>
          <template v-if="cdn || kind === 'direct'">直接从每个组件的文件引入，明确指定要加载的模块。</template>
          <template v-else>从 <code>{{ name }}/{{ mode }}</code> 具名导入所需组件。生产构建时，Vite 可移除未使用的组件模块。</template>
          <template v-if="mode === 'vue' && cdn">把导入的组件添加到当前应用的 <code>components</code> 中。</template>
          <template v-else-if="mode === 'vue'">在 <code>&lt;script setup&gt;</code> 导入后可直接用于模板，移除入口里的全量注册。</template>
          <template v-else>在当前文件中直接使用 <code>CsdnButton</code>，无需导入整个集合。</template>
        </template>
      </p>
      <p v-if="framework && vite">保留 Vite 创建的 <code>index.html</code> 和挂载点 <code>{{ mode === 'vue' ? '#app' : '#root' }}</code>。新项目可按文件名替换下面两份代码，已有项目请合并到原入口和页面中。</p>
      <details v-if="!vite && !framework">
        <summary>已有 HTML 页面，只想放一个按钮？</summary>
        <p>把这两行放进现有页面的 <code>&lt;body&gt;</code> 内即可。若要处理点击或读取输入值，可以参考后面的完整示例。</p>
        <CodeSample file="HTML 片段" :source="buttonSample(delivery, full)" />
      </details>
      <p v-if="!framework || !vite">把下方整段代码保存到 <code>{{ delivery === 'static' ? 'site/index.html' : 'index.html' }}</code>。{{ vite ? '此示例已包含模块脚本，无需再创建 main.js。' : '' }}</p>
      <div class="starter-example">
        <div class="guide-preview">
          <span>运行效果</span>
          <div v-if="mode === 'html'" class="counter-demo">
            <csdn-input-number ref="counter" min="0" value="3" @input="change" />
            <csdn-button type="primary" @click="increment">增加</csdn-button>
            <output>数量 {{ qty }}</output>
          </div>
          <div v-else ref="stage" class="stage"></div>
        </div>
        <CodeSample v-if="mode === 'vue' && vite" file="src/main.js" :source="full ? vueInstall : vueMount" />
        <CodeSample :file="file" :source="code" />
        <CodeSample v-if="mode === 'react' && vite" file="src/main.jsx" :source="reactMount" />
      </div>
      <details v-if="vite">
        <summary>可选 · 提前加载主题变量</summary>
        <p>组件会自动加载默认主题。只有需要在组件挂载前使用主题变量时，才需要在入口额外引入样式。</p>
        <CodeSample :file="mode === 'html' ? 'index.html · 模块脚本' : mode === 'vue' ? 'src/main.js' : 'src/main.jsx'"
          :source="`import &quot;${name}/style.css&quot;;`" />
      </details>
    </section>

    <section>
      <h2 id="run-example" data-step="3">运行与验证<a class="header-anchor" href="#run-example" aria-label="定位到运行与验证"></a></h2>
      <template v-if="vite">
        <p>在项目根目录启动开发服务器，打开终端显示的本地地址。</p>
        <CodeSample :source="run + ' dev'" command />
        <p>上线时执行 <code>{{ run }} build</code>，把 Vite 默认生成的 <code>dist/</code> 目录内容部署到静态服务器。</p>
      </template>
      <p v-else-if="cdn">用浏览器打开刚保存的 <code>index.html</code>，保持网络可用。发布到网站时，上传这个文件即可。</p>
      <template v-else>
        <p>把 <code>site/</code> 的内容放到网站根目录，通过 HTTP 或 HTTPS 访问。也可以在 <code>site/</code> 的上一级目录执行下方命令，打开终端显示的地址。</p>
        <CodeSample source="npx serve site" command />
      </template>
      <p class="expected"><Glyph name="check" :size="18" /><span>页面初始显示「数量 3」。点击「增加」变为 4，直接修改输入框，右侧数量也应同步更新。默认主题会自动加载。</span></p>
    </section>

    <section>
      <h2 id="data-binding">数据绑定与事件<a class="header-anchor" href="#data-binding" aria-label="定位到数据绑定与事件"></a></h2>
      <template v-if="!framework">
        <p>上面的示例通过 <code>qty.value</code> 读写数字，监听 <code>input</code> 实时更新页面。监听器也可从 <code>event.detail</code> 读取新值。传递表格数据等数组或对象时，直接设置元素的 JavaScript 属性。</p>
        <p>需要双向绑定时，可改用下方独立示例。它从全量入口导入 <code>bindModel</code>，每个容器只需调用一次。<code>v-model</code> 和 <code>v-module</code> 都能同步输入值，<code>v-text</code> 显示文本。</p>
        <p v-if="delivery === 'static'">此例还需要把 <code>index.js</code> 放入 <code>site/csdn-ui/</code>，并保留 <code>core/</code>。</p>
        <div class="guide-tools">
          <span>输入名字查看问候语，点击「重置」清空输入框。</span>
          <button v-if="cdn" class="download" type="button" @click="download(bindings, 'binding.html')"><Glyph name="download" :size="16" />下载 binding.html</button>
        </div>
        <CodeSample :file="vite ? 'index.html' : 'binding.html'" :source="bindings" />
        <p>在脚本里修改 <code>state.name</code> 就能更新页面。应用卸载时，可调用 <code>bindModel</code> 返回的 <code>destroy()</code> 解绑。</p>
      </template>
      <template v-else-if="mode === 'vue'">
        <p><code>ref(3)</code> 保存初值，<code>v-model="qty"</code> 将数字输入框和变量双向绑定。<code>:min="0"</code> 传入数字，<code>@click="qty++"</code> 在模板中直接修改数量。在脚本函数中请写 <code>qty.value++</code>。</p>
        <p>通过模板 <code>ref</code> 调用组件实例方法。比如把输入框绑定到 <code>inputRef</code>，挂载后可调用 <code>inputRef.value.focus()</code>，通过 <code>inputRef.value.el</code> 访问底层元素。</p>
      </template>
      <template v-else>
        <p><code>useState(3)</code> 保存初值，<code>value</code> 传递当前数量，<code>onValueChange</code> 直接接收新值并调用 <code>setQty</code>。按钮通过 <code>onClick</code> 更新同一份状态。</p>
        <p>使用 <code>useRef</code> 创建引用，将它传给组件的 <code>ref</code>，在组件挂载后通过 <code>ref.current</code> 调用实例方法。其他事件的回调参数见每个组件的 API。</p>
      </template>
    </section>

    <section id="component-import">
      <h2 id="entry-lookup">查找按需入口<a class="header-anchor" href="#entry-lookup" aria-label="定位到查找按需入口"></a></h2>
      <p>
        <template v-if="mode === 'html'">选择组件，复制导入语句后即可使用下方标签。</template>
        <template v-else>选择组件，勾选需要的导出项，即可复制对应的导入语句。</template>
        <template v-if="cdn && framework">请保留示例中的 <code>importmap</code>，将以下代码放在模块脚本中。{{ mode === "vue" ? "新增组件也要在 components 中注册。" : "" }}</template>
        <template v-if="delivery === 'static'">请先复制 <code>components/</code> 和 <code>core/</code> 到 <code>site/csdn-ui/</code>。</template>
        <template v-if="full">切换到按需使用时，移除原先的全量注册。</template>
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

    <section>
      <h2 id="common-questions">常见问题<a class="header-anchor" href="#common-questions" aria-label="定位到常见问题"></a></h2>
      <details>
        <summary>为什么页面只显示文字，没有按钮和样式？</summary>
        <p>先检查控制台的第一条报错，再查看网络面板里模块是否加载成功。正常情况下组件首次注册时会自动加载主题。</p>
        <p v-if="cdn">确认浏览器能访问 UNPKG{{ mode === "react" ? " 和 esm.sh" : "" }}，并保留 <code>type="module"</code> 和完整 URL。网络受限时可切换到{{ framework ? " Vite 项目" : "静态资源自托管" }}。</p>
        <p v-else-if="vite">请从开发服务器打开页面。直接双击使用 <code>import "csdn-ui"</code> 的文件，浏览器无法解析 npm 包名。检查依赖安装目录和启动目录是否相同。</p>
        <p v-else>检查 <code>/csdn-ui/core/</code> 等路径是否返回 JavaScript 文件。如果部署在子目录，请给所有导入路径加上相应前缀。使用本地服务器打开，避免 <code>file://</code> 的模块加载限制。</p>
      </details>
      <details>
        <summary>能同时保留全量和按需引入吗？</summary>
        <p>若要减少加载内容，请删除应用里已有的全量导入{{ mode === "vue" ? "和对应的 app.use(CsdnUI)" : "" }}，再按需导入用到的组件。组件之间共用的基础模块仍会自动加载。</p>
      </details>
      <details v-if="framework">
        <summary>可以在服务端直接渲染组件吗？</summary>
        <p>组件依赖浏览器的 <code>window</code> 和 <code>customElements</code>。使用服务端渲染时，把组件库的导入和挂载都放在仅客户端执行的模块中。</p>
      </details>
      <details v-else>
        <summary>为什么直接写 v-model 没有反应？</summary>
        <p>普通 HTML 需要显式调用 <a href="#data-binding">bindModel</a>。页面下方的脚本简写由本仓库的 Vite 插件编译，单独安装组件库不会启用该插件。</p>
      </details>
    </section>
  </div>
</template>

<style scoped>
.quick-guide { font-size: 15px; }
.quick-guide section { scroll-margin-top: 90px; }
.quick-guide h2 { font-size: 22px; margin: 36px 0 16px; }
.quick-guide h2[data-step] { border: 0; padding-top: 0; margin-top: 30px; }
.quick-guide h2[data-step]::before {
  content: attr(data-step);
  display: inline-grid;
  place-items: center;
  width: 26px;
  height: 26px;
  margin-right: 10px;
  border-radius: 50%;
  font: 600 15px/1 var(--vp-font-family-base);
  vertical-align: 2px;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}
.quick-guide p { margin: 10px 0; color: var(--vp-c-text-2); line-height: 1.85; overflow-wrap: anywhere; }
.quick-guide .tree {
  padding: 12px 18px;
  background: var(--vp-c-bg-soft);
  border-radius: 10px;
  font: 13px/1.7 var(--vp-font-family-mono);
  overflow: auto;
}
.delivery-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr));
  gap: 12px;
}
.delivery-options button {
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  padding: 14px 16px;
  color: var(--vp-c-text-2);
}
.delivery-options button:hover { border-color: var(--vp-c-brand-2); }
.delivery-options button[aria-pressed="true"] {
  background: var(--vp-c-brand-soft);
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.delivery-options button > span:nth-child(2) { flex: 1; }
.delivery-options strong { display: block; font-size: 15px; line-height: 24px; color: var(--vp-c-text-1); }
.delivery-options button[aria-pressed="true"] strong { color: inherit; }
.delivery-options small { display: block; color: var(--vp-c-text-2); font-size: 13px; line-height: 20px; }
.quick-guide .download { display: inline-flex; gap: 6px; align-items: center; color: var(--vp-c-brand-1); font-size: 14px; }
.quick-guide .download:hover { text-decoration: underline; }
.quick-guide .guide-tools { margin: 14px 0 10px; font-size: 14px; color: var(--vp-c-text-2); }
.quick-guide .expected { display: flex; gap: 8px; align-items: baseline; color: var(--vp-c-text-1); }
.expected .ui-glyph { align-self: flex-start; margin-top: 5px; color: var(--vp-c-green-1); }
.quick-guide button:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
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
}
#install .guide-options { margin-bottom: 10px; }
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
  .guide-options button { padding-inline: 7px; }
  .delivery-options { gap: 8px; }
  .delivery-options button { padding: 9px 12px; }
  .guide-preview { padding: 16px; }
  .selection { padding: 14px 14px 0; }
  .guide-exports { margin: 12px 14px 14px; }
}
</style>
