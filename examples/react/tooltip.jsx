import { useState } from "react";
import { CvTooltip, CvButton, CvSegmented } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState("top");
  return (
    <>
      <CvTooltip
        content="下载本地副本"
        visible={open}
        onVisibleChange={setOpen}
        placement={placement}
      >
        <CvButton icon="download">下载</CvButton>
      </CvTooltip>
      <CvTooltip content="下方提示" placement="bottom">
        <CvButton>悬停查看</CvButton>
      </CvTooltip>
      <CvSegmented
        value={placement}
        onValueChange={setPlacement}
        options={["top", "right", "bottom", "left"]}
      />
      <output>
        第一条提示可见 <b>{String(open)}</b>
      </output>
    </>
  );
}
