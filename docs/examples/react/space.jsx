import { useState } from "react";
import { CsdnSpace, CsdnButton, CsdnTag, CsdnInputNumber } from "csdn-ui/react";

export default function Demo() {
  const [gap, setGap] = useState(18);
  return (
    <>
      <CsdnSpace size={gap} wrap>
        <CsdnButton>上一步</CsdnButton>
        <CsdnButton type="primary">下一步</CsdnButton>
      </CsdnSpace>
      <CsdnSpace direction="vertical" size="small">
        <CsdnTag>未读</CsdnTag>
        <CsdnTag type="success">完成</CsdnTag>
      </CsdnSpace>
      <label>
        间距
        <CsdnInputNumber value={gap} onValueChange={setGap} min="0" max="48" />
      </label>
    </>
  );
}
