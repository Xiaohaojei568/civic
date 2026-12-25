import { useState } from "react";
import { CvLink, CvSwitch } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [locked, setLocked] = useState(false);
  return (
    <>
      <CvLink disabled={locked} href="/">
        组件目录
      </CvLink>
      <CvLink disabled={locked} type="success" href="/examples/button.html" underline="always">
        查看按钮
      </CvLink>
      <CvLink disabled>暂不可用</CvLink>
      <CvSwitch value={locked} onValueChange={setLocked} activeText="禁用链接" />
    </>
  );
}
