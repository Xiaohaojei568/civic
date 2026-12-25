import { useState } from "react";
import { CvSwitch, CvLoading, CvCard } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [busy, setBusy] = useState(true);
  return (
    <>
      <CvSwitch activeText="显示加载层" value={busy} onValueChange={setBusy} />
      <CvLoading value={busy} onValueChange={setBusy} text="正在读取…">
        <CvCard>
          <div style={{ height: "105px" }}>内容已就绪</div>
        </CvCard>
      </CvLoading>
    </>
  );
}
