// 构建、安装指南和本地压缩包共用同一份版本规则。
const revisions = { vue: 0, react: 0 };

/** @param {"html" | "vue" | "react"} mode */
export function release(mode, { name, version: base }) {
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(base))
    throw Error("请使用 x.y.z 格式的基础版本号");
  const native = mode === "html";
  const tag = native ? "latest" : mode;
  const version = native ? base : `${base}-${mode}.${revisions[mode]}`;
  return {
    name, tag, version,
    target: native ? name : `${name}@${tag}`,
    archive: `${name}-${version}.tgz`,
  };
}
