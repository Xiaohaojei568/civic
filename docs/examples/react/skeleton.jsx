import { useState } from "react";
import { CsdnSwitch, CsdnSkeleton, CsdnCard } from "csdn-ui/react";

export default function Demo() {
  const [busy, setBusy] = useState(true);
  return (
    <>
      <CsdnSwitch value={busy} onValueChange={setBusy} activeText="加载中" />
      <CsdnSkeleton loading={busy} rows="3" animated>
        <CsdnCard header="项目周报">已完成本周任务。</CsdnCard>
      </CsdnSkeleton>
    </>
  );
}
