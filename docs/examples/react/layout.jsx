import { useState } from "react";
import { CsdnRow, CsdnCol, CsdnBorder, CsdnInputNumber } from "csdn-ui/react";

export default function Demo() {
  const [gap, setGap] = useState(16);
  return (
    <>
      <CsdnRow gutter={gap}>
        <CsdnCol span="8">
          <CsdnBorder>8 栏</CsdnBorder>
        </CsdnCol>
        <CsdnCol span="16">
          <CsdnBorder>16 栏</CsdnBorder>
        </CsdnCol>
      </CsdnRow>
      <CsdnRow gutter={gap}>
        <CsdnCol span="12" offset="6">
          <CsdnBorder>居中 12 栏</CsdnBorder>
        </CsdnCol>
      </CsdnRow>
      <label>
        列间距
        <CsdnInputNumber value={gap} onValueChange={setGap} min="0" max="40" />
      </label>
    </>
  );
}
