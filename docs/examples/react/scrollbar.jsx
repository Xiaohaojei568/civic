import { useState, useRef } from "react";
import { CsdnScrollbar, CsdnButton, CsdnSegmented } from "csdn-ui/react";

export default function Demo() {
  const [height, setHeight] = useState("120px");
  const scroller = useRef(null);
  return (
    <>
      <CsdnScrollbar ref={scroller} height={height}>
        <div
          style={{
            height: "360px",
            background: "linear-gradient(var(--csdn-fill-color-light),#9cc4ff)",
            padding: "16px",
          }}
        >
          滚动查看下方内容
        </div>
        已经到底了
      </CsdnScrollbar>
      <CsdnButton onClick={() => scroller.current.setScrollTop(400)}>滚到底部</CsdnButton>
      <CsdnSegmented value={height} onValueChange={setHeight} options={["120px", "200px"]} />
    </>
  );
}
