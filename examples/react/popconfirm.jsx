import { useState } from "react";
import { CvPopconfirm, CvButton, CvTag } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [removed, setRemoved] = useState(false);
  return (
    <>
      <CvPopconfirm
        onConfirm={() => setRemoved(true)}
        visible={open}
        onVisibleChange={setOpen}
        title="确认移除此标签？"
      >
        <CvButton type="danger" plain>
          移除标签
        </CvButton>
      </CvPopconfirm>

      {!removed && <CvTag>草稿</CvTag>}
      <output>
        确认框可见 <b>{String(open)}</b>
      </output>
    </>
  );
}
