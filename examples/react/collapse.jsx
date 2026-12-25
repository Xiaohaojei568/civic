import { useState } from "react";
import { CvCollapse, CvCollapseItem } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [selected, setSelected] = useState("one");
  return (
    <>
      <CvCollapse accordion value={selected} onValueChange={setSelected}>
        <CvCollapseItem name="one" title="如何使用组件？">
          在入口文件导入 src/main.ts 一次。
        </CvCollapseItem>
        <CvCollapseItem name="two" title="如何修改颜色？">
          在父容器覆盖 --cv-color-primary。
        </CvCollapseItem>
      </CvCollapse>
      <output>
        当前值 <b>{String(selected)}</b>
      </output>
    </>
  );
}
