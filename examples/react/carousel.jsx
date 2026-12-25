import { useState } from "react";
import { CvCarousel, CvCarouselItem, CvSwitch } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [slide, setSlide] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  return (
    <>
      <CvCarousel
        value={slide}
        onValueChange={setSlide}
        autoplay={autoplay}
        height="180px"
        interval="4000"
      >
        <CvCarouselItem>春季</CvCarouselItem>
        <CvCarouselItem style={{ "--accent": "#38956b", background: "#e1f7ed" }}>
          夏季
        </CvCarouselItem>
        <CvCarouselItem style={{ "--accent": "#c57d19", background: "#fff4df" }}>
          秋季
        </CvCarouselItem>
      </CvCarousel>
      <CvSwitch value={autoplay} onValueChange={setAutoplay} activeText="自动轮播" />
      <output>
        当前索引 <b>{String(slide)}</b>
      </output>
    </>
  );
}
