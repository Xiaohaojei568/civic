import { useState } from "react";
import { CsdnDivider, CsdnSegmented } from "csdn-ui/react";

export default function Demo() {
  const [position, setPosition] = useState("left");
  return (
    <>
      <CsdnDivider contentPosition={position}>项目成员</CsdnDivider>
      <span>林澄</span>
      <CsdnDivider direction="vertical" />
      <span>陈可</span>
      <CsdnDivider borderStyle="dashed" />
      <CsdnSegmented
        value={position}
        onValueChange={setPosition}
        options={["left", "center", "right"]}
      />
    </>
  );
}
