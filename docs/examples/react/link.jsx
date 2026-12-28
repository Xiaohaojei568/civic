import { useState } from "react";
import { CsdnLink, CsdnSwitch } from "csdn-ui/react";

export default function Demo() {
  const [locked, setLocked] = useState(false);
  return (
    <>
      <CsdnLink disabled={locked} href="/">
        组件目录
      </CsdnLink>
      <CsdnLink disabled={locked} type="success" href="/examples/button.html" underline="always">
        查看按钮
      </CsdnLink>
      <CsdnLink disabled>暂不可用</CsdnLink>
      <CsdnSwitch value={locked} onValueChange={setLocked} activeText="禁用链接" />
    </>
  );
}
