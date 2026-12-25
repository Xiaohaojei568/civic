import { useState } from "react";
import { CvColor, CvColorPicker } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [accent, setAccent] = useState("#5754d9");
  return (
    <>
      <CvColor color="var(--cv-color-primary)">primary</CvColor>
      <CvColor color="var(--cv-color-success)">success</CvColor>
      <CvColor color="var(--cv-color-warning)">warning</CvColor>
      <CvColor color="var(--cv-color-danger)">danger</CvColor>
      <CvColor color="var(--cv-color-info)">info</CvColor>
      <CvColorPicker value={accent} onValueChange={setAccent} />
      <CvColor color={accent}>{String(accent)}</CvColor>
    </>
  );
}
