import { useState } from "react";
import { CvIcon, CvInputNumber, CvColorPicker } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [size, setSize] = useState(24);
  const [color, setColor] = useState("#5754d9");
  return (
    <>
      <CvIcon name="search" size={size} color={color} />
      <CvIcon name="plus" size={size} color={color} />
      <CvIcon name="check" size={size} color={color} />
      <CvIcon name="edit" size={size} color={color} />
      <CvIcon name="delete" size={size} color={color} />
      <CvIcon name="download" size={size} color={color} />
      <CvIcon name="upload" size={size} color={color} />
      <CvIcon name="arrow-right" size={size} color={color} />
      <label>
        尺寸
        <CvInputNumber value={size} onValueChange={setSize} min="12" max="48" />
      </label>
      <CvColorPicker value={color} onValueChange={setColor} />
    </>
  );
}
