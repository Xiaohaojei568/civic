import { useState } from "react";
import { CsdnSpace, CsdnStatistic, CsdnInputNumber, CsdnSlider } from "csdn-ui/react";

export default function Demo() {
  const [visits, setVisits] = useState(12580);
  const [percent, setPercent] = useState(92.38);
  return (
    <>
      <CsdnSpace size="36" wrap>
        <CsdnStatistic title="今日访问" value={visits} />
        <CsdnStatistic title="完成率" value={percent} precision="2" suffix="%" />
      </CsdnSpace>
      <label>
        访问量
        <CsdnInputNumber value={visits} onValueChange={setVisits} min="0" max="999999" />
      </label>
      <CsdnSlider value={percent} onValueChange={setPercent} label="完成率" step="0.01" />
    </>
  );
}
