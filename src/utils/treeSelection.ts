import type { Row } from "./CsdnElement";

// 基于完整数据计算，过滤、折叠和虚拟滚动不会改变父节点状态。
export function treeSelection(
  nodes: Row[],
  key: (node: Row) => unknown,
  initial: Iterable<unknown>,
  strict: boolean,
  change?: { id: unknown; checked: boolean; deep?: boolean },
  children: (node: Row) => Row[] = node => node.children ?? [],
  disabled: (node: Row) => boolean = node => !!node.disabled,
) {
  const requested = new Set(initial);
  const checked = new Set<unknown>();
  const half = new Set<unknown>();

  function visit(node: Row, inherited?: boolean) {
    const id = key(node);
    const next = disabled(node)
      ? undefined
      : change && change.id === id
        ? change.checked
        : inherited;
    const selected = next ?? requested.has(id);
    if (selected) checked.add(id);
    else checked.delete(id);
    let count = 0,
      full = 0,
      partial = false;
    for (const child of children(node)) {
      const cascade = change?.deep ?? !strict;
      visit(child, cascade && next !== undefined ? next :
        (!strict && selected && change?.id !== id ? true : undefined));
      if (strict || disabled(child)) continue;
      count++;
      if (checked.has(key(child))) full++;
      if (half.has(key(child))) partial = true;
    }
    if (!count || disabled(node) || (change?.deep === false && change.id === id)) return;
    if (full === count) checked.add(id);
    else {
      checked.delete(id);
      if (partial || full) half.add(id);
    }
  }
  for (const node of nodes) visit(node);
  return { checked, half };
}
