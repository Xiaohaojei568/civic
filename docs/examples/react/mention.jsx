import { useState } from "react";
import { CsdnMention } from "csdn-ui/react";

const items = ["林澄", "陈可", "许安"];

export default function Demo() {
  const [text, setText] = useState("");
  return (
    <>
      <CsdnMention
        placeholder="输入 @ 选择成员"
        value={text}
        onValueChange={setText}
        options={items}
      />
      <output>
        输入内容 <b>{String(text)}</b>
      </output>
    </>
  );
}
