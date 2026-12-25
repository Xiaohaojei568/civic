import { defineComponent, h, onBeforeUnmount, onMounted, onUpdated, shallowRef } from "vue";
import type { DefineComponent, VNodeChild } from "vue";
import { release, syncElement } from "./bridge";
import { registerComponent } from "../utils/registry";

export function vueComponent(tag: string): DefineComponent<Record<string, any>> {
  return defineComponent({
    name: tag.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase()),
    inheritAttrs: false,
    setup(_, { attrs, slots, expose }) {
      registerComponent(tag);
      const el = shallowRef<HTMLElement>();
      const sync = () => syncElement(el.value!, attrs, "vue");
      onMounted(sync);
      onUpdated(sync);
      onBeforeUnmount(() => release(el.value!));
      expose({ el });
      return () => {
        const children: VNodeChild[] = slots.default?.() ?? [];
        for (const [name, render] of Object.entries(slots)) {
          if (name !== "default" && render)
            children.push(h("span", { slot: name, style: { display: "contents" } }, render()));
        }
        return h(
          tag,
          { ref: el, class: attrs.class, style: attrs.style, slot: attrs.slot },
          children,
        );
      };
    },
  });
}
