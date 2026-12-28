import { useState } from "react";
import { CsdnButton, CsdnInput, CsdnNotification } from "csdn-ui/react";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("组件示例已更新。");
  return (
    <>
      <CsdnButton type="primary" onClick={() => setOpen(true)}>
        显示通知
      </CsdnButton>
      <CsdnInput
        value={content}
        onValueChange={setContent}
        label="消息内容"
        placeholder="消息内容"
        clearable
      />
      <CsdnNotification
        value={open}
        onValueChange={setOpen}
        message={content}
        type="success"
        showClose
        duration="3000"
      />
      <output>
        当前可见 <b>{String(open)}</b>
      </output>
    </>
  );
}
