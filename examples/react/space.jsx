import { useState } from "react";
import { CvSpace, CvButton, CvTag, CvInputNumber } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [gap, setGap] = useState(18);
  return (
    <>
      <CvSpace size={gap} wrap>
        <CvButton>上一步</CvButton>
        <CvButton type="primary">下一步</CvButton>
      </CvSpace>
      <CvSpace direction="vertical" size="small">
        <CvTag>未读</CvTag>
        <CvTag type="success">完成</CvTag>
      </CvSpace>
      <label>
        间距
        <CvInputNumber value={gap} onValueChange={setGap} min="0" max="48" />
      </label>
    </>
  );
}
