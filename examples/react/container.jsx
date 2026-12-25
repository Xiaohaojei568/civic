import { useState } from "react";
import { CvContainer, CvHeader, CvAside, CvMain, CvSegmented } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [direction, setDirection] = useState("vertical");
  const [width, setWidth] = useState("28%");
  return (
    <>
      <CvContainer direction={direction}>
        <CvHeader style={{ background: "#dbe9ff", lineHeight: "60px", color: "#214375" }}>
          工作台
        </CvHeader>
        <CvContainer>
          <CvAside
            width={width}
            style={{ background: "#edf4ff", padding: "20px", color: "#214375" }}
          >
            菜单
          </CvAside>
          <CvMain style={{ height: "140px", background: "var(--cv-fill-color-light)" }}>
            内容面板
          </CvMain>
        </CvContainer>
      </CvContainer>
      <CvSegmented
        value={direction}
        onValueChange={setDirection}
        options={["vertical", "horizontal"]}
      />
      <CvSegmented value={width} onValueChange={setWidth} options={["28%", "45%"]} />
    </>
  );
}
