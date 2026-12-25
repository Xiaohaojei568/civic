import { useState } from "react";
import { CvButton, CvSegmented, CvSwitch } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [tone, setTone] = useState("primary");
  const [busy, setBusy] = useState(false);
  const [locked, setLocked] = useState(false);
  return (
    <>
      <CvButton type={tone} loading={busy} disabled={locked} icon="check">
        保存项目
      </CvButton>
      <CvSegmented
        value={tone}
        onValueChange={setTone}
        options={["primary", "success", "danger"]}
      />
      <CvSwitch value={busy} onValueChange={setBusy} activeText="加载" />
      <CvSwitch value={locked} onValueChange={setLocked} activeText="禁用" />
    </>
  );
}
