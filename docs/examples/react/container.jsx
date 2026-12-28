import { useState } from "react";
import { CsdnContainer, CsdnHeader, CsdnAside, CsdnMain, CsdnSegmented } from "csdn-ui/react";

export default function Demo() {
  const [direction, setDirection] = useState("vertical");
  const [width, setWidth] = useState("28%");
  return (
    <>
      <CsdnContainer direction={direction}>
        <CsdnHeader style={{ background: "#dbe9ff", lineHeight: "60px", color: "#214375" }}>
          工作台
        </CsdnHeader>
        <CsdnContainer>
          <CsdnAside
            width={width}
            style={{ background: "#edf4ff", padding: "20px", color: "#214375" }}
          >
            菜单
          </CsdnAside>
          <CsdnMain style={{ height: "140px", background: "var(--csdn-fill-color-light)" }}>
            内容面板
          </CsdnMain>
        </CsdnContainer>
      </CsdnContainer>
      <CsdnSegmented
        value={direction}
        onValueChange={setDirection}
        options={["vertical", "horizontal"]}
      />
      <CsdnSegmented value={width} onValueChange={setWidth} options={["28%", "45%"]} />
    </>
  );
}
