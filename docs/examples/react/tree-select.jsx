import { useState } from "react";
import { CsdnTreeSelect } from "csdn-ui/react";

const departments = [
  {
    id: 1,
    label: "产品组",
    children: [
      { id: 11, label: "体验设计" },
      { id: 12, label: "研发" },
    ],
  },
  {
    id: 2,
    label: "运营组",
    children: [
      { id: 21, label: "内容运营" },
      { id: 22, label: "用户研究" },
    ],
  },
];

export default function Demo() {
  const [id, setId] = useState("");
  return (
    <>
      <CsdnTreeSelect filterable clearable data={departments} value={id} onValueChange={setId} />
      <output>
        部门编号 <b>{String(id)}</b>
      </output>
    </>
  );
}
