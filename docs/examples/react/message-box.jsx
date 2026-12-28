import { useState } from "react";
import { CsdnButton, CsdnInput, CsdnMessageBox } from "csdn-ui/react";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("是否保存当前草稿？");
  return (
    <>
      <CsdnButton type="primary" onClick={() => setOpen(true)}>
        显示确认框
      </CsdnButton>
      <CsdnInput
        value={content}
        onValueChange={setContent}
        label="消息内容"
        placeholder="消息内容"
        clearable
      />
      <CsdnMessageBox value={open} onValueChange={setOpen} message={content} title="保存草稿" />
      <output>
        当前可见 <b>{String(open)}</b>
      </output>
    </>
  );
}
