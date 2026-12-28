import { useState } from "react";
import { CsdnText, CsdnInput, CsdnSwitch } from "csdn-ui/react";

export default function Demo() {
  const [title, setTitle] = useState("常规文本");
  const [truncate, setTruncate] = useState(true);
  return (
    <>
      <CsdnText>{String(title)}</CsdnText>
      <CsdnText type="primary" size="large">
        主要文本
      </CsdnText>
      <CsdnText type="danger">错误提示</CsdnText>
      <CsdnText truncated={truncate} style={{ width: "140px" }}>
        过长的单行文字会在这里自动省略
      </CsdnText>
      <CsdnInput
        value={title}
        onValueChange={setTitle}
        label="输入文本"
        placeholder="输入文本"
        clearable
      />
      <CsdnSwitch value={truncate} onValueChange={setTruncate} activeText="单行省略" />
    </>
  );
}
