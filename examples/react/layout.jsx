import { useState } from "react";
import { CvRow, CvCol, CvBorder, CvInputNumber } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [gap, setGap] = useState(16);
  return (
    <>
      <CvRow gutter={gap}>
        <CvCol span="8">
          <CvBorder>8 栏</CvBorder>
        </CvCol>
        <CvCol span="16">
          <CvBorder>16 栏</CvBorder>
        </CvCol>
      </CvRow>
      <CvRow gutter={gap}>
        <CvCol span="12" offset="6">
          <CvBorder>居中 12 栏</CvBorder>
        </CvCol>
      </CvRow>
      <label>
        列间距
        <CvInputNumber value={gap} onValueChange={setGap} min="0" max="40" />
      </label>
    </>
  );
}
