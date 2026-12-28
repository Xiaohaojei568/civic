import { useState } from "react";
import { CsdnSwitch } from "csdn-ui/react";

export default function Demo() {
  const [autosave, setAutosave] = useState(true);
  const [access, setAccess] = useState("private");
  return (
    <>
      <CsdnSwitch activeText="自动保存" value={autosave} onValueChange={setAutosave} />
      <CsdnSwitch
        value={access}
        onValueChange={setAccess}
        activeText="公开"
        inactiveText="私密"
        activeValue="public"
        inactiveValue="private"
      />
      <output>
        自动保存 <b>{String(autosave)}</b>
      </output>
      <output>
        权限 <b>{String(access)}</b>
      </output>
    </>
  );
}
