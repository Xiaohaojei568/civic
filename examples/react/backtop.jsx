import { useState } from "react";
import { CvBacktop, CvInputNumber } from "civicui/react";
import "civicui/style.css";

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
      <CvBacktop right={right} target="#fw-scroll" visibilityHeight="60" />
      <label>
        按钮距右侧
        <CvInputNumber value={right} onValueChange={setRight} min="10" max="160" />
      </label>
    </>
  );
}
