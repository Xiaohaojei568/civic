import { useState } from "react";
import { CsdnDatePicker } from "csdn-ui/react";

export default function Demo() {
  const [date, setDate] = useState("2026-05-01");
  const [period, setPeriod] = useState(["2026-05-01", "2026-05-07"]);
  return (
    <>
      <CsdnDatePicker clearable value={date} onValueChange={setDate} />
      <CsdnDatePicker type="daterange" value={period} onValueChange={setPeriod} />
      <output>
        日期 <b>{String(date)}</b>
      </output>
      <output>
        区间 <b>{String(period)}</b>
      </output>
    </>
  );
}
