import { useState } from "react";
import { CsdnAvatar, CsdnSegmented } from "csdn-ui/react";

export default function Demo() {
  const [shape, setShape] = useState("circle");
  return (
    <>
      <CsdnAvatar shape={shape} size="large" src="/landscape.svg" alt="山景" />
      <CsdnAvatar shape="square">林</CsdnAvatar>
      <CsdnAvatar shape={shape} size="small">
        许
      </CsdnAvatar>
      <CsdnSegmented value={shape} onValueChange={setShape} options={["circle", "square"]} />
    </>
  );
}
