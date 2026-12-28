import { useState } from "react";
import { CsdnInputNumber, CsdnButton } from "csdn-ui/react";

export default function Demo() {
  const [qty, setQty] = useState(3);
  return (
    <>
      <CsdnInputNumber value={qty} min={0} onValueChange={setQty} />
      <CsdnButton type="primary" onClick={() => setQty(qty + 1)}>
        增加
      </CsdnButton>
      <output>数量 {qty}</output>
    </>
  );
}
