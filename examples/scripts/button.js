let saving = false;
let label = "点击保存";
const accent = "#6554c0";

document.querySelector("#save").onclick = () => {
  saving = true;
  label = "保存中";
  setTimeout(() => {
    saving = false;
    label = "点击保存";
  }, 1500);
};
