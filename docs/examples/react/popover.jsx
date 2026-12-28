import { useState } from "react";
import { CsdnPopover, CsdnButton, CsdnInput } from "csdn-ui/react";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("林澄");
  return (
    <>
      <CsdnPopover
        visible={open}
        onVisibleChange={setOpen}
        title="成员信息"
        trigger="click"
        placement="bottom"
      >
        <CsdnButton slot="reference">查看成员</CsdnButton>
        <div slot="content">
          <b>{String(name)}</b>· 产品设计师
        </div>
      </CsdnPopover>
      <CsdnInput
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
