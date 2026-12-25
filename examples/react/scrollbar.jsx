import { useState, useRef } from "react";
import { CvScrollbar, CvButton, CvSegmented } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [height, setHeight] = useState("120px");
  const scroller = useRef(null);
  return (
    <>
      <CvScrollbar ref={scroller} height={height}>
        <div
          style={{
            height: "360px",
            background: "linear-gradient(var(--cv-fill-color-light),#9cc4ff)",
            padding: "16px",
          }}
        >
          滚动查看下方内容
        </div>
        已经到底了
      </CvScrollbar>
      <CvButton onClick={() => scroller.current.setScrollTop(400)}>滚到底部</CvButton>
      <CvSegmented value={height} onValueChange={setHeight} options={["120px", "200px"]} />
    </>
  );
}
