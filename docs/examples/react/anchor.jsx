import { useState } from "react";
import { CsdnAnchor, CsdnAnchorLink } from "csdn-ui/react";

export default function Demo() {
  const [href, setHref] = useState("#fw-part-a");
  return (
    <>
      <CsdnAnchor value={href} onValueChange={setHref} direction="horizontal">
        <CsdnAnchorLink href="#fw-part-a" title="概览" />
        <CsdnAnchorLink href="#fw-part-b" title="使用方式" />
      </CsdnAnchor>
      <div style={{ width: "100%", height: "160px", overflow: "auto" }}>
        <div
          style={{ height: "170px", padding: "20px", background: "var(--csdn-fill-color-light)" }}
          id="fw-part-a"
        >
          第一节 · 概览
        </div>
        <div style={{ height: "170px", padding: "20px" }} id="fw-part-b">
          第二节 · 使用方式
        </div>
      </div>
      <output>
        当前锚点 <b>{String(href)}</b>
      </output>
    </>
  );
}
