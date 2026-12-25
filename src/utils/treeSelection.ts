import type { Row } from "./CvElement";

// 基于完整数据计算，过滤、折叠和虚拟滚动不会改变父节点状态。
export function treeSelection(
  nodes: Row[],
  key: (node: Row) => unknown,
  initial: Iterable<unknown>,
  strict: boolean,
  change?: { id: unknown; checked: boolean },
) {
  const checked = new Set(initial);
  const half = new Set<unknown>();
  if (strict) {
    if (change) {
      if (change.checked) checked.add(change.id);
      else checked.delete(change.id);
    }
    return { checked, half };
  }

  function visit(node: Row, inherited?: boolean) {
    const id = key(node);
    const next = node.disabled
      ? undefined
      : change && change.id === id
        ? change.checked
        : inherited;
    const selected = next ?? checked.has(id);
    if (selected) checked.add(id);
    else checked.delete(id);
    let count = 0,
      full = 0,
      partial = false;
    for (const child of node.children ?? []) {
      visit(child, next ?? (selected ? true : undefined));
      if (child.disabled) continue;
      count++;
      if (checked.has(key(child))) full++;
      if (half.has(key(child))) partial = true;
    }
    if (!count || node.disabled) return;
    if (full === count) checked.add(id);
    else {
      checked.delete(id);
      if (partial || full) half.add(id);
    }
  }
  for (const node of nodes) visit(node);
  return { checked, half };
}
