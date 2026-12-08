"use client";

import { useEffect, useRef, useState } from "react";

function itemsPerPage(width) {
  if (width >= 1024) return 20;
  if (width >= 768) return 12;
  return 8;
}

export default function useResponsivePagination(items) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const pageSizeRef = useRef(8);

  useEffect(() => {
    const updatePageSize = () => {
      const next = itemsPerPage(window.innerWidth);
      if (pageSizeRef.current === next) return;
      pageSizeRef.current = next;
      setPageSize(next);
      setCurrentPage(1);
    };
    updatePageSize();
    window.addEventListener("resize", updatePageSize);
    return () => window.removeEventListener("resize", updatePageSize);
  }, []);

  const totalPages = Math.ceil(items.length / pageSize);
  const page = Math.min(currentPage, Math.max(totalPages, 1));
  return {
    page,
    totalPages,
    pageItems: items.slice((page - 1) * pageSize, page * pageSize),
    setCurrentPage,
    resetPage: () => setCurrentPage(1),
  };
}
