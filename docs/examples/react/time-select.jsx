import { useState } from "react";
import { CsdnTimeSelect } from "csdn-ui/react";

export default function Demo() {
  const [selected, setSelected] = useState("09:00");
  return (
    <>
      <CsdnTimeSelect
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
