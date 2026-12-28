import { useState } from "react";
import { CsdnCollapse, CsdnCollapseItem } from "csdn-ui/react";

export default function Demo() {
  const [selected, setSelected] = useState("one");
  return (
    <>
      <CsdnCollapse accordion value={selected} onValueChange={setSelected}>
        <CsdnCollapseItem name="one" title="如何使用组件？">
          在入口文件导入 src/main.ts 一次。
        </CsdnCollapseItem>
        <CsdnCollapseItem name="two" title="如何修改颜色？">
          在父容器覆盖 --csdn-color-primary。
        </CsdnCollapseItem>
      </CsdnCollapse>
      <output>
        当前值 <b>{String(selected)}</b>
      </output>
    </>
  );
}
