import { useState } from "react";
import { CvAffix, CvButton, CvInputNumber } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [offset, setOffset] = useState(6);
  return (
    <>
      <div style={{ height: "184px", width: "100%", overflow: "auto" }}>
        <p style={{ padding: "20px" }}>向下滚动以查看固定效果</p>
        <CvAffix offset={offset}>
          <CvButton type="primary">固定操作</CvButton>
        </CvAffix>
        <div style={{ height: "480px", background: "linear-gradient(transparent,#9bbefe)" }} />
      </div>
      <label>
        顶部偏移
        <CvInputNumber value={offset} onValueChange={setOffset} min="0" max="100" />
      </label>
    </>
  );
}
