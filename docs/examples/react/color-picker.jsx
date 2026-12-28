import { useState } from "react";
import { CsdnColorPicker, CsdnButton } from "csdn-ui/react";

export default function Demo() {
  const [color, setColor] = useState("#5974e6");
  return (
    <>
      <CsdnColorPicker value={color} onValueChange={setColor} />
      <CsdnButton color={color}>颜色预览</CsdnButton>
      <output>
        颜色 <b>{String(color)}</b>
      </output>
    </>
  );
}
