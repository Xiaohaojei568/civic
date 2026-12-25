import { useState } from "react";
import { CvPopover, CvButton, CvInput } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("林澄");
  return (
    <>
      <CvPopover
        visible={open}
        onVisibleChange={setOpen}
        title="成员信息"
        trigger="click"
        placement="bottom"
      >
        <CvButton slot="reference">查看成员</CvButton>
        <div slot="content">
          <b>{String(name)}</b>· 产品设计师
        </div>
      </CvPopover>
      <CvInput
        value={name}
        onValueChange={setName}
        label="成员姓名"
        placeholder="成员姓名"
        clearable
      />
      <output>
        浮层可见 <b>{String(open)}</b>
      </output>
    </>
  );
}
