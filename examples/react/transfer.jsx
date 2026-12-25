import { useState } from "react";
import { CvTransfer } from "civicui/react";
import "civicui/style.css";

const members = ["林澄", "陈可", "许安", "张明"].map((label, i) => ({
  key: i + 1,
  label,
}));

export default function Demo() {
  const [selected, setSelected] = useState([2]);
  return (
    <>
      <CvTransfer data={members} value={selected} onValueChange={setSelected} />
      <output>
        成员编号 <b>{String(selected)}</b>
      </output>
    </>
  );
}
