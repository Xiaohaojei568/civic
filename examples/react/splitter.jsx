import { useState } from "react";
import { CvSplitter, CvSplitterPanel } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [widths, setWidths] = useState(["32%", "68%"]);
  return (
    <>
      <CvSplitter value={widths} onValueChange={setWidths} height="145px">
        <CvSplitterPanel
          min="80"
          style={{ background: "var(--cv-fill-color-light)", padding: "18px" }}
        >
          文件
        </CvSplitterPanel>
        <CvSplitterPanel min="100" style={{ padding: "18px" }}>
          拖动中间的分隔条
        </CvSplitterPanel>
      </CvSplitter>
      <output>
        面板宽度 <b>{String(widths)}</b>
      </output>
    </>
  );
}
