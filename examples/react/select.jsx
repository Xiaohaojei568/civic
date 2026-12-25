import { useState } from "react";
import { CvSelect, CvOption } from "civicui/react";
import "civicui/style.css";

const items = ["设计", "研发", "运营", "测试"];

export default function Demo() {
  const [project, setProject] = useState("");
  const [roles, setRoles] = useState(["设计"]);
  return (
    <>
      <CvSelect value={project} onValueChange={setProject} placeholder="选择项目" clearable>
        <CvOption label="设计系统" value="design" />
        <CvOption label="管理后台" value="admin" />
      </CvSelect>
      <CvSelect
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
