// 真实的框架事件与局部状态。生成的代码可以脱离文档页运行。
export function formSource(mode, key, demo, helpers) {
  const { pretty, indent, component, imports, quote } = helpers;
  const react = mode === "react",
    vue = mode === "vue",
    native = mode === "native",
    html = !react && !vue;
  const variables = [],
    setup = [],
    actions = [],
    state = [],
    lines = [];
  const upper = (s) => s[0].toUpperCase() + s.slice(1);
  const prop = (k) => (react ? k.replace(/-(\w)/g, (_, c) => c.toUpperCase()) : k);
  const tag = component;
  function variable(name, value, mutable = false) {
    const init = pretty(value);
    if (mutable) {
      state.push(name);
      setup.push(
        react
          ? `const [${name}, set${upper(name)}] = useState(${init});`
          : vue
            ? `const ${name} = ref(${init});`
            : `let ${name} = ${init};`,
      );
    } else variables.push(`const ${name} = ${init};`);
  }
  function bind(k, name) {
    return react ? `${prop(k)}={${name}}` : `:${k}="${name}"`;
  }
  function model(name) {
    return react ? `value={${name}} onValueChange={set${upper(name)}}` : `v-model="${name}"`;
  }
  function attrs(props = {}, field = "") {
    return Object.entries(props)
      .map(([k, val]) => {
        if (k.startsWith(":")) return bind(k.slice(1), val);
        if (typeof val === "object") {
          const name = field ? field + upper(prop(k)) : prop(k);
          variable(name, val);
          return bind(k, name);
        }
        return val === true
          ? prop(k)
          : typeof val === "number" && !html
            ? bind(k, val)
            : prop(k) + "=" + quote(String(val));
      })
      .join(" ");
  }
  function node(name, a = "", body = "") {
    const el = tag(name);
    const start = "<" + el + (a ? " " + a : "");
    return !html && !body ? start + " />" : start + ">" + body + "</" + el + ">";
  }
  function block(name, attributes, children) {
    return node(name, attributes, "\n" + indent(children.join("\n"), 2) + "\n");
  }
  const prefix = (n) => (native ? "state." + n : n);
  if (demo.control) {
    const [name, value, choices] = demo.control;
    variable(name, value, true);
    if (choices) variable("choices", choices);
    lines.push(
      choices
        ? node("segmented", model(name) + " " + bind("options", "choices"))
        : node("switch", model(name) + " " + prop("active-text") + '="锁定表单"'),
    );
  }
  variable("form", demo.model, true);
  const props = [model("form"), attrs(demo.props)].filter(Boolean);
  const fields = demo.fields.map(([label, field, widget, extra]) => {
    const a = [`label="${label}"`, field ? `prop="${field}"` : "", attrs(extra, field)]
      .filter(Boolean)
      .join(" ");
    if (!widget)
      return block("form-item", a, [
        node("input", 'label="省份" placeholder="省份"'),
        node("input", 'label="城市" placeholder="城市"'),
      ]);
    return block("form-item", a, [node(widget[0], attrs(widget[1], field))]);
  });
  const buttons = [];
  const action = (id, text, js, vueCode, reactCode) => {
    if (html) actions.push(`document.querySelector("#${key}-${id}").onclick = () => ${js};`);
    buttons.push(
      node(
        "button",
        html ? `id="${key}-${id}"` : vue ? `@click="${vueCode}"` : `onClick={() => ${reactCode}}`,
        text,
      ),
    );
  };
  if (demo.submit) {
    variable("result", "", true);
    const label = demo.private ? '"校验通过"' : '"校验通过　" + JSON.stringify(event.detail)';
    if (demo.callback && vue) {
      props.push('ref="formRef"', `@reset="result = ''"`, `@update:model-value="result = ''"`);
      setup.push(`const formRef = ref<FormInstance>();
const submitForm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  await formEl.validate((valid, fields) => {
    if (valid) {
      result.value = "校验通过　" + JSON.stringify(form.value);
    } else {
      result.value = Object.values(fields ?? {}).flat().map(e => e.message).join("、");
    }
  });
};`);
    } else if (demo.callback && react) {
      props.push('ref={formRef}', 'onReset={() => setResult("")}', 'onInput={() => setResult("")}');
      setup.push(`const formRef = useRef(null);
const submitForm = async (formEl) => {
  if (!formEl) return;
  await formEl.validate((valid, fields) => {
    setResult(valid ? "校验通过　" + JSON.stringify(form)
      : Object.values(fields).flat().map(e => e.message).join("、"));
  });
};`);
    } else if (html) {
      props.unshift(`id="${key}"`);
      actions.push(
        `const panel = document.querySelector("#${key}");`,
        `panel.addEventListener("submit", event => {
  ${prefix("result")} = ${label};
});
panel.addEventListener("reset", () => { ${prefix("result")} = ""; });
panel.addEventListener("input", () => { ${prefix("result")} = ""; });`,
      );
    } else if (react)
      props.push(
        `onSubmit={event => setResult(${label})}`,
        'onReset={() => setResult("")}',
        'onInput={() => setResult("")}',
      );
    else
      props.push(
        `@submit='result = ${label.replace("event.", "$event.")}'`,
        `@reset="result = ''"`,
        `@update:model-value="result = ''"`,
      );
  }
  if (demo.methods) {
    if (!html) {
      setup.push(react ? "const panel = useRef(null);" : "const panel = ref(null);");
      props.push(react ? "ref={panel}" : 'ref="panel"');
    }
    for (const [id, text, call] of [
      ["email", "检查邮箱", "validateField('email', () => {})"],
      ["clear", "清除提示", "clearValidate()"],
    ])
      action(id, text, "panel." + call, "panel." + call, "panel.current." + call);
  }
  if (demo.dynamic) {
    if (html) {
      actions.push(`let next = 1;
function addEmail() {
  const item = document.createElement("cv-form-item");
  item.setAttribute("prop", "email" + next++);
  item.setAttribute("label", "备用邮箱");
  item.rules = { type: "email", required: true, message: "请填写有效邮箱" };
  const input = document.createElement("cv-input");
  const remove = document.createElement("cv-button");
  remove.textContent = "移除";
  remove.onclick = () => {
    item.remove();
    ${prefix("result")} = "";
  };
  item.append(input, remove);
  panel.insertBefore(item, panel.lastElementChild);
}`);
    } else {
      variable("emails", [], true);
      variable("emailRule", { type: "email", required: true, message: "请填写有效邮箱" });
      setup.push(react ? "const next = useRef(1);" : "const next = ref(1);");
      fields.push(
        react
          ? `{emails.map(id => (
  <CvFormItem key={id} prop={"email" + id} label="备用邮箱" rules={emailRule}>
    <CvInput />
    <CvButton onClick={() => {
      setEmails(emails.filter(x => x !== id));
      setResult("");
    }}>移除</CvButton>
  </CvFormItem>
))}`
          : `<CvFormItem v-for="id in emails" :key="id" :prop="'email' + id" label="备用邮箱" :rules="emailRule">
  <CvInput />
  <CvButton @click="emails = emails.filter(x => x !== id); result = ''">移除</CvButton>
</CvFormItem>`,
      );
    }
    action(
      "add",
      "添加邮箱",
      "addEmail()",
      "emails.push(next++); result = ''",
      ' { setEmails([...emails, next.current++]); setResult(""); }',
    );
  }
  if (demo.submit) {
    buttons.push(
      node("button", `type="primary" ${prop("native-type")}="submit"` +
        (demo.callback && vue ? ' @click.prevent="submitForm(formRef)"'
        : demo.callback && react ? ' onClick={event => { event.preventDefault(); submitForm(formRef.current); }}' : ""), demo.submit),
      node("button", prop("native-type") + '="reset"', "重置"),
    );
    fields.push(block("form-item", demo.props?.inline ? 'label-width="0"' : "", buttons));
  }
  lines.push(block("form", props.join("\n  "), fields));
  if (demo.submit)
    lines.push(
      html
        ? '<output v-text="result"></output>'
        : vue
          ? "<output>{{ result }}</output>"
          : "<output>{result}</output>",
    );
  const template = lines.join("\n");
  const defs = variables.join("\n");
  const deps = `import { ${[...imports].sort().join(", ")} } from "civicui/${mode}";\nimport "civicui/style.css";`;
  if (react)
    return `import { useState${demo.callback || demo.methods || demo.dynamic ? ", useRef" : ""} } from "react";
${deps}
${defs}

export default function Demo() {
${indent(setup.join("\n"), 2)}
  return (
    <>
${indent(template, 6)}
    </>
  );
}`;
  if (vue)
    return `<script setup${demo.callback ? ' lang="ts"' : ""}>
import { ref } from "vue";${demo.callback ? '\nimport type { FormInstance } from "civicui/vue";' : ""}
${deps}

${[defs, ...setup].filter(Boolean).join("\n")}
</script>

<template>
${indent(template, 2)}
</template>`;
  const modelVars = variables.map((v) => v.split(" ")[1]);
  const init = native
    ? `const { state } = bindModel(document, { ${[...state, ...modelVars].join(", ")} });`
    : "";
  const code = [defs, ...setup, init, ...actions].filter(Boolean).join("\n");
  if (!native) return template + "\n\n<script setup>\n" + indent(code, 2) + "\n</script>";
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${demo.name}</title>
  <link rel="stylesheet" href="/civic-ui/style.css">
</head>
<body>
${indent(template, 2)}
  <script type="module">
    import { bindModel } from "/civic-ui/index.js";
${indent(code, 4)}
  </script>
</body>
</html>`;
}
