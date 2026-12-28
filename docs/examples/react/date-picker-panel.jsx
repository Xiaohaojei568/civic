import { useState } from "react";
import { CsdnDatePickerPanel } from "csdn-ui/react";

export default function Demo() {
  const [date, setDate] = useState("");
  return (
    <>
      <CsdnDatePickerPanel value={date} onValueChange={setDate} />
      <output>{String(date)}</output>
    </>
  );
}
