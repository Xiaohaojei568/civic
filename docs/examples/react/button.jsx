import { useState } from "react";
import { CsdnButton, CsdnSegmented, CsdnSwitch } from "csdn-ui/react";

export default function Demo() {
  const [tone, setTone] = useState("primary");
  const [busy, setBusy] = useState(false);
  const [locked, setLocked] = useState(false);
  return (
    <>
      <CsdnButton type={tone} loading={busy} disabled={locked} icon="check">
        保存项目
      </CsdnButton>
      <CsdnSegmented
        value={tone}
        onValueChange={setTone}
        options={["primary", "success", "danger"]}
      />
      <CsdnSwitch value={busy} onValueChange={setBusy} activeText="加载" />
      <CsdnSwitch value={locked} onValueChange={setLocked} activeText="禁用" />
    </>
  );
}
