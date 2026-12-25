import { useState } from "react";
import { CvResult, CvLink, CvInput, CvSegmented } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [status, setStatus] = useState("success");
  const [title, setTitle] = useState("创建成功");
  return (
    <>
      <CvResult icon={status} title={title}>
        <CvLink slot="extra" href="/">
          回到组件总览
        </CvLink>
      </CvResult>
      <CvInput
        value={title}
        onValueChange={setTitle}
        label="操作结果"
        placeholder="操作结果"
        clearable
      />
      <CvSegmented
        value={status}
        onValueChange={setStatus}
        options={["success", "warning", "error"]}
      />
    </>
  );
}
