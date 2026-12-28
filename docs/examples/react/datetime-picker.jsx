import { useState } from "react";
import { CsdnDatetimePicker } from "csdn-ui/react";

export default function Demo() {
  const [selected, setSelected] = useState("2026-05-12T09:30");
  return (
    <>
      <CsdnDatetimePicker value={selected} onValueChange={setSelected} clearable />
      <output>
        当前值 <b>{String(selected)}</b>
      </output>
    </>
  );
}
