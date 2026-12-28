import { useState } from "react";
import { CsdnTransfer } from "csdn-ui/react";

const members = ["林澄", "陈可", "许安", "张明"].map((label, i) => ({
  key: i + 1,
  label,
}));

export default function Demo() {
  const [selected, setSelected] = useState([2]);
  return (
    <>
      <CsdnTransfer data={members} value={selected} onValueChange={setSelected} />
      <output>
        成员编号 <b>{String(selected)}</b>
      </output>
    </>
  );
}
