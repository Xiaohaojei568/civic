const project = { name: "城市导览" };
let progress = 62;
let locked = false;
let visible = false;

document.querySelector("#reset").onclick = () => {
  project.name = "城市导览";
  progress = 62;
  locked = false;
  visible = false;
};
document.querySelector("#preview").onclick = () => {
  visible = true;
};
