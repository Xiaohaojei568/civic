import { useState } from "react";
import { CvTimePicker } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [selected, setSelected] = useState(["09:30", "17:30"]);
  return (
    <>
      <CvTimePicker isRange value={selected} onValueChange={setSelected} />
      <output>
        当前值 <b>{String(selected)}</b>
      </output>
    </>
  );
}
