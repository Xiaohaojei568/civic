import { useState } from "react";
import { CsdnInputTag } from "csdn-ui/react";

export default function Demo() {
  const [selected, setSelected] = useState(["CSDN UI", "设计"]);
  return (
    <>
      <CsdnInputTag value={selected} onValueChange={setSelected} max="6" placeholder="输入后按回车" />
      <output>
        当前值 <b>{String(selected)}</b>
      </output>
    </>
  );
}
