import { useState } from "react";
import { CvAvatar, CvSegmented } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [shape, setShape] = useState("circle");
  return (
    <>
      <CvAvatar shape={shape} size="large" src="/landscape.svg" alt="山景" />
      <CvAvatar shape="square">林</CvAvatar>
      <CvAvatar shape={shape} size="small">
        许
      </CvAvatar>
      <CvSegmented value={shape} onValueChange={setShape} options={["circle", "square"]} />
    </>
  );
}
