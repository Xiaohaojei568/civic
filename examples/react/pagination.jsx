import { useState } from "react";
import { CvPagination } from "civicui/react";
import "civicui/style.css";

const total = 326;

export default function Demo() {
  const [page, setPage] = useState(3);
  const [size, setSize] = useState(20);
  return (
    <>
      <CvPagination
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
