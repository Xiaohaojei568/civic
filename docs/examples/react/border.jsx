import { useState } from "react";
import { CsdnBorder, CsdnSegmented, CsdnColorPicker } from "csdn-ui/react";

export default function Demo() {
  const [style, setStyle] = useState("solid");
  const [tone, setTone] = useState("#5754d9");
  return (
    <>
      <CsdnBorder type={style} color={tone}>
        {String(style)}
      </CsdnBorder>
      <CsdnBorder type="dashed" color="var(--csdn-color-primary)">
        虚线
      </CsdnBorder>
      <CsdnBorder type="dotted" width="2px" radius="14px">
        点线
      </CsdnBorder>
      <CsdnSegmented value={style} onValueChange={setStyle} options={["solid", "dashed", "dotted"]} />
      <CsdnColorPicker value={tone} onValueChange={setTone} />
    </>
  );
}
