import { useState } from "react";
import { CvDatePickerPanel } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [date, setDate] = useState("");
  return (
    <>
      <CvDatePickerPanel value={date} onValueChange={setDate} />
      <output>{String(date)}</output>
    </>
  );
}
