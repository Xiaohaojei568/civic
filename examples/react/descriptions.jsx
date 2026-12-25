import { useState } from "react";
import { CvDescriptions, CvDescriptionsItem, CvTag, CvInputNumber } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [count, setCount] = useState(2);
  return (
    <>
      <CvDescriptions title="项目资料" column={count}>
        <CvDescriptionsItem label="项目">Civic UI</CvDescriptionsItem>
        <CvDescriptionsItem label="类型">组件库</CvDescriptionsItem>
        <CvDescriptionsItem label="状态">
          <CvTag type="success">开发中</CvTag>
        </CvDescriptionsItem>
        <CvDescriptionsItem label="语言">TypeScript</CvDescriptionsItem>
      </CvDescriptions>
      <label>
        每行列数
        <CvInputNumber value={count} onValueChange={setCount} min="1" max="3" />
      </label>
    </>
  );
}
