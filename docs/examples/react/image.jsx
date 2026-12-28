import { useState } from "react";
import { CsdnImage, CsdnSegmented, CsdnSwitch } from "csdn-ui/react";

export default function Demo() {
  const [fit, setFit] = useState("cover");
  const [preview, setPreview] = useState(true);
  return (
    <>
      <CsdnImage
        src="/landscape.svg"
        alt="蓝色山谷"
        preview={preview}
        fit={fit}
        style={{ width: "340px", height: "190px" }}
      />
      <CsdnSegmented value={fit} onValueChange={setFit} options={["cover", "contain", "fill"]} />
      <CsdnSwitch value={preview} onValueChange={setPreview} activeText="允许放大" />
    </>
  );
}
