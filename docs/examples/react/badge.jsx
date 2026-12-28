import { useState } from "react";
import { CsdnBadge, CsdnButton, CsdnInputNumber, CsdnSwitch } from "csdn-ui/react";

export default function Demo() {
  const [count, setCount] = useState(8);
  const [hide, setHide] = useState(false);
  return (
    <>
      <CsdnBadge value={count} hide={hide}>
        <CsdnButton>评论</CsdnButton>
      </CsdnBadge>
      <CsdnBadge value="123" max="99" type="warning">
        <CsdnButton>消息</CsdnButton>
      </CsdnBadge>
      <CsdnBadge isDot>
        <CsdnButton>通知</CsdnButton>
      </CsdnBadge>
      <label>
        评论数
        <CsdnInputNumber value={count} onValueChange={setCount} min="0" max="150" />
      </label>
      <CsdnSwitch value={hide} onValueChange={setHide} activeText="隐藏评论数" />
    </>
  );
}
