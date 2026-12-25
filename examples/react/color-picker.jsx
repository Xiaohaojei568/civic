import { useState } from "react";
import { CvColorPicker, CvButton } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [color, setColor] = useState("#5974e6");
  return (
    <>
      <CvColorPicker value={color} onValueChange={setColor} />
      <CvButton color={color}>颜色预览</CvButton>
      <output>
        颜色 <b>{String(color)}</b>
      </output>
    </>
  );
}
