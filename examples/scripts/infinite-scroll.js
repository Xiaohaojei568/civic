import { computed } from "@vue/reactivity";

const paused = false;
let count = 0;
const stopped = computed(() => paused || count >= 100);

const feed = document.querySelector("#feed");
function appendRows() {
  for (let i = 0; i < 10; i++) {
    const row = document.createElement("p");
    row.textContent = "记录 " + (feed.childElementCount + 1);
    row.style.padding = "8px";
    feed.append(row);
  }
  count = feed.childElementCount;
}
feed.addEventListener("load", appendRows);
appendRows();
