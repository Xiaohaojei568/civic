import { useState } from "react";
import { CvTimeline, CvTimelineItem, CvTimePicker, CvInput } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [time, setTime] = useState("14:00");
  const [status, setStatus] = useState("等待验收");
  return (
    <>
      <CvTimeline>
        <CvTimelineItem timestamp="09:00" type="success">
          需求已确认
        </CvTimelineItem>
        <CvTimelineItem timestamp="11:20">设计已评审</CvTimelineItem>
        <CvTimelineItem timestamp={time} type="warning">
          {String(status)}
        </CvTimelineItem>
      </CvTimeline>
      <CvTimePicker value={time} onValueChange={setTime} />
      <CvInput
        value={status}
        onValueChange={setStatus}
        label="最后一项内容"
        placeholder="最后一项内容"
        clearable
      />
    </>
  );
}
