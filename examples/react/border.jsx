import { useState } from "react";
import { CvBorder, CvSegmented, CvColorPicker } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [style, setStyle] = useState("solid");
  const [tone, setTone] = useState("#5754d9");
  return (
    <>
      <CvBorder type={style} color={tone}>
        {String(style)}
      </CvBorder>
      <CvBorder type="dashed" color="var(--cv-color-primary)">
        虚线
      </CvBorder>
      <CvBorder type="dotted" width="2px" radius="14px">
        点线
      </CvBorder>
      <CvSegmented value={style} onValueChange={setStyle} options={["solid", "dashed", "dotted"]} />
      <CvColorPicker value={tone} onValueChange={setTone} />
    </>
  );
}
