import { useState } from "react";
import { CsdnSwitch, CsdnLoading, CsdnCard } from "csdn-ui/react";

export default function Demo() {
  const [busy, setBusy] = useState(true);
  return (
    <>
      <CsdnSwitch activeText="显示加载层" value={busy} onValueChange={setBusy} />
      <CsdnLoading value={busy} onValueChange={setBusy} text="正在读取…">
        <CsdnCard>
          <div style={{ height: "105px" }}>内容已就绪</div>
        </CsdnCard>
      </CsdnLoading>
    </>
  );
}
