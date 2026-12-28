import { useState } from "react";
import { CsdnAutocomplete } from "csdn-ui/react";

const items = ["南京", "南昌", "南宁", "济南", "上海"];

export default function Demo() {
  const [text, setText] = useState("");
  return (
    <>
      <CsdnAutocomplete
        placeholder="输入「南」试试"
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
