import { svg, html, nothing } from "lit-html";
import { getIcon } from "./glyphs";
export function renderIcon(name: string, size = "1em") {
  if (!name) return nothing;
  const glyph = getIcon(name);
  if (!glyph) return html`<span aria-hidden="true">${name}</span>`;
  return svg`<svg aria-hidden="true" width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d=${glyph.path}></path>${glyph.detail ? svg`<path d=${glyph.detail}></path>` : nothing}</svg>`;
}
