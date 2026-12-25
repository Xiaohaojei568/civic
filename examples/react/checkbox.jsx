import { useState } from "react";
import { CvCheckbox, CvCheckboxGroup } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [send, setSend] = useState(true);
  const [teams, setTeams] = useState(["设计"]);
  return (
    <>
      <CvCheckbox value={send} onValueChange={setSend}>
        发送邮件
      </CvCheckbox>
      <CvCheckboxGroup value={teams} onValueChange={setTeams} max="2">
        <CvCheckbox value="设计">设计</CvCheckbox>
        <CvCheckbox value="研发">研发</CvCheckbox>
        <CvCheckbox value="测试">测试</CvCheckbox>
      </CvCheckboxGroup>
      <output>
        已选 <b>{String(teams)}</b>
      </output>
    </>
  );
}
