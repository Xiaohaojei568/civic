import { useState } from "react";
import { CsdnSlider } from "csdn-ui/react";

export default function Demo() {
  const [value, setValue] = useState(35);
  const [range, setRange] = useState([20, 75]);
  return (
    <>
      <CsdnSlider value={value} onValueChange={setValue} step="5" showInput />
      <CsdnSlider range value={range} onValueChange={setRange} />
      <output>
        区间 <b>{String(range)}</b>
      </output>
    </>
  );
}
