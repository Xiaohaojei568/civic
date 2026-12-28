import { useState } from "react";
import { CsdnButton, CsdnDrawer, CsdnCard, CsdnSegmented } from "csdn-ui/react";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [direction, setDirection] = useState("rtl");
  return (
    <>
      <CsdnButton onClick={() => setOpen(true)}>查看详情</CsdnButton>
      <CsdnDrawer
        value={open}
        onValueChange={setOpen}
        title="项目详情"
        direction={direction}
        size="360px"
      >
        <CsdnCard header="CSDN UI">原生 Web Components 组件库</CsdnCard>
      </CsdnDrawer>
      <CsdnSegmented
        value={direction}
        onValueChange={setDirection}
        options={["rtl", "ltr", "ttb", "btt"]}
      />
    </>
  );
}
