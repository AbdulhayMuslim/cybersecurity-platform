"use client";

import AppButton from "@/components/shared/AppButton";

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

function pageItems(totalPages, mobile = false) {
  const limit = mobile ? 4 : 7;
  if (totalPages <= limit) return Array.from({ length: totalPages }, (_, index) => index + 1);
  return mobile ? [1, 2, "ellipsis", totalPages - 1, totalPages] : [1, 2, 3, 4, 5, "ellipsis", totalPages - 1, totalPages];
}

export default function DashboardPagination({ currentPage, totalPages, onPageChange, label = "Pages" }) {
  if (totalPages <= 1) return null;
  const buttonClass = "flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-sm font-semibold text-muted transition-colors duration-300 hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary focus-visible:border-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:size-9 sm:rounded-xl dark:hover:bg-brand-primary/20";
  const renderPages = (items) => items.map((page, index) => typeof page === "number" ? <AppButton key={page} type="button" onClick={() => onPageChange(page)} className={`${buttonClass} ${currentPage === page ? "!border-brand-primary !bg-brand-primary !text-white" : ""}`} aria-label={`Page ${page}`} aria-current={currentPage === page ? "page" : undefined}>{page}</AppButton> : <span key={`${page}-${index}`} className="flex size-8 shrink-0 items-center justify-center text-sm text-muted sm:size-9" aria-hidden="true">…</span>);

  return <nav className="mt-8 flex max-w-full flex-wrap items-center justify-center gap-1 px-1 sm:gap-2 sm:px-0" aria-label={label}>
    <AppButton className={buttonClass} type="button" onClick={() => onPageChange(1)} disabled={currentPage === 1} aria-label="First page"><ChevronsLeft className="size-4 md:size-[17px]" /></AppButton>
    <AppButton className={buttonClass} type="button" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} aria-label="Previous page"><ChevronLeft className="size-4 md:size-[17px]" /></AppButton>
    <span className="contents md:hidden">{renderPages(pageItems(totalPages, true))}</span>
    <span className="hidden md:contents">{renderPages(pageItems(totalPages))}</span>
    <AppButton className={buttonClass} type="button" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Next page"><ChevronRight className="size-4 md:size-[17px]" /></AppButton>
    <AppButton className={buttonClass} type="button" onClick={() => onPageChange(totalPages)} disabled={currentPage === totalPages} aria-label="Last page"><ChevronsRight className="size-4 md:size-[17px]" /></AppButton>
  </nav>;
}
