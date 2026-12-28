import { useState } from "react";
import { CsdnTag, CsdnSwitch, CsdnSegmented } from "csdn-ui/react";

export default function Demo() {
  const [closable, setClosable] = useState(true);
  const [tone, setTone] = useState("primary");
  return (
    <>
      <CsdnTag type={tone} closable={closable}>
        设计
      </CsdnTag>
      <CsdnTag type="success" effect="dark" closable={closable}>
        完成
      </CsdnTag>
      <CsdnTag type="warning" effect="plain" round>
        待确认
      </CsdnTag>
      <CsdnSwitch value={closable} onValueChange={setClosable} activeText="允许关闭" />
      <CsdnSegmented
        value={tone}
        onValueChange={setTone}
        options={["primary", "success", "danger"]}
      />
    </>
  );
}
