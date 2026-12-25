import { useState } from "react";
import { CvSpace, CvStatistic, CvInputNumber, CvSlider } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [visits, setVisits] = useState(12580);
  const [percent, setPercent] = useState(92.38);
  return (
    <>
      <CvSpace size="36" wrap>
        <CvStatistic title="今日访问" value={visits} />
        <CvStatistic title="完成率" value={percent} precision="2" suffix="%" />
      </CvSpace>
      <label>
        访问量
        <CvInputNumber value={visits} onValueChange={setVisits} min="0" max="999999" />
      </label>
      <CvSlider value={percent} onValueChange={setPercent} label="完成率" step="0.01" />
    </>
  );
}
