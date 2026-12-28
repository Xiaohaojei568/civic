import { useState } from "react";
import { CsdnButton, CsdnDialog, CsdnInput } from "csdn-ui/react";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [project, setProject] = useState("CSDN UI");
  return (
    <>
      <CsdnButton onClick={() => setOpen(true)} type="primary">
        打开对话框
      </CsdnButton>
      <CsdnDialog value={open} onValueChange={setOpen} title="编辑项目" width="430px">
        <CsdnInput value={project} onValueChange={setProject} label="项目名称" />
      </CsdnDialog>
      <output>
        项目名称 <b>{String(project)}</b>
      </output>
    </>
  );
}
