import { useState } from "react";
import { CsdnInput } from "csdn-ui/react";

export default function Demo() {
  const [title, setTitle] = useState("");
  const [password, setPassword] = useState("");
  const [notes, setNotes] = useState("");
  return (
    <>
      <CsdnInput
        value={title}
        onValueChange={setTitle}
        placeholder="请输入标题"
        clearable
        maxlength="24"
        showWordLimit
      />
      <CsdnInput
        value={password}
        onValueChange={setPassword}
        type="password"
        placeholder="密码显示切换"
        showPassword
      />
      <CsdnInput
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
