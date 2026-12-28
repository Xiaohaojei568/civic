import { useState } from "react";
import { CsdnSegmented } from "csdn-ui/react";

export default function Demo() {
  const [selected, setSelected] = useState("本周");
  return (
    <>
      <CsdnSegmented
        value={selected}
        onValueChange={setSelected}
        options={["今天", "本周", "本月", "全年"]}
      />
      <output>
        当前值 <b>{String(selected)}</b>
      </output>
    </>
  );
}
