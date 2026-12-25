import { html } from "lit-html";
import { renderIcon } from "../icons/lit";
const symbols: Record<string, string> = {
  all: "grid",
  basic: "layers",
  config: "settings",
  form: "clipboard",
  data: "chart",
  navigation: "send",
  feedback: "chat",
  others: "apps",
  next: "arrow-right",
  back: "arrow-left",
};
export const icon = (name: string) => renderIcon(symbols[name] ?? name, "18");
const dark = () => document.documentElement.classList.contains("dark");
export function framework() {
  const selected = new URLSearchParams(location.search).get("framework");
  return selected === "vue" || selected === "react" ? selected : "html";
}
export function url(path: string, mode: "html" | "vue" | "react" = framework()) {
  return path + (mode === "html" ? "" : "?framework=" + mode);
}
export function header(update: () => void, search?: unknown) {
  const path = location.pathname === "/developer.html" ? "/examples/start.html" : location.pathname;
  const routes = [
    ["/", "组件"],
    ["/examples/start.html", "快速上手"],
    ["/icons.html", "图标库"],
  ];
  const active = routes.find(([url]) => url === path)?.[0] ?? "/";
  return html`<header class="top">
    <div class="bar">
      <a class="brand" href=${url("/")}
        ><img width="35" height="35" src="/civic.svg" alt="" />Civic UI</a
      >
      <nav>
        ${routes.map(
          ([path, label]) =>
            html`<a
              href=${path === "/icons.html" ? path : url(path)}
              class=${path === active ? "current" : ""}
              >${label}</a
            >`,
        )}
      </nav>
      <div class="tools">
        ${search}<button
          class="square"
          aria-label="切换明暗主题"
          @click=${() => {
            document.documentElement.classList.toggle("dark");
            localStorage.setItem("cv:theme", dark() ? "dark" : "light");
            update();
          }}
        >
          ${icon(dark() ? "sun" : "moon")}
        </button>
      </div>
    </div>
  </header>`;
}
