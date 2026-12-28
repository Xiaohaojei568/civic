import { useState } from "react";
import { CsdnTypography, CsdnInputNumber } from "csdn-ui/react";

export default function Demo() {
  const [size, setSize] = useState(26);
  return (
    <>
      <div>
        <CsdnTypography size={size} weight="700">
          页面标题
        </CsdnTypography>
        <br />
        <CsdnTypography size="18" weight="600">
          小节标题
        </CsdnTypography>
        <br />
        <CsdnTypography size="14" lineHeight="2">
          清晰的字号与行距让长段落更易阅读。
        </CsdnTypography>
      </div>
      <label>
        标题字号
        <CsdnInputNumber value={size} onValueChange={setSize} min="16" max="48" />
      </label>
    </>
  );
}
