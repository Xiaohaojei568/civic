import { useState } from "react";
import { CsdnCalendar } from "csdn-ui/react";

export default function Demo() {
  const [selected, setSelected] = useState("2026-05-08");
  return (
    <>
      <CsdnCalendar value={selected} onValueChange={setSelected}>
        <small slot="2026-05-08" style={{ display: "block" }}>
          评审
        </small>
        <small slot="2026-05-15" style={{ display: "block" }}>
          发布
        </small>
      </CsdnCalendar>
      <output>
        当前值 <b>{String(selected)}</b>
      </output>
    </>
  );
}
