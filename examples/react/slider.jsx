import { useState } from "react";
import { CvSlider } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [value, setValue] = useState(35);
  const [range, setRange] = useState([20, 75]);
  return (
    <>
      <CvSlider value={value} onValueChange={setValue} step="5" showInput />
      <CvSlider range value={range} onValueChange={setRange} />
      <output>
        区间 <b>{String(range)}</b>
      </output>
    </>
  );
}
