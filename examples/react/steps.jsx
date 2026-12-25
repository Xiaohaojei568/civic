import { useState } from "react";
import { CvSteps, CvStep, CvButton, CvInputNumber } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [step, setStep] = useState(1);
  return (
    <>
      <CvSteps active={step}>
        <CvStep title="创建" description="填写信息" />
        <CvStep title="确认" description="核对内容" />
        <CvStep title="完成" description="发布项目" />
      </CvSteps>
      <CvButton onClick={() => setStep((step + 1) % 4)}>下一步</CvButton>
      <label>
        步骤索引
        <CvInputNumber value={step} onValueChange={setStep} min="0" max="3" />
      </label>
    </>
  );
}
