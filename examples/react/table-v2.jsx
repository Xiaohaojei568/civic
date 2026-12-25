import { useState } from "react";
import { CvTableV2 } from "civicui/react";
import "civicui/style.css";

const columns = [
  { type: "selection", width: 50 },
  { dataKey: "id", title: "序号", width: 90 },
  { dataKey: "name", title: "名称" },
  { dataKey: "status", title: "状态" },
];
const rows = Array.from({ length: 10000 }, (_, i) => ({
  id: i + 1,
  name: "项目 " + (i + 1),
  status: i % 2 ? "已完成" : "进行中",
}));

export default function Demo() {
  const [selected, setSelected] = useState([]);
  return (
    <>
      <CvTableV2
        value={selected}
        onValueChange={setSelected}
        data={rows}
        columns={columns}
        height="300"
        rowHeight="40"
      />
      <output>
        已选行数 <b>{String(selected.length)}</b>
      </output>
    </>
  );
}
