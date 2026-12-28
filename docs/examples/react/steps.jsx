import { useState } from "react";
import { CsdnSteps, CsdnStep, CsdnButton, CsdnInputNumber } from "csdn-ui/react";

export default function Demo() {
  const [step, setStep] = useState(1);
  return (
    <>
      <CsdnSteps active={step}>
        <CsdnStep title="创建" description="填写信息" />
        <CsdnStep title="确认" description="核对内容" />
        <CsdnStep title="完成" description="发布项目" />
      </CsdnSteps>
      <CsdnButton onClick={() => setStep((step + 1) % 4)}>下一步</CsdnButton>
      <label>
        步骤索引
        <CsdnInputNumber value={step} onValueChange={setStep} min="0" max="3" />
      </label>
    </>
  );
}
