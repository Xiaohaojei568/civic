const profile = { name: "", team: "" };
const rules = { name: [{ min: 2, message: "姓名至少两个字" }] };
let feedback = "";

const form = document.querySelector("#profile");
form.addEventListener("submit", (event) => {
  feedback = event.detail.name + "，校验通过";
});
form.addEventListener("reset", () => {
  feedback = "";
});
