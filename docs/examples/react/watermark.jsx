import { useState } from "react";
import { CsdnWatermark, CsdnInput, CsdnInputNumber } from "csdn-ui/react";

export default function Demo() {
  const [text, setText] = useState("CSDN UI · 预览");
  const [angle, setAngle] = useState(-18);
  return (
    <>
      <CsdnWatermark content={text} rotate={angle} gap={[50, 40]}>
        <div style={{ height: "220px", background: "var(--csdn-fill-color-light)", padding: "24px" }}>
          产品设计稿
        </div>
      </CsdnWatermark>
      <CsdnInput
        value={text}
        onValueChange={setText}
        label="水印内容"
        placeholder="水印内容"
        clearable
      />
      <label>
        角度
        <CsdnInputNumber value={angle} onValueChange={setAngle} min="-90" max="90" />
      </label>
    </>
  );
}
