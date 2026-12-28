import { useState } from "react";
import { CsdnRadioGroup, CsdnRadio } from "csdn-ui/react";

export default function Demo() {
  const [selected, setSelected] = useState("month");
  return (
    <>
      <CsdnRadioGroup value={selected} onValueChange={setSelected}>
        <CsdnRadio value="week">本周</CsdnRadio>
        <CsdnRadio value="month">本月</CsdnRadio>
        <CsdnRadio value="year">今年</CsdnRadio>
      </CsdnRadioGroup>
      <output>
        当前值 <b>{String(selected)}</b>
      </output>
    </>
  );
}
