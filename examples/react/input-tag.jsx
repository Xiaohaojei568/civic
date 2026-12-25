import { useState } from "react";
import { CvInputTag } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [selected, setSelected] = useState(["Civic UI", "设计"]);
  return (
    <>
      <CvInputTag value={selected} onValueChange={setSelected} max="6" placeholder="输入后按回车" />
      <output>
        当前值 <b>{String(selected)}</b>
      </output>
    </>
  );
}
