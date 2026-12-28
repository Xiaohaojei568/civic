import { useRef, useState } from "react";
import { CsdnForm, CsdnFormItem, CsdnInput, CsdnSelect, CsdnButton } from "csdn-ui/react";

const rules = { name: [{ min: 2, message: "姓名至少两个字" }] };

export default function Demo() {
  const [profile, setProfile] = useState({ name: "", team: "" });
  const [feedback, setFeedback] = useState("");
  const formRef = useRef(null);
  async function submitForm() {
    await formRef.current?.validate((valid, fields) => {
      setFeedback(valid ? profile.name + "，校验通过" :
        Object.values(fields).flat().map(error => error.message).join("、"));
    });
  }
  return (
    <>
      <CsdnForm
        ref={formRef}
        onReset={() => setFeedback("")}
        value={profile}
        onValueChange={setProfile}
        rules={rules}
      >
        <CsdnFormItem label="姓名" prop="name" required>
          <CsdnInput placeholder="请输入姓名" />
        </CsdnFormItem>
        <CsdnFormItem label="部门" prop="team" required>
          <CsdnSelect options={["设计", "研发"]} />
        </CsdnFormItem>
        <CsdnFormItem>
          <CsdnButton onClick={submitForm} type="primary">
            校验
          </CsdnButton>
          <CsdnButton nativeType="reset">重置</CsdnButton>
          <output aria-live="polite">{String(feedback)}</output>
        </CsdnFormItem>
      </CsdnForm>
    </>
  );
}
