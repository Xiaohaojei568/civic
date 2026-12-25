import { useState } from "react";
import { CvBadge, CvButton, CvInputNumber, CvSwitch } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [count, setCount] = useState(8);
  const [hide, setHide] = useState(false);
  return (
    <>
      <CvBadge value={count} hide={hide}>
        <CvButton>评论</CvButton>
      </CvBadge>
      <CvBadge value="123" max="99" type="warning">
        <CvButton>消息</CvButton>
      </CvBadge>
      <CvBadge isDot>
        <CvButton>通知</CvButton>
      </CvBadge>
      <label>
        评论数
        <CvInputNumber value={count} onValueChange={setCount} min="0" max="150" />
      </label>
      <CvSwitch value={hide} onValueChange={setHide} activeText="隐藏评论数" />
    </>
  );
}
