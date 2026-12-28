import { useState } from "react";
import { CsdnTabs, CsdnTabPane } from "csdn-ui/react";

export default function Demo() {
  const [selected, setSelected] = useState("profile");
  return (
    <>
      <CsdnTabs value={selected} onValueChange={setSelected}>
        <CsdnTabPane name="profile" label="个人资料">
          管理头像、姓名和签名。
        </CsdnTabPane>
        <CsdnTabPane name="security" label="安全设置">
          管理登录方式。
        </CsdnTabPane>
        <CsdnTabPane name="notice" label="消息通知">
          管理提醒频率。
        </CsdnTabPane>
      </CsdnTabs>
      <output>
        当前值 <b>{String(selected)}</b>
      </output>
    </>
  );
}
