import { messageBox } from "/src/main.ts";

const content = "是否保存当前草稿？";
let status = "";

document.querySelector("#ask").onclick = async () => {
  const ok = await messageBox(content, "保存草稿");
  status = ok ? "已确认" : "已取消";
};
