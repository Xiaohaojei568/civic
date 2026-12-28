import { shallowRef, type ShallowRef } from "@vue/reactivity";
import { english } from "./messages";

export interface LocaleMessages { [key: string]: string | LocaleMessages }
export interface Language {
  name: string;
  csdn?: LocaleMessages;
  /** 0 为周日，1 为周一。 */
  weekStart?: number;
}
export type Locale = string | Language;
export type LocaleParams = Record<string, string | number>;
export const zhCn: Language = { name: "zh-CN", weekStart: 1 };
export const en: Language = { name: "en", weekStart: 0, csdn: english };
const current = shallowRef<Locale>(zhCn);
const providers = new WeakMap<Element, ShallowRef<Locale | undefined>>();
export const localeOrigins = new WeakMap<Element, Element>();
export const appLocales = new WeakMap<Element, Locale>();

function scope(node: Element) {
  let state = providers.get(node);
  if (!state) {
    state = shallowRef<Locale>();
    providers.set(node, state);
  }
  return state;
}

export function setProviderLocale(node: Element, locale?: Locale) {
  scope(node).value = locale || undefined;
}

export function setLocale(locale: Locale = zhCn) {
  current.value = locale;
}

export function getLocale(element?: Element | null): Locale {
  let app: Locale | undefined;
  for (let node = element; node;) {
    if (node.localName === "csdn-config-provider") {
      const explicit = scope(node).value;
      if (explicit) return explicit;
    }
    app ??= appLocales.get(node);
    node = localeOrigins.get(node) ?? node.parentElement ?? (node.getRootNode() as ShadowRoot).host;
  }
  return app ?? current.value;
}

export function localeName(locale: Locale) {
  return (typeof locale === "string" ? locale : locale.name) || "zh-CN";
}
export function startOfWeek(locale: Locale) {
  const start = typeof locale === "object" ? locale.weekStart : undefined;
  if (start != null && Number.isInteger(start) && start >= 0 && start <= 6) return start;
  return /^en(?:-US)?$/i.test(localeName(locale)) ? 0 : 1;
}

function lookup(messages: LocaleMessages | undefined, path: string) {
  let value: string | LocaleMessages | undefined = messages;
  for (const key of path.split(".")) {
    if (!value || typeof value === "string" || !Object.hasOwn(value, key)) return;
    value = value[key];
  }
  return typeof value === "string" ? value : undefined;
}

export function translate(locale: Locale | undefined, key: string, fallback: string, params?: LocaleParams): string {
  const active = locale ?? current.value;
  let text = typeof active === "object" ? lookup(active.csdn, key) : undefined;
  if (text == null && /^en($|-)/i.test(localeName(active))) text = lookup(english, key);
  return (text ?? fallback).replace(/\{(\w+)\}/g, (token, name) =>
    params && Object.hasOwn(params, name) ? String(params[name]) : token);
}
