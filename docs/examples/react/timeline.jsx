import { useState } from "react";
import { CsdnTimeline, CsdnTimelineItem, CsdnTimePicker, CsdnInput } from "csdn-ui/react";

export default function Demo() {
  const [time, setTime] = useState("14:00");
  const [status, setStatus] = useState("等待验收");
  return (
    <>
      <CsdnTimeline>
        <CsdnTimelineItem timestamp="09:00" type="success">
          需求已确认
        </CsdnTimelineItem>
        <CsdnTimelineItem timestamp="11:20">设计已评审</CsdnTimelineItem>
        <CsdnTimelineItem timestamp={time} type="warning">
          {String(status)}
        </CsdnTimelineItem>
      </CsdnTimeline>
      <CsdnTimePicker value={time} onValueChange={setTime} />
      <CsdnInput
        value={status}
        onValueChange={setStatus}
        label="最后一项内容"
        placeholder="最后一项内容"
        clearable
      />
    </>
  );
}
