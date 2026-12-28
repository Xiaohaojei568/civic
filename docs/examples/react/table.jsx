import { useState } from "react";
import { CsdnTable, CsdnTableColumn } from "csdn-ui/react";

const rows = [
  { name: "林澄", team: "设计", count: 9 },
  { name: "许安", team: "研发", count: 12 },
  { name: "陈可", team: "运营", count: 5 },
];

export default function Demo() {
  const [selected, setSelected] = useState([]);
  return (
    <>
      <CsdnTable value={selected} onValueChange={setSelected} data={rows} border stripe>
        <CsdnTableColumn type="selection" width="56" />
        <CsdnTableColumn prop="name" label="成员" />
        <CsdnTableColumn prop="team" label="部门" />
        <CsdnTableColumn prop="count" label="任务数" sortable />
      </CsdnTable>
      <output>
        已选 <span>{String(selected.length)}</span>人
      </output>
    </>
  );
}
