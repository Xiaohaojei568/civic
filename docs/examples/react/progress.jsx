import { useState } from "react";
import { CsdnProgress, CsdnSlider } from "csdn-ui/react";

export default function Demo() {
  const [amount, setAmount] = useState(65);
  return (
    <>
      <CsdnProgress percentage={amount} striped strokeWidth="14" />
      <CsdnProgress percentage={amount} type="circle" status="success" />
      <CsdnProgress percentage={amount} type="dashboard" status="warning" />
      <CsdnSlider value={amount} onValueChange={setAmount} label="完成比例" />
    </>
  );
}
