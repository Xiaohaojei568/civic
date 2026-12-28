import { useState } from "react";
import { CsdnAffix, CsdnButton, CsdnInputNumber } from "csdn-ui/react";

export default function Demo() {
  const [offset, setOffset] = useState(6);
  return (
    <>
      <div style={{ height: "184px", width: "100%", overflow: "auto" }}>
        <p style={{ padding: "20px" }}>向下滚动以查看固定效果</p>
        <CsdnAffix offset={offset}>
          <CsdnButton type="primary">固定操作</CsdnButton>
        </CsdnAffix>
        <div style={{ height: "480px", background: "linear-gradient(transparent,#9bbefe)" }} />
      </div>
      <label>
        顶部偏移
        <CsdnInputNumber value={offset} onValueChange={setOffset} min="0" max="100" />
      </label>
    </>
  );
}
