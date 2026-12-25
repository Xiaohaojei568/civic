import { html, svg } from "lit-html";
import { icon, framework, url } from "./chrome";

const labels = { html: "HTML", vue: "Vue", react: "React" };
type Framework = keyof typeof labels;
function logo(mode: Framework) {
  if (mode === "vue")
    return svg`<path fill="#39b983" d="M0 2h5l7 12 7-12h5L12 23z"/><path fill="#35495e" d="M5 2h4l3 5 3-5h4l-7 12z"/>`;
  if (mode === "react")
    return svg`<g fill="none" stroke="#18afd9" stroke-width="1.45">
    ${[0, 60, 120].map((angle) => svg`<ellipse cx="12" cy="12" rx="11" ry="4.3" transform=${"rotate(" + angle + " 12 12)"}/>`)}
    <circle fill="#18afd9" cx="12" cy="12" r="1.6"/></g>`;
  return svg`<path fill="#ef642f" d="M2 1h20l-2 20-8 2-8-2z"/><path fill="#fff" d="M6 5h12l-.25 2.5H9l.2 2.2h8.3l-.7 7-4.8 1.4-4.8-1.4-.3-3.5h2.5l.2 1.65 2.4.7 2.4-.7.25-2.8H7z"/>`;
}
export function frameworkPicker(onChange?: () => void) {
  return html`<div class="frameworks" aria-label="示例框架" role="group">
    ${(Object.keys(labels) as Framework[]).map(
      (mode) =>
        html`<a
          href=${url(location.pathname, mode) + location.hash}
          aria-current=${mode === framework() ? "page" : "false"}
          @click=${(event: MouseEvent) => {
            if (!onChange || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
              return;
            event.preventDefault();
            history.replaceState(null, "", url(location.pathname, mode) + location.hash);
            onChange();
          }}
          ><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">${logo(mode)}</svg
          >${labels[mode]}</a
        >`,
    )}
  </div>`;
}
export function guide() {
  return html`<a class="guide-link" href=${url("/examples/start.html")}
    >接入指南 ${icon("next")}</a
  >`;
}
