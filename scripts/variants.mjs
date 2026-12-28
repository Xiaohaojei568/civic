import { formSource } from "./form-examples.mjs";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parse } from "parse5";
import { compileDemo } from "./csdn-setup.mjs";
import { variants } from "../docs/examples/variants.mjs";
import { usage } from "../docs/examples/usage.mjs";

const { name: packageName } = JSON.parse(readFileSync("package.json", "utf8"));
function frameworkImports(mode, imports) {
  return `import { ${[...imports].sort().join(", ")} } from "${packageName}/${mode}";`;
}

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

function nativePage(template, code, key) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${key}</title>
</head>
<body>
${indent(template, 2)}
  <script type="module">
${indent(code, 4)}
  </script>
</body>
</html>`;
}

// 编译和复制都使用同一份源码，各小节的变量相互独立。
function source(mode, key, demo) {
  if (demo.source)
    return demo.source(mode, { packageName, indent, nativePage: (template, code) => nativePage(template, code, key) });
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
    if (!react && !vue) return "csdn-" + tag;
    const name = "Csdn" + upper(camel(tag));
    imports.add(name);
    return name;
  }
  if (demo.formDemo)
    return formSource(mode, key, demo, { pretty, indent, component, imports, quote, frameworkImports, packageName });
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
        else if (vue) attributes.push(`@click="panel.${command}"`);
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
      ? `import { ${[...imports].join(", ")} } from "/csdn-ui/index.js";`
      : variables.size
        ? 'import { bindModel } from "/csdn-ui/index.js";'
        : 'import "/csdn-ui/index.js";';
    const bind = variables.size
      ? (actions.length ? "const { state } = " : "") +
        "bindModel(document, { " +
        [...variables.keys()].join(", ") +
        " });"
      : "";
    const code = [init, declarations, bind, ...actions].filter(Boolean).join("\n");
    return nativePage(template, code, key);
  }
  if (!vue && !react && imports.size)
    actions.unshift(`import { ${[...imports].join(", ")} } from "/src/main.ts";`);
  const script = [declarations, ...actions].filter(Boolean).join("\n");
  if (!react && !vue)
    return template + (script ? "\n\n<script setup>\n" + indent(script, 2) + "\n</script>" : "");
  const deps = frameworkImports(mode, imports);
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

const examples = "docs/examples";
const read = path => readFileSync(examples + "/" + path, "utf8").replaceAll("\r\n", "\n");

// 组合示例保留可编辑的 HTML 和独立脚本，页面只预渲染标题和使用说明。
function combinedExamples(slug) {
  const page = read("setup/" + slug + ".html");
  const sections = [];
  function visit(node) {
    const attr = name => node.attrs?.find(item => item.name === name)?.value;
    const script = attr("data-script");
    if (node.tagName !== "section" || !script) {
      node.childNodes?.forEach(visit);
      return;
    }
    const body = name => {
      const child = node.childNodes.find(item => item.tagName === name);
      if (!child) return "";
      const { startTag, endTag } = child.sourceCodeLocation;
      return page.slice(startTag.endOffset, endTag.startOffset).trim();
    };
    const id = attr("id") || (sections.length ? "demo-" + script : "examples");
    const description = body("p").replace(/<\/?code>/g, "`");
    const template = body("template").replace(/^ {4}/gm, "");
    const setup = read("scripts/" + script + ".js").trim();
    const bindings = [];
    function inspect(element) {
      for (const { name, value } of element.attrs ?? []) {
        if (/^(v-model|v-module|v-text|v-bind:|:)/.test(name))
          bindings.push([element.tagName, name + '="' + value + '"']);
      }
      (element.content ?? element).childNodes?.forEach(inspect);
    }
    if (!sections.length && slug !== "start") inspect(node);
    sections.push({
      meta: { id, title: body("h2"), description, script, bindings },
      code: template + "\n\n<script setup>\n" + indent(setup, 2) + "\n</script>",
      // 快速上手的独立页面演示数量选择器，和下方的仓库脚本示例不是同一段代码。
      native: sections.length || slug === "start" ? undefined : read("html/" + slug + ".html").trim(),
    });
  }
  visit(parse(page, { sourceCodeLocationInfo: true }));
  if (!sections.length) throw Error("缺少组合示例 " + slug);
  return sections;
}

// 每个组件按环境加载一个模块，运行代码与复制代码使用同一份模板。
function writeHtml(root, items) {
  const imports = [];
  const rows = items.map(({ code, native }, index) => {
    const [markup, script] = code.split("<script setup>");
    const key = "setup" + index;
    if (script) {
      const filename = root + "/" + key + ".js";
      write(filename, compileDemo(markup, script.replace(/<\/script>\s*$/, ""), filename) + "\n");
      imports.push(`import ${key} from "./${key}.js";`);
    }
    return `{ code: ${quote(code)}, native: ${quote(native)}, template: ${quote(markup.trim())}, setup: ${script ? key : "undefined"} }`;
  });
  return { imports, rows };
}

export function variantExamples() {
  for (const [slug, samples] of Object.entries({ ...variants, start: [] })) {
    const root = examples + "/.variants/" + slug;
    mkdirSync(root, { recursive: true });
    const combined = combinedExamples(slug);
    const metadata = samples.map(({ name }, i) => {
      const description = usage[slug][name];
      if (!description) throw Error("缺少示例说明 " + slug + " " + name);
      return { id: "example-" + (i + 1), title: name, description };
    });
    write(root + "/meta.json", quote({ variants: metadata, combined: combined.map(item => item.meta) }));
    const group = (rows) => `export const variants = [${rows.slice(0, samples.length).join(",\n")}];\n` +
      `export const combined = [${rows.slice(samples.length).join(",\n")}];\n`;
    const html = samples.map((sample, i) => {
      const key = slug + "-" + (i + 1);
      return { code: source("html", key, sample), native: source("native", key, sample) };
    });
    const { imports, rows } = writeHtml(root, [...html, ...combined]);
    write(root + "/html.js", ['import "/src/main.ts";', ...imports, group(rows)].join("\n"));

    for (const [mode, ext] of [["vue", "vue"], ["react", "jsx"]]) {
      const files = samples.map((sample, i) => {
        const file = (i + 1) + "." + ext;
        write(root + "/" + file, source(mode, slug + "-" + (i + 1), sample) + "\n");
        return "./" + file;
      });
      files.push("../../" + mode + "/" + slug + "." + ext);
      const imports = files.map((file, i) =>
        `import Component${i} from "${file}";\nimport code${i} from "${file}?raw";`);
      const rows = files.map((_, i) => `{ Component: Component${i}, code: code${i}.trim() }`);
      write(root + "/" + mode + ".js", [...imports, group(rows)].join("\n"));
    }
  }
}
