import { notify } from "/src/main.ts";

const content = "组件示例已更新。";
const tone = "success";

document.querySelector("#send").onclick = () =>
  notify({
    title: "构建完成",
    message: content,
    type: tone,
    showClose: true,
  });
