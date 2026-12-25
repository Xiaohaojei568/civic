import { useState } from "react";
import { CvTag, CvSwitch, CvSegmented } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [closable, setClosable] = useState(true);
  const [tone, setTone] = useState("primary");
  return (
    <>
      <CvTag type={tone} closable={closable}>
        设计
      </CvTag>
      <CvTag type="success" effect="dark" closable={closable}>
        完成
      </CvTag>
      <CvTag type="warning" effect="plain" round>
        待确认
      </CvTag>
      <CvSwitch value={closable} onValueChange={setClosable} activeText="允许关闭" />
      <CvSegmented
        value={tone}
        onValueChange={setTone}
        options={["primary", "success", "danger"]}
      />
    </>
  );
}
