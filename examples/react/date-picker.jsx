import { useState } from "react";
import { CvDatePicker } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [date, setDate] = useState("2026-05-01");
  const [period, setPeriod] = useState(["2026-05-01", "2026-05-07"]);
  return (
    <>
      <CvDatePicker clearable value={date} onValueChange={setDate} />
      <CvDatePicker type="daterange" value={period} onValueChange={setPeriod} />
      <output>
        日期 <b>{String(date)}</b>
      </output>
      <output>
        区间 <b>{String(period)}</b>
      </output>
    </>
  );
}
