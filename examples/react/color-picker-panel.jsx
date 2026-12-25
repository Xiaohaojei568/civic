import { useState } from "react";
import { CvColorPickerPanel } from "civicui/react";
import "civicui/style.css";

const colors = ["#6554c0", "#db5e6b", "#447df5"];

export default function Demo() {
  const [color, setColor] = useState("#6554c0");
  return (
    <>
      <CvColorPickerPanel value={color} onValueChange={setColor} predefine={colors} />
      <output>
        颜色 <b>{String(color)}</b>
      </output>
    </>
  );
}
