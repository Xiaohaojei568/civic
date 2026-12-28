import { computed } from "@vue/reactivity";

const defaultNamespace = "csdn";
export const tagPrefix = defaultNamespace + "-";

type CssVars = Record<string, string>;

function mapCssVars(values: CssVars, getName: (key: string) => string) {
  const result: CssVars = {};
  for (const [key, value] of Object.entries(values)) {
    if (value) result[getName(key)] = value;
  }
  return result;
}

// 省略状态时生成类名，显式传入 false 或 undefined 时不生成。
function is(name: string, ...args: [] | [state: boolean | undefined]) {
  return name && (args.length === 0 || args[0]) ? `is-${name}` : "";
}

export function useNamespace(block: string, prefix?: string | { readonly value: string | undefined }) {
  const namespace: { readonly value: string } = computed(
    () => (typeof prefix === "object" ? prefix?.value : prefix) || defaultNamespace,
  );

  // BEM 结构示例：csdn-button-group__icon--small
  const b = (suffix?: string) =>
    `${namespace.value}-${block}${suffix ? `-${suffix}` : ""}`;
  const e = (element?: string) => (element ? `${b()}__${element}` : "");
  const m = (modifier?: string) => (modifier ? `${b()}--${modifier}` : "");
  const be = (suffix?: string, element?: string) =>
    suffix && element ? `${b(suffix)}__${element}` : "";
  const bm = (suffix?: string, modifier?: string) =>
    suffix && modifier ? `${b(suffix)}--${modifier}` : "";
  const em = (element?: string, modifier?: string) =>
    element && modifier ? `${e(element)}--${modifier}` : "";
  const bem = (suffix?: string, element?: string, modifier?: string) =>
    suffix && element && modifier ? `${be(suffix, element)}--${modifier}` : "";

  const cssVarName = (key: string) => `--${namespace.value}-${key}`;
  const cssVarBlockName = (key: string) => `--${b()}-${key}`;

  return {
    namespace,
    b, e, m, be, bm, em, bem, is,
    cssVarName,
    cssVarBlockName,
    cssVar: (values: CssVars) => mapCssVars(values, cssVarName),
    cssVarBlock: (values: CssVars) => mapCssVars(values, cssVarBlockName),
  };
}

export type UseNamespaceReturn = ReturnType<typeof useNamespace>;
