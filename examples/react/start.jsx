import { useState } from "react";
import { CvInputNumber, CvButton } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [qty, setQty] = useState(3);
  return (
    <>
      <CvInputNumber value={qty} min={0} onValueChange={setQty} />
      <CvButton type="primary" onClick={() => setQty(qty + 1)}>
        增加
      </CvButton>
      <output>数量 {qty}</output>
    </>
  );
}
