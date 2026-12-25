import { useState } from "react";
import { CvDivider, CvSegmented } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [position, setPosition] = useState("left");
  return (
    <>
      <CvDivider contentPosition={position}>项目成员</CvDivider>
      <span>林澄</span>
      <CvDivider direction="vertical" />
      <span>陈可</span>
      <CvDivider borderStyle="dashed" />
      <CvSegmented
        value={position}
        onValueChange={setPosition}
        options={["left", "center", "right"]}
      />
    </>
  );
}
