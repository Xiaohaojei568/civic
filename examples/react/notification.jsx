import { useState } from "react";
import { CvButton, CvInput, CvNotification } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("组件示例已更新。");
  return (
    <>
      <CvButton type="primary" onClick={() => setOpen(true)}>
        显示通知
      </CvButton>
      <CvInput
        value={content}
        onValueChange={setContent}
        label="消息内容"
        placeholder="消息内容"
        clearable
      />
      <CvNotification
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
