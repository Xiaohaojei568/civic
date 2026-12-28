import { message } from "/src/main.ts";

const fruit = "苹果";
const items = ["苹果", "梨", "柑橘"];

document.querySelector("#fruit").addEventListener("change", (event) => {
  message("已选择" + event.detail);
});
