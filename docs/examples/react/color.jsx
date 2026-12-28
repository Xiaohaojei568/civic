import { useState } from "react";
import { CsdnColor, CsdnColorPicker } from "csdn-ui/react";

export default function Demo() {
  const [accent, setAccent] = useState("#5754d9");
  return (
    <>
      <CsdnColor color="var(--csdn-color-primary)">primary</CsdnColor>
      <CsdnColor color="var(--csdn-color-success)">success</CsdnColor>
      <CsdnColor color="var(--csdn-color-warning)">warning</CsdnColor>
      <CsdnColor color="var(--csdn-color-danger)">danger</CsdnColor>
      <CsdnColor color="var(--csdn-color-info)">info</CsdnColor>
      <CsdnColorPicker value={accent} onValueChange={setAccent} />
      <CsdnColor color={accent}>{String(accent)}</CsdnColor>
    </>
  );
}
