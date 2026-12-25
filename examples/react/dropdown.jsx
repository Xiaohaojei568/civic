import { useState } from "react";
import { CvDropdown, CvDropdownItem } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [action, setAction] = useState("");
  const [open, setOpen] = useState(false);
  return (
    <>
      <CvDropdown
        value={action}
        onValueChange={setAction}
        visible={open}
        onVisibleChange={setOpen}
        label="更多操作"
      >
        <CvDropdownItem command="复制">复制</CvDropdownItem>
        <CvDropdownItem command="重命名">重命名</CvDropdownItem>
        <CvDropdownItem disabled>删除</CvDropdownItem>
      </CvDropdown>
      <output>{String(action)}</output>
    </>
  );
}
