import { useState } from "react";
import { CsdnRate } from "csdn-ui/react";

export default function Demo() {
  const [rating, setRating] = useState(3.5);
  return (
    <>
      <CsdnRate value={rating} onValueChange={setRating} allowHalf showScore clearable />
      <CsdnRate value={rating} disabled />
      <output>
        评分 <b>{String(rating)}</b>
      </output>
    </>
  );
}
