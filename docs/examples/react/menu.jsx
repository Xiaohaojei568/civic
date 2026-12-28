import { useState } from "react";
import { CsdnMenu, CsdnMenuItem } from "csdn-ui/react";

export default function Demo() {
  const [current, setCurrent] = useState("overview");
  return (
    <>
      <CsdnMenu mode="horizontal" value={current} onValueChange={setCurrent}>
        <CsdnMenuItem index="overview">概览</CsdnMenuItem>
        <CsdnMenuItem index="tasks">任务</CsdnMenuItem>
        <CsdnMenuItem index="members">成员</CsdnMenuItem>
      </CsdnMenu>
      <output>
        当前栏目 <b>{String(current)}</b>
      </output>
    </>
  );
}
