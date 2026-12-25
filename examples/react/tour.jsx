import { useState } from "react";
import { CvButton, CvTour, CvTourStep } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [show, setShow] = useState(false);
  return (
    <>
      <CvButton id="fw-create">新建项目</CvButton>
      <CvButton id="fw-share">邀请成员</CvButton>
      <CvButton type="primary" onClick={() => setShow(true)}>
        开始引导
      </CvButton>
      <CvTour value={show} onValueChange={setShow}>
        <CvTourStep target="#fw-create" title="创建项目">
          先选择一个模板。
        </CvTourStep>
        <CvTourStep target="#fw-share" title="添加成员">
          邀请协作者加入项目。
        </CvTourStep>
      </CvTour>
      <output>
        引导中 <b>{String(show)}</b>
      </output>
    </>
  );
}
