import { useState } from "react";
import { CvSwitch, CvSkeleton, CvCard } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [busy, setBusy] = useState(true);
  return (
    <>
      <CvSwitch value={busy} onValueChange={setBusy} activeText="加载中" />
      <CvSkeleton loading={busy} rows="3" animated>
        <CvCard header="项目周报">已完成本周任务。</CvCard>
      </CvSkeleton>
    </>
  );
}
