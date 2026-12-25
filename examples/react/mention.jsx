import { useState } from "react";
import { CvMention } from "civicui/react";
import "civicui/style.css";

const items = ["林澄", "陈可", "许安"];

export default function Demo() {
  const [text, setText] = useState("");
  return (
    <>
      <CvMention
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
