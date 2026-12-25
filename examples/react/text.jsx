import { useState } from "react";
import { CvText, CvInput, CvSwitch } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [title, setTitle] = useState("常规文本");
  const [truncate, setTruncate] = useState(true);
  return (
    <>
      <CvText>{String(title)}</CvText>
      <CvText type="primary" size="large">
        主要文本
      </CvText>
      <CvText type="danger">错误提示</CvText>
      <CvText truncated={truncate} style={{ width: "140px" }}>
        过长的单行文字会在这里自动省略
      </CvText>
      <CvInput
        value={title}
        onValueChange={setTitle}
        label="输入文本"
        placeholder="输入文本"
        clearable
      />
      <CvSwitch value={truncate} onValueChange={setTruncate} activeText="单行省略" />
    </>
  );
}
