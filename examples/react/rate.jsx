import { useState } from "react";
import { CvRate } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [rating, setRating] = useState(3.5);
  return (
    <>
      <CvRate value={rating} onValueChange={setRating} allowHalf showScore clearable />
      <CvRate value={rating} disabled />
      <output>
        评分 <b>{String(rating)}</b>
      </output>
    </>
  );
}
