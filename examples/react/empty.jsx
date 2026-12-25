import { useState } from "react";
import { CvEmpty, CvLink, CvInput } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [hint, setHint] = useState("暂无收藏");
  return (
    <>
      <CvEmpty description={hint}>
        <CvLink href="/">前往组件目录</CvLink>
      </CvEmpty>
      <CvInput
        value={hint}
        onValueChange={setHint}
        label="空状态文案"
        placeholder="空状态文案"
        clearable
      />
    </>
  );
}
