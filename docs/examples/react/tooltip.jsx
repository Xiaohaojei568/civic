import { useState } from "react";
import { CsdnTooltip, CsdnButton, CsdnSegmented } from "csdn-ui/react";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState("top");
  return (
    <>
      <CsdnTooltip
        content="下载本地副本"
        visible={open}
        onVisibleChange={setOpen}
        placement={placement}
      >
        <CsdnButton icon="download">下载</CsdnButton>
      </CsdnTooltip>
      <CsdnTooltip content="下方提示" placement="bottom">
        <CsdnButton>悬停查看</CsdnButton>
      </CsdnTooltip>
      <CsdnSegmented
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
