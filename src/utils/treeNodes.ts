import type { Row } from "./CsdnElement";

type Key = string | number;
export type TreeTarget = Row | Key;
export interface TreeNode {
  key: Key;
  data: Row;
  level: number;
  parent: TreeNode | null;
  childNodes: TreeNode[];
  isLeaf: boolean;
  expanded: boolean;
  checked: boolean;
  indeterminate: boolean;
  label: string;
  disabled: boolean;
  pathValues: Key[];
  pathLabels: string[];
}

export type TreeRenderer = (
  h: typeof buildElement,
  context: { node: TreeNode; data: Row; store: HTMLElement },
) => unknown;

function classList(value: unknown): string {
  if (Array.isArray(value)) return value.map(classList).filter(Boolean).join(" ");
  if (value && typeof value === "object")
    return Object.entries(value).filter(([, enabled]) => enabled).map(([key]) => key).join(" ");
  return typeof value === "string" ? value : "";
}

// 自定义节点保持原生 DOM 事件；字符串内容按纯文本插入。
function buildElement(tag: string, attrs?: Row | Node | string | unknown[] | null, content?: unknown) {
  const element = document.createElement(tag);
  if (typeof attrs === "string" || attrs instanceof Node || Array.isArray(attrs))
    content = attrs;
  else for (const [key, value] of Object.entries(attrs ?? {})) {
    if (key === "class") element.className = classList(value);
    else if (key === "style" && typeof value === "object") Object.assign(element.style, value);
    else if (/^on/i.test(key)) {
      if (typeof value === "function") element.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value != null && value !== false) element.setAttribute(key, value === true ? "" : String(value));
  }
  for (const item of [content].flat()) if (item != null && item !== false)
    element.append(item instanceof Node ? item : String(item));
  return element;
}

export function nodePresentation(store: HTMLElement, node: TreeNode | undefined, prop: unknown,
  render: TreeRenderer | undefined) {
  if (!node) return { classes: "", content: undefined };
  const data = node.data;
  const custom = typeof prop === "function" ? prop(data, node) :
    typeof prop === "string" ? data[prop] ?? prop : undefined;
  return {
    classes: classList(custom),
    content: render?.(buildElement, { node, data, store }),
  };
}

export type TreeLoader = (
  node: TreeNode & { value: Key; path: Key[] },
  resolve: (rows: Row[]) => void,
  reject: (reason?: unknown) => void,
) => void | Row[] | Promise<Row[] | void>;

// 同一节点的展开请求仅执行一次。卸载后忽略迟到的回调，失败后仍可重试。
export class TreeRequests {
  private active = new Map<unknown, symbol>();
  pending(key?: unknown) { return this.active.has(key); }
  clear() { this.active.clear(); }
  run(loader: TreeLoader, node: TreeNode | undefined, done: (rows: Row[]) => void,
    fail: (reason: unknown) => void) {
    const key = node?.key;
    if (this.pending(key)) return;
    const token = Symbol();
    this.active.set(key, token);
    const complete = () => this.active.get(key) === token && this.active.delete(key);
    const resolve = (rows: Row[]) => { if (complete()) done(Array.isArray(rows) ? rows : []); };
    const reject = (reason?: unknown) => { if (complete()) fail(reason); };
    const root: TreeNode = {
      key: "", data: {}, level: 0, parent: null, childNodes: [], isLeaf: false, expanded: true,
      checked: false, indeterminate: false, label: "", disabled: false, pathLabels: [], pathValues: [],
    };
    const item = node ?? root;
    try {
      const result = loader({ ...item, isLeaf: false, value: item.key, path: item.pathValues }, resolve, reject);
      if (Array.isArray(result)) resolve(result);
      else if (result && typeof result.then === "function")
        void result.then(rows => { if (Array.isArray(rows)) resolve(rows); }, reject);
    } catch (error) {
      reject(error);
    }
  }
}

// 在原始数据上建立一次操作所需的索引，折叠和筛选不会遗漏节点。
export function treeNodes(
  roots: Row[], key: (row: Row) => Key, children: string,
  state: { checked: Set<unknown>; half: Set<unknown> },
  expanded: (row: Row) => boolean, save: (rows: Row[]) => void,
  label: (row: Row) => string = row => String(row.label ?? row.name ?? key(row)),
  disabled: (row: Row) => boolean = row => !!row.disabled,
) {
  const nodes = new Map<Key, TreeNode>();
  const all: TreeNode[] = [];
  const visit = (rows: Row[], parent: TreeNode | null): TreeNode[] =>
    rows.map(data => {
      const id = key(data);
      const node: TreeNode = {
        key: id, data, parent, level: (parent?.level ?? 0) + 1, childNodes: [],
        checked: state.checked.has(id), indeterminate: state.half.has(id), label: label(data), disabled: disabled(data),
        expanded: expanded(data), isLeaf: !data[children]?.length,
        pathValues: [...(parent?.pathValues ?? []), id],
        pathLabels: [...(parent?.pathLabels ?? []), label(data)],
      };
      nodes.set(id, node);
      all.push(node);
      if (!node.isLeaf) node.childNodes = visit(data[children], node);
      return node;
    });
  visit(roots, null);
  const find = (target: TreeTarget) => nodes.get(typeof target === "object" && target !== null
    ? (target.childNodes && target.data ? target.key : key(target)) : target);
  function change(target: TreeTarget, mode: "children" | "before" | "after" | "append" | "remove", data: Row[] = []) {
    const node = find(target);
    if (!node) return;
    let parent = node.parent;
    const list = [...(parent ? parent.data[children] : roots)];
    const index = list.indexOf(node.data);
    if (mode === "children" || mode === "append")
      list[index] = { ...node.data, [children]: mode === "append" ? [...(node.data[children] ?? []), ...data] : data };
    else if (mode === "remove") list.splice(index, 1);
    else list.splice(index + Number(mode === "after"), 0, ...data);
    let next = list;
    while (parent) {
      const siblings = [...(parent.parent ? parent.parent.data[children] : roots)];
      siblings[siblings.indexOf(parent.data)] = { ...parent.data, [children]: next };
      next = siblings;
      parent = parent.parent;
    }
    save(next);
  }
  function move(source: TreeNode, target: TreeNode, type: "before" | "after" | "inner") {
    if (target.pathValues.includes(source.key)) return;
    // 一次性提交整棵树，防止中间的删除操作丢失勾选状态。
    const branch = (list: Row[]): Row[] => {
      const result: Row[] = [];
      for (const row of list) {
        if (row === source.data) continue;
        if (row === target.data) {
          if (type === "before") result.push(source.data);
          if (type === "inner") result.push({ ...row, [children]: [...branch(row[children] ?? []), source.data] });
          else result.push(row[children] ? { ...row, [children]: branch(row[children]) } : row);
          if (type === "after") result.push(source.data);
        } else if (row[children] && (source.pathValues.includes(key(row)) || target.pathValues.includes(key(row))))
          result.push({ ...row, [children]: branch(row[children]) });
        else result.push(row);
      }
      return result;
    };
    save(branch(roots));
  }
  return { nodes, all, find, change, move, appendRoot: (item: Row) => save([...roots, item]) };
}
