import { slotsFor } from "./scoped";
import { computed, inject, provide, type ComputedRef, Fragment, ReactiveEffect, defineComponent, h, isVNode, onBeforeUnmount, onMounted, onUpdated, shallowRef, shallowReactive, Teleport } from "vue";
import type { CsdnElement, Row } from "../utils/CsdnElement";
import type { DefineComponent, Slot, VNode, VNodeChild } from "vue";
import { release, syncElement } from "./bridge";
import { setColumnSlots, type ColumnFilterScope, type ColumnHeaderScope, type ColumnScope } from "../utils/columnSlots";
import { registerComponent } from "../utils/registry";
import { hostEffects } from "../utils/renderEffect";
import { appLocales, getLocale, type Locale } from "../utils/locale";

type ElementFor<T extends string> = T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : HTMLElement;
type Exposed<T extends string> = Pick<ElementFor<T>, keyof ElementFor<T>> & { el: ElementFor<T> };
// Vue 模板工具将 @vue-generic 的行类型传入调用签名，并从返回值的 __ctx 读取插槽。
export type VueTableColumn = <T = Row>(props: Record<string, any>) => VNode & {
  __ctx?: {
    props: typeof props;
    slots: {
      default?: Slot<ColumnScope<T>>;
      header?: Slot<ColumnHeaderScope>;
      expand?: Slot<ColumnScope<T>>;
      "filter-icon"?: Slot<ColumnFilterScope>;
    };
    expose: (instance: Exposed<"csdn-table-column">) => void;
  };
};
export type CsdnVue<T extends string> = DefineComponent<Record<string, any>, Exposed<T>>;


// 分组子列和单元格模板共用默认插槽。只提取声明列，读取行上下文时留到实际单元格渲染。
const needsScope = Symbol("column scope");
const columnProbe = new Proxy({}, { get() { throw needsScope; } });
function groupedColumns(slot: Slot) {
  const isColumn = (node: VNode): boolean => node.type === "csdn-table-column" ||
    (typeof node.type === "object" && "name" in node.type && node.type.name === "CsdnTableColumn") ||
    (node.type === Fragment && Array.isArray(node.children) && (node.children as VNode[]).some(isColumn));
  try {
    const nodes = slot(columnProbe);
    return nodes.some(isColumn) ? nodes : undefined;
  } catch (error) {
    if (error !== needsScope) throw error;
  }
}

export function vueComponent(tag: "csdn-table-column"): VueTableColumn;
export function vueComponent<T extends string>(tag: T): CsdnVue<T>;
export function vueComponent<T extends string>(tag: T): CsdnVue<T> | VueTableColumn {
  return defineComponent({
    name: tag.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase()),
    inheritAttrs: false,
    setup(_, { attrs, slots, expose }) {
      registerComponent(tag);
      const appLocale = inject<Locale | undefined>("csdn-ui:locale", undefined);
      const provider = tag === "csdn-config-provider";
      const parentConfig = provider ? inject<ComputedRef<Row> | undefined>("csdn-ui:config", undefined) : undefined;
      const config = provider ? computed(() => ({
        locale: appLocale ?? getLocale(), ...parentConfig?.value, ...attrs,
      })) : undefined;
      if (config) provide("csdn-ui:config", config);
      const el = shallowRef<HTMLElement>();
      const supported = Object.keys(slotsFor(tag));
      const column = tag === "csdn-table-column";
      let group = false;
      const optionTemplate = ["csdn-select-v2", "csdn-cascader", "csdn-autocomplete", "csdn-tree-select"].includes(tag);
      const nativeDefault = () => group || (optionTemplate && !attrs.options && !attrs.data &&
        !(tag === "csdn-autocomplete" && (attrs.fetchSuggestions || attrs["fetch-suggestions"])));
      const otpSeparator = () => tag === "csdn-input-otp" && (typeof attrs.separator === "function" || isVNode(attrs.separator));
      const spaceSpacer = () => tag === "csdn-space" && isVNode(attrs.spacer);
      const virtualTable = tag === "csdn-table-v2";
      const hasRenderer = (name: string) => virtualTable && Array.isArray(attrs.columns) &&
        (name === "cell" || name === "header-cell") &&
        attrs.columns.some(column => typeof column[name === "cell" ? "cellRenderer" : "headerCellRenderer"] === "function");
      const activeSlots = () => supported.filter(name =>
        (slots[name] || hasRenderer(name) || (name === "separator" && otpSeparator()) || (name === "spacer" && spaceSpacer())) &&
        !(name === "default" && nativeDefault()));
      // 让整行模板能复用、重排各列的 Vue 节点，保留单元格组件的响应式状态和事件。
      const cellContent = (name: string, cell: Row) => {
        if (slots[name]) return slots[name]!(cell);
        const c = cell.column;
        if (name === "header-cell") return c.headerCellRenderer ? c.headerCellRenderer(cell) : c.label ?? c.title ?? c.dataKey ?? c.key;
        return c.cellRenderer ? c.cellRenderer(cell) : c.formatter
          ? c.formatter(cell.rowData, c, cell.cellData, cell.rowIndex) : String(cell.cellData ?? "");
      };
      const renderScope = (name: string, scope: Row) => {
        if (name === "spacer" && !slots.spacer && isVNode(attrs.spacer)) return [attrs.spacer];
        if (virtualTable && (name === "cell" || name === "header-cell")) return [cellContent(name, scope)];
        if (virtualTable && (name === "row" || name === "header")) {
          const cells = scope.cells.map((cell: Row) => {
            const width = cell.column.width;
            return h("div", {
              key: cell.column.key ?? cell.columnIndex,
              role: name === "row" ? "cell" : "columnheader",
              style: { flex: width == null ? "1 1 0" : "0 0 " + (typeof width === "number" ? width + "px" : width),
                minWidth: 0, paddingInline: "12px", boxSizing: "border-box" },
            }, [cellContent(name === "row" ? "cell" : "header-cell", cell)]);
          });
          return slots[name]!({ ...scope, cells });
        }
        return slots[name] ? slots[name]!(scope) : [
          typeof attrs.separator === "function" ? attrs.separator(scope.index) : attrs.separator,
        ];
      };
      const targets = shallowReactive(new Map<Element, { name: string; scope: Row; key: number }>());
      const ids = new WeakMap<Element, number>();
      let next = 0, active = "";
      // 由独立的渲染函数订阅容器变化，避免插槽更新再次触发父控件同步。
      const ScopedContent = () => Array.from(targets, ([to, { name, scope, key }]) =>
        h(Teleport, { to, key }, renderScope(name, scope)));
      const sync = () => {
        const node = el.value!;
        const names = activeSlots();
        if (names.join(",") !== active) {
          active = names.join(",");
          const handlers = Object.fromEntries(names.map(name => [
            name, (target: Element, scope?: Row) => {
              if (!scope) return targets.delete(target);
              if (!ids.has(target)) ids.set(target, ++next);
              targets.set(target, { name, scope, key: ids.get(target)! });
            },
          ]));
          if (column) setColumnSlots(node, names.length ? handlers : undefined);
          else (node as CsdnElement).setScopeHandlers(handlers);
        }
        const props = otpSeparator() ? { ...attrs, separator: undefined } : spaceSpacer() ? { ...attrs, spacer: undefined } : attrs;
        syncElement(node, props, "vue");
      };
      onMounted(sync);
      onUpdated(sync);
      onBeforeUnmount(() => {
        if (column) setColumnSlots(el.value!);
        release(el.value!);
      });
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
        const nested = column && slots.default ? groupedColumns(slots.default) : undefined;
        group = !!nested;
        const children: VNodeChild[] = nested ?? (supported.includes("default") && !nativeDefault() ? [] :
          [...((config ? slots.default?.({ config: config.value }) : slots.default?.()) ?? [])]);
        if (activeSlots().length) children.push(h(ScopedContent));
        for (const [name, render] of Object.entries(slots)) {
          if (name !== "default" && render && !supported.includes(name))
            children.push(h("span", { slot: name, style: { display: "contents" } }, render()));
        }
        return h(
          tag,
          {
            ref: el, class: attrs.class, style: attrs.style, slot: attrs.slot,
            // 在 connectedCallback 首次渲染前关联宿主的响应式上下文。
            onVnodeBeforeMount(vnode) {
              hostEffects.set(vnode.el as HTMLElement, ReactiveEffect);
              if (appLocale) appLocales.set(vnode.el as HTMLElement, appLocale);
            },
          },
          children,
        );
      };
    },
  }) as unknown as CsdnVue<T>;
}
