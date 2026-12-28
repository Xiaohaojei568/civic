import { useState } from "react";
import { CsdnDropdown, CsdnDropdownItem } from "csdn-ui/react";

export default function Demo() {
  const [action, setAction] = useState("");
  const [open, setOpen] = useState(false);
  return (
    <>
      <CsdnDropdown
        value={action}
        onValueChange={setAction}
        visible={open}
        onVisibleChange={setOpen}
        label="更多操作"
      >
        <CsdnDropdownItem command="复制">复制</CsdnDropdownItem>
        <CsdnDropdownItem command="重命名">重命名</CsdnDropdownItem>
        <CsdnDropdownItem disabled>删除</CsdnDropdownItem>
      </CsdnDropdown>
      <output>{String(action)}</output>
    </>
  );
}
