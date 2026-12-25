import { defineComponent, h, onBeforeUnmount, onMounted, onUpdated, shallowRef, shallowReactive, Teleport } from "vue";
import type { CvElement, Row } from "../utils/CvElement";
import type { DefineComponent, VNodeChild } from "vue";
import { release, syncElement } from "./bridge";
import { registerComponent } from "../utils/registry";

type ElementFor<T extends string> = T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : HTMLElement;
export type CivicVue<T extends string> = DefineComponent<Record<string, any>,
  Pick<ElementFor<T>, keyof ElementFor<T>> & { el: ElementFor<T> }>;
const scopedNames: Record<string, string[]> = {
  "cv-calendar": ["date-cell"],
  "cv-date-picker": ["default"],
  "cv-datetime-picker": ["default"],
  "cv-date-picker-panel": ["default"],
  "cv-transfer": ["default"],
  "cv-segmented": ["default"],
  "cv-tree": ["default"],
  "cv-tree-v2": ["default"],
  "cv-table": ["header", "expand"],
  "cv-table-v2": ["cell", "header-cell"],
  "cv-mention": ["label"],
  "cv-cascader": ["suggestion-item", "tag"],
  "cv-select": ["label"],
  "cv-select-v2": ["label"],
};

export function vueComponent<T extends string>(tag: T): CivicVue<T> {
  return defineComponent({
    name: tag.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase()),
    inheritAttrs: false,
    setup(_, { attrs, slots, expose }) {
      registerComponent(tag);
      const el = shallowRef<HTMLElement>();
      const supported = scopedNames[tag] ?? [];
      const targets = shallowReactive(new Map<Element, { name: string; scope: Row; key: number }>());
      const ids = new WeakMap<Element, number>();
      let next = 0, active = "";
      // 由独立的渲染函数订阅容器变化，避免插槽更新再次触发父控件同步。
      const ScopedContent = () => Array.from(targets, ([to, { name, scope, key }]) =>
        h(Teleport, { to, key }, slots[name]?.(scope) ?? []));
      const sync = () => {
        const node = el.value!;
        const names = supported.filter(name => slots[name]);
        if (names.join(",") !== active) {
          active = names.join(",");
          (node as CvElement).setScopeHandlers(Object.fromEntries(names.map(name => [
            name, (target: Element, scope?: Row) => {
              if (!scope) return targets.delete(target);
              if (!ids.has(target)) ids.set(target, ++next);
              targets.set(target, { name, scope, key: ids.get(target)! });
            },
          ])));
        }
        syncElement(node, attrs, "vue");
      };
      onMounted(sync);
      onUpdated(sync);
      onBeforeUnmount(() => release(el.value!));
      // Vue 模板 ref 直接访问当前自定义元素的属性与方法，同时保留 .el。
      const bound = new WeakMap<Function, Function>();
      expose(new Proxy({ el }, {
        has(target, key) {
          return Reflect.has(target, key) || (!!el.value && key in el.value);
        },
        get(target, key, receiver) {
          const host = el.value;
          if (!host || Reflect.has(target, key)) return Reflect.get(target, key, receiver);
          const value = Reflect.get(host, key, host);
          if (typeof value !== "function") return value;
          if (!bound.has(value)) bound.set(value, value.bind(host));
          return bound.get(value);
        },
        set(target, key, value) {
          if (el.value && key in el.value) return Reflect.set(el.value, key, value, el.value);
          return Reflect.set(target, key, value);
        },
      }));
      return () => {
        const children: VNodeChild[] = supported.includes("default") ? [] : [...(slots.default?.() ?? [])];
        if (supported.some(name => slots[name])) children.push(h(ScopedContent));
        for (const [name, render] of Object.entries(slots)) {
          if (name !== "default" && render && !supported.includes(name))
            children.push(h("span", { slot: name, style: { display: "contents" } }, render()));
        }
        return h(
          tag,
          { ref: el, class: attrs.class, style: attrs.style, slot: attrs.slot },
          children,
        );
      };
    },
  }) as unknown as CivicVue<T>;
}
