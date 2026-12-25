import { useState } from "react";
import { CvInfiniteScroll, CvSwitch } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [paused, setPaused] = useState(false);
  const [count, setCount] = useState(10);
  return (
    <>
      <CvInfiniteScroll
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
      </CvInfiniteScroll>
      <CvSwitch value={paused} onValueChange={setPaused} activeText="暂停加载" />
      <output>
        已加载 <b>{String(count)}</b>
      </output>
    </>
  );
}
