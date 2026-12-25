import { useState } from "react";
import { CvButton, CvDrawer, CvCard, CvSegmented } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [direction, setDirection] = useState("rtl");
  return (
    <>
      <CvButton onClick={() => setOpen(true)}>查看详情</CvButton>
      <CvDrawer
        value={open}
        onValueChange={setOpen}
        title="项目详情"
        direction={direction}
        size="360px"
      >
        <CvCard header="Civic UI">原生 Web Components 组件库</CvCard>
      </CvDrawer>
      <CvSegmented
        value={direction}
        onValueChange={setDirection}
        options={["rtl", "ltr", "ttb", "btt"]}
      />
    </>
  );
}
