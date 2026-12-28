import { useState } from "react";
import { CsdnDescriptions, CsdnDescriptionsItem, CsdnTag, CsdnInputNumber } from "csdn-ui/react";

export default function Demo() {
  const [count, setCount] = useState(2);
  return (
    <>
      <CsdnDescriptions title="项目资料" column={count}>
        <CsdnDescriptionsItem label="项目">CSDN UI</CsdnDescriptionsItem>
        <CsdnDescriptionsItem label="类型">组件库</CsdnDescriptionsItem>
        <CsdnDescriptionsItem label="状态">
          <CsdnTag type="success">开发中</CsdnTag>
        </CsdnDescriptionsItem>
        <CsdnDescriptionsItem label="语言">TypeScript</CsdnDescriptionsItem>
      </CsdnDescriptions>
      <label>
        每行列数
        <CsdnInputNumber value={count} onValueChange={setCount} min="1" max="3" />
      </label>
    </>
  );
}
