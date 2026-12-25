import { useState } from "react";
import { CvSegmented } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [selected, setSelected] = useState("本周");
  return (
    <>
      <CvSegmented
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
