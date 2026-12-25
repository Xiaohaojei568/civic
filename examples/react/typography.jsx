import { useState } from "react";
import { CvTypography, CvInputNumber } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [size, setSize] = useState(26);
  return (
    <>
      <div>
        <CvTypography size={size} weight="700">
          页面标题
        </CvTypography>
        <br />
        <CvTypography size="18" weight="600">
          小节标题
        </CvTypography>
        <br />
        <CvTypography size="14" lineHeight="2">
          清晰的字号与行距让长段落更易阅读。
        </CvTypography>
      </div>
      <label>
        标题字号
        <CvInputNumber value={size} onValueChange={setSize} min="16" max="48" />
      </label>
    </>
  );
}
