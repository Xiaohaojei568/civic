import { useState } from "react";
import { CsdnIcon, CsdnInputNumber, CsdnColorPicker } from "csdn-ui/react";

export default function Demo() {
  const [size, setSize] = useState(24);
  const [color, setColor] = useState("#5754d9");
  return (
    <>
      <CsdnIcon name="search" size={size} color={color} />
      <CsdnIcon name="plus" size={size} color={color} />
      <CsdnIcon name="check" size={size} color={color} />
      <CsdnIcon name="edit" size={size} color={color} />
      <CsdnIcon name="delete" size={size} color={color} />
      <CsdnIcon name="download" size={size} color={color} />
      <CsdnIcon name="upload" size={size} color={color} />
      <CsdnIcon name="arrow-right" size={size} color={color} />
      <label>
        尺寸
        <CsdnInputNumber value={size} onValueChange={setSize} min="12" max="48" />
      </label>
      <CsdnColorPicker value={color} onValueChange={setColor} />
    </>
  );
}
