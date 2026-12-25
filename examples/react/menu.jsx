import { useState } from "react";
import { CvMenu, CvMenuItem } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [current, setCurrent] = useState("overview");
  return (
    <>
      <CvMenu mode="horizontal" value={current} onValueChange={setCurrent}>
        <CvMenuItem index="overview">概览</CvMenuItem>
        <CvMenuItem index="tasks">任务</CvMenuItem>
        <CvMenuItem index="members">成员</CvMenuItem>
      </CvMenu>
      <output>
        当前栏目 <b>{String(current)}</b>
      </output>
    </>
  );
}
