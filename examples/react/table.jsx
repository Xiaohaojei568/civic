import { useState } from "react";
import { CvTable, CvTableColumn } from "civicui/react";
import "civicui/style.css";

const rows = [
  { name: "林澄", team: "设计", count: 9 },
  { name: "许安", team: "研发", count: 12 },
  { name: "陈可", team: "运营", count: 5 },
];

export default function Demo() {
  const [selected, setSelected] = useState([]);
  return (
    <>
      <CvTable value={selected} onValueChange={setSelected} data={rows} border stripe>
        <CvTableColumn type="selection" width="56" />
        <CvTableColumn prop="name" label="成员" />
        <CvTableColumn prop="team" label="部门" />
        <CvTableColumn prop="count" label="任务数" sortable />
      </CvTable>
      <output>
        已选 <span>{String(selected.length)}</span>人
      </output>
    </>
  );
}
