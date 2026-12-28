import { useState } from "react";
import { CsdnColorPickerPanel } from "csdn-ui/react";

const colors = ["#6554c0", "#db5e6b", "#447df5"];

export default function Demo() {
  const [color, setColor] = useState("#6554c0");
  return (
    <>
      <CsdnColorPickerPanel value={color} onValueChange={setColor} predefine={colors} />
      <output>
        颜色 <b>{String(color)}</b>
      </output>
    </>
  );
}
