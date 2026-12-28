import { useState } from "react";
import { CsdnInfiniteScroll, CsdnSwitch } from "csdn-ui/react";

export default function Demo() {
  const [paused, setPaused] = useState(false);
  const [count, setCount] = useState(10);
  return (
    <>
      <CsdnInfiniteScroll
        onLoad={() => setCount((n) => n + 10)}
        disabled={paused || count >= 100}
        distance="22"
        height="180px"
      >
        {Array.from({ length: count }, (_, i) => (
          <p key={i} style={{ padding: 8 }}>
            记录 {i + 1}
          </p>
        ))}
      </CsdnInfiniteScroll>
      <CsdnSwitch value={paused} onValueChange={setPaused} activeText="暂停加载" />
      <output>
        已加载 <b>{String(count)}</b>
      </output>
    </>
  );
}
