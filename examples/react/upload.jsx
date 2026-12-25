import { useState } from "react";
import { CvUpload } from "civicui/react";
import "civicui/style.css";

export default function Demo() {
  const [files, setFiles] = useState([]);
  return (
    <>
      <CvUpload
        value={files}
        onValueChange={setFiles}
        drag
        multiple
        accept="image/*"
        limit="3"
        style={{ width: "100%" }}
      >
        拖入图片或点击选择，最多 3 张
      </CvUpload>
      <output>
        已选文件数 <b>{String(files.length)}</b>
      </output>
    </>
  );
}
