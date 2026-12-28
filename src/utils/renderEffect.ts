import { effect, ReactiveEffect } from "@vue/reactivity";

// Vue 应用和内置响应式库可能来自不同模块。只跟踪渲染实际读取的数据，避免深度遍历大表格。
export const hostEffects = new WeakMap<HTMLElement, typeof ReactiveEffect>();

export function trackRender(element: HTMLElement, render: () => void) {
  const HostEffect = hostEffects.get(element);
  if (!HostEffect || HostEffect === ReactiveEffect) return effect(render);

  const host = new HostEffect(render);
  const local = effect(() => host.run(), { onStop: () => host.stop() });
  // 由同一入口重新收集两边的依赖，例如切换了正在显示的表格行。
  host.scheduler = () => local();
  return local;
}
