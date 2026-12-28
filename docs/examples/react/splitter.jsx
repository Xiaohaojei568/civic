import { useState } from "react";
import { CsdnSplitter, CsdnSplitterPanel } from "csdn-ui/react";

export default function Demo() {
  const [widths, setWidths] = useState(["32%", "68%"]);
  return (
    <>
      <CsdnSplitter value={widths} onValueChange={setWidths} height="145px">
        <CsdnSplitterPanel
          min="80"
          style={{ background: "var(--csdn-fill-color-light)", padding: "18px" }}
        >
          文件
        </CsdnSplitterPanel>
        <CsdnSplitterPanel min="100" style={{ padding: "18px" }}>
          拖动中间的分隔条
        </CsdnSplitterPanel>
      </CsdnSplitter>
      <output>
        面板宽度 <b>{String(widths)}</b>
      </output>
    </>
  );
}
