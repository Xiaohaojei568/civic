import { formSource } from "./form-examples.mjs";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { variants } from "../examples/variants.mjs";
import topics from "../examples/reference.json" with { type: "json" };
import { usage } from "../examples/usage.mjs";

const upper = (name) => name[0].toUpperCase() + name.slice(1);
const camel = (name) => name.replace(/-(\w)/g, (_, c) => c.toUpperCase());
const indent = (text, n) => text.replace(/^(?=.)/gm, " ".repeat(n));
const quote = JSON.stringify;
function pretty(x) {
  if (typeof x === "function") return x.toString();
  if (!x || typeof x !== "object") return quote(x);
  const array = Array.isArray(x);
  const fields = array
    ? x.map(pretty)
    : Object.entries(x).map(
        ([key, val]) => (/^[a-zA-Z_$][\w$]*$/.test(key) ? key : quote(key)) + ": " + pretty(val),
      );
  const left = array ? "[" : "{",
    right = array ? "]" : "}";
  const content = fields.join(", ");
  if (content.length < 64 && !content.includes("\n"))
    return array ? "[" + content + "]" : "{ " + content + " }";
  return left + "\n" + indent(fields.join(",\n"), 2) + "\n" + right;
}
const escape = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const modelNames = {
  "date-picker": "date",
  "time-picker": "time",
  "datetime-picker": "dateTime",
  checkbox: "checked",
  "checkbox-group": "checkedTeams",
  "tree-select": "selected",
  input: "text",
  "input-number": "count",
  form: "form",
  pagination: "page",
  switch: "enabled",
  slider: "amount",
  "radio-group": "team",
};

// 编译和复制都使用同一份源码，各小节的变量相互独立。
function source(mode, key, demo) {
  const { nodes } = demo;
  const react = mode === "react",
    vue = mode === "vue",
    native = mode === "native";
  const imports = new Set(),
    variables = new Map(),
    actions = [];
  const models = new Set();
  let modelName = "",
    output = "";
  function component(tag) {
    if (tag === "div") return tag;
    if (!react && !vue) return "cv-" + tag;
    const name = "Cv" + upper(camel(tag));
    imports.add(name);
    return name;
  }
  if (demo.formDemo)
    return formSource(mode, key, demo, { pretty, indent, component, imports, quote });
  let actionIndex = 0,
    hasRef = false;
  function node({ tag, props, children, model, trigger, targetRef, command }) {
    if (trigger && (tag === "notification" || tag === "message")) {
      const fn = tag === "message" ? "message" : "notify";
      imports.add(fn);
      const button = component("button");
      const index = ++actionIndex;
      const id = "show-" + key + "-" + index;
      const handler = nodes.length === 1 ? "show" : "show" + index;
      const options = Object.fromEntries(
        Object.entries(props).map(([name, v]) => [camel(name), v]),
      );
      const call = props.closeAll ? fn + ".closeAll();" : fn + "(" + pretty(options) + ");";
      const event = vue ? `@click="${handler}"` : react ? `onClick={${handler}}` : `id="${id}"`;
      if (vue || react) actions.push(`function ${handler}() {\n${indent(call, 2)}\n}`);
      else
        actions.push(`document.querySelector("#${id}").onclick = () => {\n${indent(call, 2)}\n};`);
      return `<${button} type="primary" ${event}>${trigger}</${button}>`;
    }
    const name = component(tag);
    let open = "";
    const attributes = [];
    if (targetRef) {
      hasRef = true;
      attributes.push(vue ? 'ref="panel"' : react ? "ref={panel}" : `id="panel-${key}"`);
      if (vue) actions.push("const panel = ref(null);");
    }
    if (command) {
      if (react) attributes.push(`onClick={() => panel.current.${command}}`);
      else if (vue) attributes.push(`@click="panel.el.${command}"`);
      else {
        const id = "action-" + key + "-" + ++actionIndex;
        attributes.push(`id="${id}"`);
        actions.push(`document.querySelector("#${id}").onclick = () => {
  document.querySelector("#panel-${key}").${command};
};`);
      }
    }
    if (model !== undefined) {
      let id = trigger ? "visible" : (modelNames[tag] ?? "value");
      if (variables.has(id)) id += "End";
      models.add(id);
      modelName = id;
      const setter = "set" + upper(id);
      const initial = pretty(model);
      variables.set(
        id,
        react
          ? `const [${id}, ${setter}] = useState(${initial});`
          : `${trigger && !vue ? "let" : "const"} ${id} = ${vue ? "ref(" + initial + ")" : initial};`,
      );
      if (react) attributes.push(`value={${id}}`, `onValueChange={${setter}}`);
      else attributes.push(`v-model="${id}"`);
      if (trigger) {
        const btn = component("button"),
          target = "show-" + key;
        const autoClose = tag === "loading";
        const event = react
          ? autoClose
            ? `onClick={() => { ${setter}(true); setTimeout(() => ${setter}(false), 1500); }}`
            : `onClick={() => ${setter}(true)}`
          : vue
            ? autoClose
              ? `@click="startLoading"`
              : `@click="${id} = true"`
            : `id="${target}"`;
        if (vue && autoClose)
          actions.push(`function startLoading() {
  visible.value = true;
  setTimeout(() => { visible.value = false; }, 1500);
}`);
        if (!vue && !react)
          actions.push(`document.querySelector("#${target}").onclick = () => {
  ${native ? "state." : ""}${id} = true;${autoClose ? `\n  setTimeout(() => { ${native ? "state." : ""}visible = false; }, 1500);` : ""}
};`);
        open = `<${btn} type="primary" ${event}>${trigger}</${btn}>\n`;
      } else if (
        !["upload", "input-otp"].includes(tag) &&
        props.type !== "password" &&
        !props.disabled
      ) {
        const json = typeof model === "object";
        const display = json ? `JSON.stringify(${id})` : id;
        const expression = react
          ? json
            ? `{${display}}`
            : `{String(${id})}`
          : vue
            ? `{{ ${display} }}`
            : `<span v-text${json ? ".json" : ""}="${id}"></span>`;
        output = `<output>当前值　${expression}</output>`;
      }
    }
    for (const [key, value] of Object.entries(props)) {
      const prop =
        react && key === "class"
          ? "className"
          : react && !key.startsWith("aria-")
            ? camel(key)
            : key;
      if (key === "style") {
        const style = Object.entries(value)
          .map(([k, v]) => k.replace(/[A-Z]/g, (x) => "-" + x.toLowerCase()) + ":" + v)
          .join(";");
        attributes.push(react ? "style={" + pretty(value) + "}" : 'style="' + style + '"');
      } else if (key.startsWith(":")) {
        attributes.push(
          react ? camel(key.slice(1)) + "={" + value + "}" : key + '="' + value + '"',
        );
      } else if (key === "class" && value === "scroll-demo") {
        attributes.push(
          react
            ? 'style={{height:115, overflow:"auto", width:"100%"}}'
            : 'style="height:115px;overflow:auto;width:100%"',
        );
      } else if (value === true) attributes.push(prop);
      else if (typeof value === "string")
        attributes.push(
          prop + '="' + escape(value).replaceAll('"', "&quot;").replaceAll("\n", "&#10;") + '"',
        );
      else if (typeof value === "object" || typeof value === "function") {
        let variable = camel(prop);
        for (
          let i = 2;
          variables.has(variable) && !variables.get(variable).endsWith(" = " + pretty(value) + ";");
          i++
        )
          variable = camel(prop) + i;
        variables.set(variable, `const ${variable} = ${pretty(value)};`);
        attributes.push(react ? `${prop}={${variable}}` : `:${prop}="${variable}"`);
      } else
        attributes.push(
          react ? prop + "={" + value + "}" : (vue ? ":" : "") + prop + '="' + value + '"',
        );
    }
    const body = Array.isArray(children)
      ? "\n" + indent(children.map(node).join("\n"), 2) + "\n"
      : children;
    const end = !body && (vue || react) ? " />" : `>${body}</${name}>`;
    const compact = [name, ...attributes].join(" ");
    if (attributes.length && compact.length + end.split("\n")[0].length > 77)
      return open + "<" + name + "\n" + indent(attributes.join("\n"), 2) + "\n" + end.trimStart();
    return open + "<" + compact + end;
  }
  const lines = nodes.map(node);
  if (output) lines.push(output);
  const template = lines.join("\n");
  const declarations = [...variables.values()].join("\n");
  if (native) {
    const init = imports.size
      ? `import { ${[...imports].join(", ")} } from "/civic-ui/index.js";`
      : variables.size
        ? 'import { bindModel } from "/civic-ui/index.js";'
        : 'import "/civic-ui/index.js";';
    const bind = variables.size
      ? (actions.length ? "const { state } = " : "") +
        "bindModel(document, { " +
        [...variables.keys()].join(", ") +
        " });"
      : "";
    const code = [init, declarations, bind, ...actions].filter(Boolean).join("\n");
    return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${key}</title>
  <link rel="stylesheet" href="/civic-ui/style.css">
</head>
<body>
${indent(template, 2)}
  <script type="module">
${indent(code, 4)}
  </script>
</body>
</html>`;
  }
  if (!vue && !react && imports.size)
    actions.unshift(`import { ${[...imports].join(", ")} } from "/src/main.ts";`);
  const script = [declarations, ...actions].filter(Boolean).join("\n");
  if (!react && !vue)
    return template + (script ? "\n\n<script setup>\n" + indent(script, 2) + "\n</script>" : "");
  const deps = `import { ${[...imports].sort().join(", ")} } from "civicui/${mode}";\nimport "civicui/style.css";`;
  if (vue)
    return `<script setup>
${modelName || hasRef ? 'import { ref } from "vue";\n' : ""}${deps}${script ? "\n\n" + script : ""}
</script>

<template>
${indent(template, 2)}
</template>`;
  const constants = [...variables]
    .filter(([name]) => !models.has(name))
    .map(([, decl]) => decl)
    .concat(actions)
    .join("\n");
  const state = [...models]
    .map((id) => variables.get(id))
    .concat(hasRef ? ["const panel = useRef(null);"] : [])
    .join("\n");
  const body =
    lines.length > 1 || nodes[0].trigger ? "<>\n" + indent(template, 2) + "\n</>" : template;
  return `${modelName || hasRef ? "import { " + [modelName && "useState", hasRef && "useRef"].filter(Boolean).join(", ") + ' } from "react";\n' : ""}${deps}${constants ? "\n\n" + constants : ""}

export default function Demo() {
${state ? indent(state, 2) + "\n" : ""}  return (
${indent(body, 4)}
  );
}`;
}

function write(path, code) {
  if (!existsSync(path) || readFileSync(path, "utf8") !== code) writeFileSync(path, code);
}

export function variantExamples() {
  const pages = new Map();
  for (const [slug, samples] of Object.entries(variants)) {
    const root = "examples/.variants/" + slug;
    mkdirSync(root, { recursive: true });
    const html = [];
    const sections = samples.map((sample, i) => {
      const key = slug + "-" + (i + 1);
      const code = source("html", key, sample);
      html.push({ code, native: source("native", key, sample) });
      const text = usage[slug][sample.name];
      if (!text) throw Error("缺少示例说明 " + slug + " " + sample.name);
      const description = escape(text)
        .replaceAll("\n", "</p><p>")
        .replace(/`([^`]+)`/g, "<code>$1</code>");
      return `<section class="variant-cell" id="example-${i + 1}">
        <h2>${escape(sample.name)}</h2>
        <p>${description}</p>
        <div class="demo"><div class="variant-preview">${code}</div></div>
      </section>`;
    });
    const links = topics[slug].map((id, i) => {
      const sample = samples.findIndex((entry) => entry.topics?.includes(id));
      const name = id.replaceAll("-", " ").replace(/ 1$/, "");
      return `<div><a href="https://element-plus.org/zh-CN/component/${slug}.html#${id}" target="_blank" rel="noopener">${escape(name)} ↗</a>${sample < 0 ? "<span>官网参考</span>" : `<a href="#example-${sample + 1}">本页示例</a>`}</div>`;
    });
    const compare = `<div id="reference"><h2>示例对照</h2><p>以下目录对应 Element Plus 的${topics[slug].length} 个用法与说明。点击标题查阅官方文档，“本页示例”可跳回 Civic UI 的相应用法。标记为“官网参考”的条目尚无独立的本地示例。</p><div class="compare">${links.join("")}</div></div>`;
    pages.set(slug, sections.join("\n") + compare);
    write(root + "/html.js", "export default " + quote(html) + ";\n");
    for (const [mode, ext] of [
      ["vue", "vue"],
      ["react", "jsx"],
    ]) {
      const entries = samples.map((sample, i) => {
        const file = `${i + 1}.${ext}`;
        write(root + "/" + file, source(mode, slug + "-" + (i + 1), sample) + "\n");
        return `import Component${i} from "./${file}";\nimport code${i} from "./${file}?raw";`;
      });
      const list = samples.map((_, i) => `{ Component:Component${i}, code:code${i} }`);
      write(
        root + "/" + mode + ".js",
        entries.join("\n") + "\nexport default [" + list.join(",\n") + "];\n",
      );
    }
  }
  return {
    name: "civic:variants",
    enforce: "pre",
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        const slug = ctx.path.match(/^\/examples\/([\w-]+)\.html$/)?.[1];
        if (!slug || slug === "start") return;
        const page = pages.get(slug);
        if (!page) throw Error("缺少示例 " + slug);
        return html.replace(
          /<section data-script=/,
          () => `<div id="variants">${page}</div>\n    <section data-script=`,
        );
      },
    },
  };
}
