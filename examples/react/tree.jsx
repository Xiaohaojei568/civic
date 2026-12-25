import { useState, useRef } from "react";
import { CvInput, CvTree } from "civicui/react";
import "civicui/style.css";

const nodes = [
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
  const [keys, setKeys] = useState([]);
  const [search, setSearch] = useState("");
  const tree = useRef(null);
  return (
    <>
      <CvInput
        onInput={(e) => tree.current.filter(e.detail)}
        value={search}
        onValueChange={setSearch}
        placeholder="输入部门名称"
        clearable
      />
      <CvTree
        ref={tree}
        data={nodes}
        value={keys}
        onValueChange={setKeys}
        showCheckbox
        defaultExpandAll
      />
      <output>
        勾选编号 <b>{String(keys)}</b>
      </output>
    </>
  );
}
