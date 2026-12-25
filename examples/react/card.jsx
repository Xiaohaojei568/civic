import { useState } from "react";
import { CvCard, CvButton, CvInput, CvSegmented } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [title, setTitle] = useState("项目动态");
  const [shadow, setShadow] = useState("hover");
  return (
    <>
      <CvCard header={title} shadow={shadow} style={{ maxWidth: "440px" }}>
        导航页面已完成，等待设计评审。
        <CvButton slot="footer" type="primary" text>
          查看详情
        </CvButton>
      </CvCard>
      <CvInput
        value={title}
        onValueChange={setTitle}
        label="卡片标题"
        placeholder="卡片标题"
        clearable
      />
      <CvSegmented
        value={shadow}
        onValueChange={setShadow}
        options={["always", "hover", "never"]}
      />
    </>
  );
}
