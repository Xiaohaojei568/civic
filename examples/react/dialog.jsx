import { useState } from "react";
import { CvButton, CvDialog, CvInput } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [project, setProject] = useState("Civic UI");
  return (
    <>
      <CvButton onClick={() => setOpen(true)} type="primary">
        打开对话框
      </CvButton>
      <CvDialog value={open} onValueChange={setOpen} title="编辑项目" width="430px">
        <CvInput value={project} onValueChange={setProject} label="项目名称" />
      </CvDialog>
      <output>
        项目名称 <b>{String(project)}</b>
      </output>
    </>
  );
}
