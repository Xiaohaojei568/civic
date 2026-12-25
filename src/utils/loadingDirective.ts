import { createLoading } from "../package/Feedback/Feedback";

type LoadingBinding = {
  value: unknown;
  modifiers: Partial<Record<"fullscreen" | "body" | "lock", boolean>>;
};
const loadingAttrs = ["text", "spinner", "svg", "svg-view-box", "background", "custom-class"];
const masks = new WeakMap<HTMLElement, () => void>();
function releaseMask(el: HTMLElement) {
  masks.get(el)?.();
  masks.delete(el);
}
function toggleMask(el: HTMLElement, { value, modifiers }: LoadingBinding) {
  if (!value) return releaseMask(el);
  if (masks.has(el)) return;
  const mask = createLoading({
    target: modifiers.fullscreen ? document.body : el,
    body: modifiers.body,
    lock: modifiers.lock,
  }, false);
  const sync = () => {
    for (const name of loadingAttrs) {
      const value = el.getAttribute("element-loading-" + name);
      if (value == null) mask.removeAttribute(name);
      else mask.setAttribute(name, value);
      if (name === "custom-class") mask.className = value ?? "";
    }
  };
  const observer = new MutationObserver(sync);
  observer.observe(el, { attributeFilter: loadingAttrs.map(name => "element-loading-" + name) });
  sync();
  masks.set(el, () => {
    observer.disconnect();
    mask.close();
  });
}
export const vLoading = { mounted: toggleMask, updated: toggleMask, beforeUnmount: releaseMask };
