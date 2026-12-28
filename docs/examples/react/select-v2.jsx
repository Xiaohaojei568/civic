import { useState } from "react";
import { CsdnSelectV2 } from "csdn-ui/react";

const items = Array.from({ length: 10000 }, (_, i) => ({
  label: "选项 " + (i + 1),
  value: i + 1,
}));

export default function Demo() {
  const [selected, setSelected] = useState("");
  return (
    <>
      <CsdnSelectV2
        value={selected}
        onValueChange={setSelected}
        options={items}
        filterable
        clearable
        placeholder="搜索编号"
      />
      <output>
        编号 <b>{String(selected)}</b>
      </output>
    </>
  );
}
