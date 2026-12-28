// 弹窗和挂载到其他容器的浮层可能不在同一棵 DOM 子树，按实际打开顺序处理 Escape。
type Options = {
  passive?: boolean;
  outside?: (event: PointerEvent) => void;
  modal?: HTMLDialogElement;
  onModalClose?: (modal: HTMLDialogElement) => void;
};
type Layer = Options & { host: HTMLElement; escape: (event: KeyboardEvent) => void };
const stacks = new WeakMap<Document, Layer[]>();
const escapeTargets = new WeakMap<KeyboardEvent, Layer>();

function captureKey(this: Document, event: KeyboardEvent) {
  if (event.key !== "Escape") return;
  const stack = stacks.get(this);
  const top = stack?.at(-1);
  if (!top) return;
  escapeTargets.delete(event);
  // 表单下拉框可能在冒泡到文档前已自行收起。捕获阶段记住此次按键由子控件处理。
  for (const node of event.composedPath()) {
    if (!(node instanceof HTMLElement)) continue;
    if (stack?.some(layer => layer.host === node)) break;
    if (node.classList.contains("csdn-popup-layer") ||
        (node.localName.startsWith("csdn-") && "popupVisible" in node && node.popupVisible)) {
      return;
    }
  }
  escapeTargets.set(event, top);
}

function onKeydown(this: Document, event: KeyboardEvent) {
  if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
  const top = stacks.get(this)?.at(-1);
  if (!top) return;
  // 阻止浏览器在气泡消失后对底层的原生 dialog 再发一次 cancel。
  event.preventDefault();
  // 如果内部处理器已收起浮层，不能把同一个按键交给刚露出的下一层。
  if (!event.repeat && escapeTargets.get(event) === top) top.escape(event);
}

function onPointerdown(this: Document, event: PointerEvent) {
  const stack = stacks.get(this);
  if (!stack || stack.some(layer => layer.passive && event.composedPath().includes(layer.host))) return;
  stack.findLast(layer => !layer.passive)?.outside?.(event);
}

export function openLayer(host: HTMLElement, escape: Layer["escape"], options: Options = {}) {
  const doc = host.ownerDocument;
  let stack = stacks.get(doc);
  if (!stack) {
    stack = [];
    stacks.set(doc, stack);
    doc.addEventListener("keydown", captureKey, true);
    doc.addEventListener("keydown", onKeydown);
    doc.addEventListener("pointerdown", onPointerdown);
  }
  if (!stack.some(layer => layer.host === host)) stack.push({ host, escape, ...options });
}

export function isTopLayer(host: HTMLElement) {
  // 消息和通知不接管焦点。
  return stacks.get(host.ownerDocument)?.findLast(layer => !layer.passive)?.host === host;
}

export function activeModal(doc: Document) {
  return stacks.get(doc)?.findLast(layer => layer.modal?.open)?.modal;
}

export function closeLayer(host: HTMLElement) {
  const doc = host.ownerDocument;
  const stack = stacks.get(doc);
  if (!stack) return;
  const index = stack.findIndex(layer => layer.host === host);
  if (index < 0) return;
  const [{ modal }] = stack.splice(index, 1);
  if (modal) for (const layer of [...stack]) layer.onModalClose?.(modal);
  if (!stack.length) {
    doc.removeEventListener("keydown", captureKey, true);
    doc.removeEventListener("keydown", onKeydown);
    doc.removeEventListener("pointerdown", onPointerdown);
    stacks.delete(doc);
  }
}
