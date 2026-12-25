import { useState } from "react";
import { CvProgress, CvSlider } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [amount, setAmount] = useState(65);
  return (
    <>
      <CvProgress percentage={amount} striped strokeWidth="14" />
      <CvProgress percentage={amount} type="circle" status="success" />
      <CvProgress percentage={amount} type="dashboard" status="warning" />
      <CvSlider value={amount} onValueChange={setAmount} label="完成比例" />
    </>
  );
}
