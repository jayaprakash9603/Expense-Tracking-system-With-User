import { useCallback, useMemo, useState } from "react";

import { PREVIEW_PAGE_SIZE_OPTIONS } from "@/features/upload/config/uploadModes";

export function usePagedItems(items, { initialPageSize = PREVIEW_PAGE_SIZE_OPTIONS[0] } = {}) {
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [requestedPage, setRequestedPage] = useState(1);

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  // Clamp derived from data so deleting rows on the last page never shows an empty page.
  const page = Math.min(requestedPage, totalPages);

  const pageItems = useMemo(() => {
    const start = (page - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, page, pageSize]);

  const setPage = useCallback(
    (next) => setRequestedPage(Math.max(1, Math.min(next, totalPages))),
    [totalPages],
  );

  const changePageSize = useCallback((size) => {
    setPageSize(size);
    setRequestedPage(1);
  }, []);

  return {
    pageItems,
    page,
    totalPages,
    total,
    pageSize,
    rangeStart: total === 0 ? 0 : (page - 1) * pageSize + 1,
    rangeEnd: Math.min(page * pageSize, total),
    setPage,
    changePageSize,
  };
}
