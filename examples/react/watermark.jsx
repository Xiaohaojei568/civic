import { useState } from "react";
import { CvWatermark, CvInput, CvInputNumber } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [text, setText] = useState("Civic UI · 预览");
  const [angle, setAngle] = useState(-18);
  return (
    <>
      <CvWatermark content={text} rotate={angle} gap={[50, 40]}>
        <div style={{ height: "220px", background: "var(--cv-fill-color-light)", padding: "24px" }}>
          产品设计稿
        </div>
      </CvWatermark>
      <CvInput
        value={text}
        onValueChange={setText}
        label="水印内容"
        placeholder="水印内容"
        clearable
      />
      <label>
        角度
        <CvInputNumber value={angle} onValueChange={setAngle} min="-90" max="90" />
      </label>
    </>
  );
}
