import { transformSync, types as t } from "@babel/core";
import { parse } from "parse5";
import MagicString from "magic-string";

const directive = /^(?:v-model|v-module|v-bind:|v-text|v-loading(?:\.|$)|:)/;
const attr = (node, name) => node.attrs?.find((a) => a.name === name);
function walk(node, visit) {
  if (visit(node) === false) return;
  for (const child of (node.content ?? node).childNodes ?? []) walk(child, visit);
}

// Only compile declarations used by this template. Babel distinguishes a local
// parameter from a template variable with the same name, including in closures.
function compileSetup(code, filename, names, scope) {
  return transformSync(code, {
    filename,
    configFile: false,
    babelrc: false,
    sourceMaps: true,
    parserOpts: { plugins: ["typescript"] },
    plugins: [
      () => ({
        visitor: {
          Program(program) {
            const fields = new Map();
            let last;
            for (const statement of program.get("body")) {
              if (!statement.isVariableDeclaration()) continue;
              for (const declaration of statement.get("declarations")) {
                const id = declaration.node.id;
                if (!t.isIdentifier(id) || !names.includes(id.name)) continue;
                fields.set(id.name, declaration);
                last = statement;
              }
            }
            const missing = names.filter((name) => !fields.has(name));
            if (missing.length)
              throw program.buildCodeFrameError(
                "请在 <script setup> 顶层使用 const 或 let 声明绑定变量 " + missing.join(", "),
              );
            const bind = program.scope.generateUidIdentifier("cvBind");
            const ref = program.scope.generateUidIdentifier("cvRef");
            const importFrom = (local, name, source) =>
              t.importDeclaration(
                [t.importSpecifier(local, t.identifier(name))],
                t.stringLiteral(source),
              );
            if (!last) {
              program.unshiftContainer(
                "body",
                t.importDeclaration([], t.stringLiteral("/src/main.ts")),
              );
              return;
            }
            program.traverse({
              Identifier(path) {
                const name = path.node.name;
                const declaration = fields.get(name);
                if (!declaration || declaration.node.id === path.node) return;
                if (path.scope.getBinding(name)?.path !== declaration) return;
                if (!path.isReferencedIdentifier() && !path.isBindingIdentifier()) return;
                if (path.findParent((p) => p.isTSType())) return;
                path.replaceWith(t.memberExpression(t.identifier(name), t.identifier("value")));
                path.skip();
              },
            });
            for (const { node } of fields.values())
              node.init = t.callExpression(ref, node.init ? [node.init] : []);
            program.unshiftContainer("body", [
              importFrom(bind, "bindModel", "/src/main.ts"),
              importFrom(ref, "ref", "@vue/reactivity"),
            ]);
            const root = scope === null ? t.identifier("document") : t.stringLiteral(scope);
            const props = names.map((name) =>
              t.objectProperty(t.identifier(name), t.identifier(name), false, true),
            );
            last.insertAfter(
              t.expressionStatement(t.callExpression(bind, [root, t.objectExpression(props)])),
            );
          },
        },
      }),
    ],
  });
}

export function civicSetup() {
  return {
    name: "civic:setup",
    enforce: "pre",
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        if (!html.includes("setup")) return;
        const doc = parse(html, { sourceCodeLocationInfo: true });
        const scripts = new Map();
        walk(doc, (node) => {
          if (node.tagName === "template") return false;
          if (node.tagName !== "script" || !attr(node, "setup")) return;
          const parent = node.parentNode;
          const root = ["head", "body"].includes(parent.tagName) ? doc : parent;
          if (scripts.has(root)) throw Error(ctx.path + " 同一作用域只能有一个 <script setup>");
          scripts.set(root, node);
        });
        const output = new MagicString(html);
        let sequence = 0;
        for (const [root, script] of scripts) {
          const fields = new Set();
          walk(root, (node) => {
            if (node !== root && scripts.has(node)) return false;
            for (const { name, value } of node.attrs ?? []) {
              if (directive.test(name)) fields.add(value.trim().split(/[.[]/)[0]);
            }
          });
          let scope = null;
          if (root !== doc) {
            const id = String(sequence++);
            output.appendLeft(
              root.sourceCodeLocation.startTag.endOffset - 1,
              ' data-cv-setup="' + id + '"',
            );
            scope = '[data-cv-setup="' + id + '"]';
          }
          const { startTag, endTag, attrs } = script.sourceCodeLocation;
          if (attr(script, "type") && attr(script, "type").value !== "module")
            throw Error(ctx.path + " 的 <script setup> 需要使用模块脚本");
          output.overwrite(
            attrs.setup.startOffset,
            attrs.setup.endOffset,
            attrs.type ? "" : 'type="module"',
          );
          const names = [...fields];
          const src = attr(script, "src")?.value;
          if (src) {
            if (/^(?:\w+:|\/\/)|[?#]/.test(src))
              throw Error(ctx.path + " 的 setup src 需要本地 JS 或 TS 文件路径");
            // Use a path-safe token. Vite normalizes backslashes in decoded IDs on Windows.
            const query = Buffer.from(JSON.stringify({ names, scope })).toString("base64url");
            output.overwrite(
              attrs.src.startOffset,
              attrs.src.endOffset,
              'src="' + src + "?cv-setup=" + query + '"',
            );
          } else {
            const code = html.slice(startTag.endOffset, endTag.startOffset);
            const compiled = compileSetup(code, ctx.filename, names, scope);
            output.overwrite(startTag.endOffset, endTag.startOffset, compiled.code);
          }
        }
        return output.toString();
      },
    },
    transform(code, id) {
      if (!id.includes("?cv-setup=")) return;
      const [filename, query] = id.split("?");
      const token = new URLSearchParams(query).get("cv-setup");
      const { names, scope } = JSON.parse(Buffer.from(token, "base64url").toString());
      const result = compileSetup(code, filename, names, scope);
      return { code: result.code, map: result.map };
    },
  };
}
