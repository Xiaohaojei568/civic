import { useRef, useState } from "react";
import { CsdnUpload } from "csdn-ui/react";

export default function Demo() {
  const [files, setFiles] = useState([]);
  const uploader = useRef(null);
  return (
    <>
      <CsdnUpload
        ref={uploader}
        fileList={files}
        onFileListChange={setFiles}
        renderFile={({ file, index }) => (
          <>
            {file.url && <img src={file.url} width={48} height={48} alt="" />}
            <span style={{ flex: 1, overflowWrap: "anywhere" }}>{index + 1}. {file.name}</span>
            <button type="button" onClick={() => uploader.current.handleRemove(file)}>移除</button>
          </>
        )}
        listType="picture"
        drag
        multiple
        accept="image/*"
        limit={3}
        style={{ width: "100%" }}
      >
        拖入图片或点击选择，最多 3 张
      </CsdnUpload>
      <output>
        已选文件数 <b>{String(files.length)}</b>
      </output>
    </>
  );
}
