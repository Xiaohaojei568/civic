import { useState } from "react";
import {
  CsdnConfigProvider,
  CsdnSpace,
  CsdnInput,
  CsdnButton,
  CsdnColorPicker,
  CsdnSegmented,
  CsdnSwitch,
} from "csdn-ui/react";

export default function Demo() {
  const [locale, setLocale] = useState("zh-CN");
  const [color, setColor] = useState("#6953ce");
  const [size, setSize] = useState("large");
  const [locked, setLocked] = useState(false);
  return (
    <>
      <CsdnConfigProvider locale={locale} color={color} size={size} disabled={locked}>
        <CsdnSpace wrap>
          <CsdnInput />
          <CsdnButton type="primary">保存</CsdnButton>
        </CsdnSpace>
      </CsdnConfigProvider>
      <CsdnConfigProvider disabled>
        <CsdnInput placeholder="此处禁用" />
      </CsdnConfigProvider>
      <CsdnSegmented value={locale} onValueChange={setLocale} options={["zh-CN", "en"]} />
      <CsdnColorPicker value={color} onValueChange={setColor} />
      <CsdnSegmented value={size} onValueChange={setSize} options={["small", "default", "large"]} />
      <CsdnSwitch value={locked} onValueChange={setLocked} activeText="整体禁用" />
    </>
  );
}
