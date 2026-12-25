import { useState } from "react";
import { CvTreeV2 } from "civicui/react";
import "civicui/style.css";

const nodes = Array.from({ length: 100 }, (_, i) => ({
  id: i,
  label: "项目 " + (i + 1),
  children: Array.from({ length: 20 }, (_, j) => ({
    id: i + "-" + j,
    label: "任务 " + (j + 1),
  })),
}));

export default function Demo() {
  const [keys, setKeys] = useState([]);
  return (
    <>
      <CvTreeV2
        data={nodes}
        value={keys}
        onValueChange={setKeys}
        height="248"
        defaultExpandAll
        showCheckbox
      />
      <output>
        已勾选 <b>{String(keys.length)}</b>
      </output>
    </>
  );
}
