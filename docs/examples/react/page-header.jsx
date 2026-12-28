import { useState } from "react";
import { CsdnPageHeader, CsdnButton, CsdnInput } from "csdn-ui/react";

export default function Demo() {
  const [title, setTitle] = useState("项目详情");
  return (
    <>
      <CsdnPageHeader onBack={() => setTitle("返回列表")} title="返回" content={title}>
        <CsdnButton slot="extra" type="primary">
          编辑
        </CsdnButton>
      </CsdnPageHeader>
      <CsdnInput value={title} onValueChange={setTitle} label="标题" placeholder="标题" clearable />
    </>
  );
}
