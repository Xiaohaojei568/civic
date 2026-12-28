import { useState } from "react";
import { CsdnInputOtp, CsdnSwitch } from "csdn-ui/react";

export default function Demo() {
  const [code, setCode] = useState("");
  const [mask, setMask] = useState(false);
  return (
    <>
      <CsdnInputOtp length="6" value={code} onValueChange={setCode} mask={mask} />
      <output>
        已输入 <span>{String(code.length)}</span>/ 6 位
      </output>
      <CsdnSwitch value={mask} onValueChange={setMask} activeText="隐藏数字" />
    </>
  );
}
