import { useState } from "react";
import { CvForm, CvFormItem, CvInput, CvSelect, CvButton } from "civicui/react";
import "civicui/style.css";

const rules = { name: [{ min: 2, message: "姓名至少两个字" }] };

export default function Demo() {
  const [profile, setProfile] = useState({ name: "", team: "" });
  const [feedback, setFeedback] = useState("");
  return (
    <>
      <CvForm
        onSubmit={(e) => setFeedback(e.detail.name + "，校验通过")}
        onReset={() => setFeedback("")}
        value={profile}
        onValueChange={setProfile}
        rules={rules}
        labelWidth="72px"
      >
        <CvFormItem label="姓名" prop="name" required>
          <CvInput placeholder="请输入姓名" />
        </CvFormItem>
        <CvFormItem label="部门" prop="team" required>
          <CvSelect options={["设计", "研发"]} />
        </CvFormItem>
        <CvButton nativeType="submit" type="primary">
          校验
        </CvButton>
        <CvButton nativeType="reset">重置</CvButton>
        <output>{String(feedback)}</output>
      </CvForm>
    </>
  );
}
