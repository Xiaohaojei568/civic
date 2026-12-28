import { useState } from "react";
import { CsdnCard, CsdnButton, CsdnInput, CsdnSegmented } from "csdn-ui/react";

export default function Demo() {
  const [title, setTitle] = useState("项目动态");
  const [shadow, setShadow] = useState("hover");
  return (
    <>
      <CsdnCard header={title} shadow={shadow} style={{ maxWidth: "440px" }}>
        导航页面已完成，等待设计评审。
        <CsdnButton slot="footer" type="primary" text>
          查看详情
        </CsdnButton>
      </CsdnCard>
      <CsdnInput
        value={title}
        onValueChange={setTitle}
        label="卡片标题"
        placeholder="卡片标题"
        clearable
      />
      <CsdnSegmented
        value={shadow}
        onValueChange={setShadow}
        options={["always", "hover", "never"]}
      />
    </>
  );
}
