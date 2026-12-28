import { useState } from "react";
import { CsdnResult, CsdnLink, CsdnInput, CsdnSegmented } from "csdn-ui/react";

export default function Demo() {
  const [status, setStatus] = useState("success");
  const [title, setTitle] = useState("创建成功");
  return (
    <>
      <CsdnResult icon={status} title={title}>
        <CsdnLink slot="extra" href="/">
          回到组件总览
        </CsdnLink>
      </CsdnResult>
      <CsdnInput
        value={title}
        onValueChange={setTitle}
        label="操作结果"
        placeholder="操作结果"
        clearable
      />
      <CsdnSegmented
        value={status}
        onValueChange={setStatus}
        options={["success", "warning", "error"]}
      />
    </>
  );
}
