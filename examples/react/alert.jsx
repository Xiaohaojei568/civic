import { useState } from "react";
import { CvAlert, CvSwitch } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [icons, setIcons] = useState(true);
  const [closable, setClosable] = useState(true);
  return (
    <>
      <CvAlert type="success" title="保存成功" closable={closable} showIcon={icons} />
      <CvAlert
        type="warning"
        title="请检查表单"
        description="请填写所有必填字段。"
        showIcon={icons}
      />
      <CvAlert type="error" title="连接失败" closable={false} showIcon={icons} />
      <CvSwitch value={icons} onValueChange={setIcons} activeText="显示图标" />
      <CvSwitch value={closable} onValueChange={setClosable} activeText="允许关闭第一条" />
    </>
  );
}
