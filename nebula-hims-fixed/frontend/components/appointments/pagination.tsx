"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

interface PaginationProps {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
  onPageChange: (page: number) => void
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
}: PaginationProps) {
  const startItem = (currentPage - 1) * itemsPerPage + 1
  const endItem = Math.min(currentPage * itemsPerPage, totalItems)

  return (
    <div className="flex items-center justify-between px-8 py-4">
      <p className="text-[#c8cce0] text-sm">
        Showing {startItem}-{endItem} of {totalItems} appointments
      </p>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-2 rounded-lg text-[#c8cce0] hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm flex items-center gap-1"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.06)",
          }}
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className="w-9 h-9 rounded-lg text-sm font-medium transition-all"
            style={{
              background:
                page === currentPage
                  ? "linear-gradient(135deg, #9b6dff, #00ffdd)"
                  : "rgba(255, 255, 255, 0.06)",
              color: page === currentPage ? "white" : "#c8cce0",
            }}
          >
            {page}
          </button>
        ))}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-2 rounded-lg text-[#c8cce0] hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm flex items-center gap-1"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.06)",
          }}
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
