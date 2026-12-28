import { useState } from "react";
import { CsdnCarousel, CsdnCarouselItem, CsdnSwitch } from "csdn-ui/react";

export default function Demo() {
  const [slide, setSlide] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  return (
    <>
      <CsdnCarousel
        value={slide}
        onValueChange={setSlide}
        autoplay={autoplay}
        height="180px"
        interval="4000"
      >
        <CsdnCarouselItem>春季</CsdnCarouselItem>
        <CsdnCarouselItem style={{ "--accent": "#38956b", background: "#e1f7ed" }}>
          夏季
        </CsdnCarouselItem>
        <CsdnCarouselItem style={{ "--accent": "#c57d19", background: "#fff4df" }}>
          秋季
        </CsdnCarouselItem>
      </CsdnCarousel>
      <CsdnSwitch value={autoplay} onValueChange={setAutoplay} activeText="自动轮播" />
      <output>
        当前索引 <b>{String(slide)}</b>
      </output>
    </>
  );
}
