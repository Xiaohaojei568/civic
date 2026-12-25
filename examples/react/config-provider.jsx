import { useState } from "react";
import {
  CvConfigProvider,
  CvSpace,
  CvInput,
  CvButton,
  CvColorPicker,
  CvSegmented,
  CvSwitch,
} from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [color, setColor] = useState("#6953ce");
  const [size, setSize] = useState("large");
  const [locked, setLocked] = useState(false);
  return (
    <>
      <CvConfigProvider color={color} size={size} disabled={locked}>
        <CvSpace wrap>
          <CvInput placeholder="大号输入框" />
          <CvButton type="primary">保存</CvButton>
        </CvSpace>
      </CvConfigProvider>
      <CvConfigProvider disabled>
        <CvInput placeholder="此处禁用" />
      </CvConfigProvider>
      <CvColorPicker value={color} onValueChange={setColor} />
      <CvSegmented value={size} onValueChange={setSize} options={["small", "default", "large"]} />
      <CvSwitch value={locked} onValueChange={setLocked} activeText="整体禁用" />
    </>
  );
}
