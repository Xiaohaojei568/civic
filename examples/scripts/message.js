import { message } from "/src/main.ts";

const content = "保存成功";
const tone = "success";

document.querySelector("#send").onclick = () =>
  message({
    message: content,
    type: tone,
    showClose: true,
  });
