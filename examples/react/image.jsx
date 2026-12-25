import { useState } from "react";
import { CvImage, CvSegmented, CvSwitch } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [fit, setFit] = useState("cover");
  const [preview, setPreview] = useState(true);
  return (
    <>
      <CvImage
        src="/landscape.svg"
        alt="蓝色山谷"
        preview={preview}
        fit={fit}
        style={{ width: "340px", height: "190px" }}
      />
      <CvSegmented value={fit} onValueChange={setFit} options={["cover", "contain", "fill"]} />
      <CvSwitch value={preview} onValueChange={setPreview} activeText="允许放大" />
    </>
  );
}
