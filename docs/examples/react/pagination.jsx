import { useState } from "react";
import { CsdnPagination } from "csdn-ui/react";

const total = 326;

export default function Demo() {
  const [page, setPage] = useState(3);
  const [size, setSize] = useState(20);
  return (
    <>
      <CsdnPagination
        total={total}
        pageSize={size}
        onPageSizeChange={setSize}
        currentPage={page}
        onCurrentPageChange={setPage}
        layout="total,sizes,prev,pager,next,jumper"
      />
      <output>
        当前页 <b>{String(page)}</b>
      </output>
      <output>
        每页条数 <b>{String(size)}</b>
      </output>
    </>
  );
}
