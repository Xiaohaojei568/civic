import { clamp } from "./CsdnElement";

const reverse = { top: "bottom", bottom: "top", left: "right", right: "left" };
type Side = keyof typeof reverse;

function parentOf(node: Element): Element | null {
  return node.assignedSlot ?? node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null;
}

// showModal 会令对话框以外的节点无法接收点击和焦点。沿插槽和 Shadow DOM 找到实际边界。
export function panelDestination(trigger: Element, target: Element): Element {
  for (let node: Element | null = trigger; node; node = parentOf(node)) {
    if (node === target) return target;
    if (node.localName !== "dialog" || !node.hasAttribute("open")) continue;
    try {
      if (!node.matches(":modal")) continue;
    } catch { /* 老浏览器不识别 :modal，保留在已打开的对话框内。 */ }
    for (let parent: Element | null = target; parent; parent = parentOf(parent)) {
      if (parent === node) return target;
    }
    return node;
  }
  return target;
}

// 触发器与浮层使用同一套视口坐标。指定侧空间不足时优先翻转，再限制到可见区域。
export function placePanel(
  el: HTMLElement,
  r: DOMRect,
  placement: string,
  gap: number,
  margin = 8,
  fallbacks: string[] = [],
  arrowOffset = 7,
) {
  const width = document.documentElement.clientWidth,
    height = window.innerHeight;
  const w = el.offsetWidth,
    h = el.offsetHeight;
  const space = { top: r.top, bottom: height - r.bottom, left: r.left, right: width - r.right };
  const parse = (value: string) => {
    const [direction, align] = value.split("-");
    const side = (Object.hasOwn(reverse, direction) ? direction : "top") as Side;
    const vertical = side === "top" || side === "bottom";
    return { side, align, vertical, free: space[side] - gap - margin - (vertical ? h : w) };
  };
  let pos = parse(placement);
  const choices = fallbacks.length
    ? fallbacks
    : [reverse[pos.side] + (pos.align ? "-" + pos.align : "")];
  for (const candidate of choices) {
    if (pos.free >= 0) break;
    const next = parse(candidate);
    if (next.free > pos.free) pos = next;
  }
  const { side, align, vertical } = pos;
  const alignTo = (from: number, to: number, len: number) =>
    align === "start" ? from : align === "end" ? to - len : (from + to - len) / 2;
  const x = vertical
    ? alignTo(r.left, r.right, w)
    : side === "left"
      ? r.left - w - gap
      : r.right + gap;
  const y = !vertical
    ? alignTo(r.top, r.bottom, h)
    : side === "top"
      ? r.top - h - gap
      : r.bottom + gap;
  const left = clamp(x, margin, Math.max(margin, width - w - margin));
  const top = clamp(y, margin, Math.max(margin, height - h - margin));
  el.style.left = left + "px";
  el.style.top = top + "px";
  el.dataset.side = side;
  const arrow = (center: number, length: number) => {
    const inset = Math.min(length / 2, 5 + Math.max(0, arrowOffset));
    return clamp(center, inset, length - inset) + "px";
  };
  el.style.setProperty("--arrow-x", arrow(r.left + r.width / 2 - left, w));
  el.style.setProperty("--arrow-y", arrow(r.top + r.height / 2 - top, h));
}
