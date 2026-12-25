import { useState } from "react";
import { CvInputNumber } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [qty, setQty] = useState(3);
  const [price, setPrice] = useState(1.5);
  return (
    <>
      <CvInputNumber min="1" max="10" value={qty} onValueChange={setQty} />
      <CvInputNumber value={price} onValueChange={setPrice} step="0.25" precision="2" />
      <output>
        数量 <b>{String(qty)}</b>
      </output>
      <output>
        单价 <b>{String(price)}</b>
      </output>
    </>
  );
}
