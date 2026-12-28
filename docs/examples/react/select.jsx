import { useState } from "react";
import { CsdnSelect, CsdnOption } from "csdn-ui/react";

const items = ["设计", "研发", "运营", "测试"];

export default function Demo() {
  const [project, setProject] = useState("");
  const [roles, setRoles] = useState(["设计"]);
  return (
    <>
      <CsdnSelect value={project} onValueChange={setProject} placeholder="选择项目" clearable>
        <CsdnOption label="设计系统" value="design" />
        <CsdnOption label="管理后台" value="admin" />
      </CsdnSelect>
      <CsdnSelect
        multiple
        filterable
        clearable
        options={items}
        value={roles}
        onValueChange={setRoles}
      />
      <output>
        项目 <b>{String(project)}</b>
      </output>
      <output>
        角色 <b>{String(roles)}</b>
      </output>
    </>
  );
}
