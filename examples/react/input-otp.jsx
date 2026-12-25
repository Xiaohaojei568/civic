import { useState } from "react";
import { CvInputOtp, CvSwitch } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [code, setCode] = useState("");
  const [mask, setMask] = useState(false);
  return (
    <>
      <CvInputOtp length="6" value={code} onValueChange={setCode} mask={mask} />
      <output>
        已输入 <span>{String(code.length)}</span>/ 6 位
      </output>
      <CvSwitch value={mask} onValueChange={setMask} activeText="隐藏数字" />
    </>
  );
}
