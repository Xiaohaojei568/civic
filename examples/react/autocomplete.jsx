import { useState } from "react";
import { CvAutocomplete } from "civicui/react";
import "civicui/style.css";

const items = ["南京", "南昌", "南宁", "济南", "上海"];

export default function Demo() {
  const [text, setText] = useState("");
  return (
    <>
      <CvAutocomplete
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
