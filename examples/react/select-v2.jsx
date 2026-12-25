import { useState } from "react";
import { CvSelectV2 } from "civicui/react";
import "civicui/style.css";

const items = Array.from({ length: 10000 }, (_, i) => ({
  label: "选项 " + (i + 1),
  value: i + 1,
}));

export default function Demo() {
  const [selected, setSelected] = useState("");
  return (
    <>
      <CvSelectV2
        value={selected}
        onValueChange={setSelected}
        options={items}
        filterable
        clearable
        placeholder="搜索编号"
      />
      <output>
        编号 <b>{String(selected)}</b>
      </output>
    </>
  );
}
