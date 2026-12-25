import { useState } from "react";
import { CvCalendar } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [selected, setSelected] = useState("2026-05-08");
  return (
    <>
      <CvCalendar value={selected} onValueChange={setSelected}>
        <small slot="2026-05-08" style={{ display: "block" }}>
          评审
        </small>
        <small slot="2026-05-15" style={{ display: "block" }}>
          发布
        </small>
      </CvCalendar>
      <output>
        当前值 <b>{String(selected)}</b>
      </output>
    </>
  );
}
