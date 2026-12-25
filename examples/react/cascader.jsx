import { useState } from "react";
import { CvCascader } from "civicui/react";
import "civicui/style.css";

const items = [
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
  const [path, setPath] = useState([]);
  return (
    <>
      <CvCascader value={path} onValueChange={setPath} options={items} filterable clearable />
      <output>
        路径 <span>{String(path)}</span>
      </output>
    </>
  );
}
