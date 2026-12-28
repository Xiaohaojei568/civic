import { useState } from "react";
import { CsdnPopconfirm, CsdnButton, CsdnTag } from "csdn-ui/react";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [removed, setRemoved] = useState(false);
  return (
    <>
      <CsdnPopconfirm
        onConfirm={() => setRemoved(true)}
        visible={open}
        onVisibleChange={setOpen}
        title="确认移除此标签？"
      >
        <CsdnButton type="danger" plain>
          移除标签
        </CsdnButton>
      </CsdnPopconfirm>

      {!removed && <CsdnTag>草稿</CsdnTag>}
      <output>
        确认框可见 <b>{String(open)}</b>
      </output>
    </>
  );
}
