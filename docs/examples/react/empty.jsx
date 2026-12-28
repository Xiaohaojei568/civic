import { useState } from "react";
import { CsdnEmpty, CsdnLink, CsdnInput } from "csdn-ui/react";

export default function Demo() {
  const [hint, setHint] = useState("暂无收藏");
  return (
    <>
      <CsdnEmpty description={hint}>
        <CsdnLink href="/">前往组件目录</CsdnLink>
      </CsdnEmpty>
      <CsdnInput
        value={hint}
        onValueChange={setHint}
        label="空状态文案"
        placeholder="空状态文案"
        clearable
      />
    </>
  );
}
