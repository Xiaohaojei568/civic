import { useState } from "react";
import { CvButton, CvInput, CvMessageBox } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("是否保存当前草稿？");
  return (
    <>
      <CvButton type="primary" onClick={() => setOpen(true)}>
        显示确认框
      </CvButton>
      <CvInput
        value={content}
        onValueChange={setContent}
        label="消息内容"
        placeholder="消息内容"
        clearable
      />
      <CvMessageBox value={open} onValueChange={setOpen} message={content} title="保存草稿" />
      <output>
        当前可见 <b>{String(open)}</b>
      </output>
    </>
  );
}
