import { useState } from "react";
import { CsdnCheckbox, CsdnCheckboxGroup } from "csdn-ui/react";

export default function Demo() {
  const [send, setSend] = useState(true);
  const [teams, setTeams] = useState(["设计"]);
  return (
    <>
      <CsdnCheckbox value={send} onValueChange={setSend}>
        发送邮件
      </CsdnCheckbox>
      <CsdnCheckboxGroup value={teams} onValueChange={setTeams} max="2">
        <CsdnCheckbox value="设计">设计</CsdnCheckbox>
        <CsdnCheckbox value="研发">研发</CsdnCheckbox>
        <CsdnCheckbox value="测试">测试</CsdnCheckbox>
      </CsdnCheckboxGroup>
      <output>
        已选 <b>{String(teams)}</b>
      </output>
    </>
  );
}
