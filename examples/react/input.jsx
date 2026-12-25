import { useState } from "react";
import { CvInput } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [title, setTitle] = useState("");
  const [password, setPassword] = useState("");
  const [notes, setNotes] = useState("");
  return (
    <>
      <CvInput
        value={title}
        onValueChange={setTitle}
        placeholder="请输入标题"
        clearable
        maxlength="24"
        showWordLimit
      />
      <CvInput
        value={password}
        onValueChange={setPassword}
        type="password"
        placeholder="密码显示切换"
        showPassword
      />
      <CvInput
        value={notes}
        onValueChange={setNotes}
        type="textarea"
        rows="3"
        placeholder="填写备注"
      />
      <output>
        标题预览 <b>{String(title)}</b>
      </output>
    </>
  );
}
