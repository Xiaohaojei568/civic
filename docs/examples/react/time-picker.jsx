import { useState } from "react";
import { CsdnTimePicker } from "csdn-ui/react";

export default function Demo() {
  const [selected, setSelected] = useState(["09:30", "17:30"]);
  return (
    <>
      <CsdnTimePicker isRange value={selected} onValueChange={setSelected} />
      <output>
        当前值 <b>{String(selected)}</b>
      </output>
    </>
  );
}
