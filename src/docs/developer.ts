import { render } from "lit-html";
import { header } from "./chrome";

const banner = document.querySelector<HTMLElement>("#header")!;
function update() {
  render(header(update), banner);
}
update();

const headings = [...document.querySelectorAll("article h2")];
const links = document.querySelectorAll("#chapters a");
function showChapter() {
  const current = Math.max(
    0,
    headings.findLastIndex((h) => h.getBoundingClientRect().top <= 126),
  );
  links.forEach((link, i) => {
    if (i === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
showChapter();
window.addEventListener("scroll", showChapter, { passive: true });
