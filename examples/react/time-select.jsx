import { useState } from "react";
import { CvTimeSelect } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [selected, setSelected] = useState("09:00");
  return (
    <>
      <CvTimeSelect
        start="08:30"
        step="00:15"
        end="11:30"
        value={selected}
        onValueChange={setSelected}
      />
      <output>
        当前值 <b>{String(selected)}</b>
      </output>
    </>
  );
}
