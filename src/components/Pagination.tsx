"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export function Pagination({ page, totalPages, total, limit, onPageChange, onLimitChange }: PaginationProps) {
  if (totalPages <= 1 && total <= limit) return null;

  const start = (page - 1) * limit + 1;
  const end   = Math.min(page * limit, total);

  function getPages(): (number | "...")[] {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages: (number | "...")[] = [];
    const addPage = (n: number) => { if (!pages.includes(n)) pages.push(n); };
    addPage(1);
    if (page > 3) pages.push("...");
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) addPage(i);
    if (page < totalPages - 2) pages.push("...");
    addPage(totalPages);
    return pages;
  }

  const btnBase = "inline-flex items-center justify-center rounded-lg text-sm px-3 py-1.5 transition-colors";
  const btnActive = "bg-red-600 text-white";
  const btnIdle = "bg-slate-800 text-slate-300 hover:bg-slate-700";
  const btnDisabled = "bg-slate-800 text-slate-600 cursor-not-allowed opacity-50";

  return (
    <div className="border-t border-slate-800 pt-4 mt-2 flex flex-wrap items-center justify-between gap-3">
      <span className="text-sm text-slate-400">
        Showing {start}–{end} of {total}
      </span>

      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            className={`${btnBase} ${page === 1 ? btnDisabled : btnIdle}`}
          >
            <ChevronLeft size={15} />
          </button>

          {getPages().map((p, i) =>
            p === "..." ? (
              <span key={`ellipsis-${i}`} className="px-2 text-slate-500 text-sm">…</span>
            ) : (
              <button
                key={p}
                onClick={() => onPageChange(p as number)}
                className={`${btnBase} ${p === page ? btnActive : btnIdle}`}
              >
                {p}
              </button>
            )
          )}

          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages}
            className={`${btnBase} ${page === totalPages ? btnDisabled : btnIdle}`}
          >
            <ChevronRight size={15} />
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 text-sm text-slate-400">
        <span>Show:</span>
        <select
          value={limit}
          onChange={(e) => onLimitChange(Number(e.target.value))}
          className="bg-slate-800 border border-slate-700 rounded-lg text-white text-sm py-1.5 px-2 focus:outline-none focus:ring-2 focus:ring-red-500/50"
        >
          {[10, 25, 50, 100].map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
