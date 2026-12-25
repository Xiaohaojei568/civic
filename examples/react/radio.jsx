import { useState } from "react";
import { CvRadioGroup, CvRadio } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [selected, setSelected] = useState("month");
  return (
    <>
      <CvRadioGroup value={selected} onValueChange={setSelected}>
        <CvRadio value="week">本周</CvRadio>
        <CvRadio value="month">本月</CvRadio>
        <CvRadio value="year">今年</CvRadio>
      </CvRadioGroup>
      <output>
        当前值 <b>{String(selected)}</b>
      </output>
    </>
  );
}
