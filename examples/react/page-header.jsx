import { useState } from "react";
import { CvPageHeader, CvButton, CvInput } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [title, setTitle] = useState("项目详情");
  return (
    <>
      <CvPageHeader onBack={() => setTitle("返回列表")} title="返回" content={title}>
        <CvButton slot="extra" type="primary">
          编辑
        </CvButton>
      </CvPageHeader>
      <CvInput value={title} onValueChange={setTitle} label="标题" placeholder="标题" clearable />
    </>
  );
}
