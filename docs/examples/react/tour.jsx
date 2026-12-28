import { useState } from "react";
import { CsdnButton, CsdnTour, CsdnTourStep } from "csdn-ui/react";

export default function Demo() {
  const [show, setShow] = useState(false);
  return (
    <>
      <CsdnButton id="fw-create">新建项目</CsdnButton>
      <CsdnButton id="fw-share">邀请成员</CsdnButton>
      <CsdnButton type="primary" onClick={() => setShow(true)}>
        开始引导
      </CsdnButton>
      <CsdnTour value={show} onValueChange={setShow}>
        <CsdnTourStep target="#fw-create" title="创建项目">
          先选择一个模板。
        </CsdnTourStep>
        <CsdnTourStep target="#fw-share" title="添加成员">
          邀请协作者加入项目。
        </CsdnTourStep>
      </CsdnTour>
      <output>
        引导中 <b>{String(show)}</b>
      </output>
    </>
  );
}
