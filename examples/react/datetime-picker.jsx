import { useState } from "react";
import { CvDatetimePicker } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [selected, setSelected] = useState("2026-05-12T09:30");
  return (
    <>
      <CvDatetimePicker value={selected} onValueChange={setSelected} clearable />
      <output>
        当前值 <b>{String(selected)}</b>
      </output>
    </>
  );
}
