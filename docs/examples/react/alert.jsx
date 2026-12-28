import { useState } from "react";
import { CsdnAlert, CsdnSwitch } from "csdn-ui/react";

export default function Demo() {
  const [icons, setIcons] = useState(true);
  const [closable, setClosable] = useState(true);
  return (
    <>
      <CsdnAlert type="success" title="保存成功" closable={closable} showIcon={icons} />
      <CsdnAlert
        type="warning"
        title="请检查表单"
        description="请填写所有必填字段。"
        showIcon={icons}
      />
      <CsdnAlert type="error" title="连接失败" closable={false} showIcon={icons} />
      <CsdnSwitch value={icons} onValueChange={setIcons} activeText="显示图标" />
      <CsdnSwitch value={closable} onValueChange={setClosable} activeText="允许关闭第一条" />
    </>
  );
}
