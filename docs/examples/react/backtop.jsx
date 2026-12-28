import { useState } from "react";
import { CsdnBacktop, CsdnInputNumber } from "csdn-ui/react";

export default function Demo() {
  const [right, setRight] = useState(40);
  return (
    <>
      <div id="fw-scroll" style={{ height: "180px", overflow: "auto", width: "100%" }}>
        <p style={{ height: "560px", background: "linear-gradient(transparent,#9bbefe)" }}>
          在此区域向下滚动
        </p>
        到底了
      </div>
      <CsdnBacktop right={right} target="#fw-scroll" visibilityHeight="60" />
      <label>
        按钮距右侧
        <CsdnInputNumber value={right} onValueChange={setRight} min="10" max="160" />
      </label>
    </>
  );
}
