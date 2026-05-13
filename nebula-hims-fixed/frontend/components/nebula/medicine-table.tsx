"use client"

import { ChevronLeft, ChevronRight, Eye, Pencil, PlusCircle, Trash2 } from "lucide-react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { Medicine } from "@/lib/medicine-data"

interface MedicineTableProps {
  medicines: Medicine[]
  selectedMedicine: Medicine | null
  onSelectMedicine: (medicine: Medicine) => void
  onViewDetails: (medicine: Medicine) => void
  onEdit: (medicine: Medicine) => void
  onRestock: (medicine: Medicine) => void
  onDelete: (medicine: Medicine) => void
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  totalCount: number
}

function StockPill({ stock }: { stock: number }) {
  if (stock === 0) {
    return (
      <span className="inline-flex items-center rounded-full border border-[#ff6b8a]/30 bg-[#ff6b8a]/15 px-2 py-0.5 text-xs text-[#ff6b8a]">
        Out of Stock
      </span>
    )
  }
  if (stock < 50) {
    return (
      <span className="inline-flex items-center rounded-full border border-[#ffab40]/30 bg-[#ffab40]/15 px-2 py-0.5 text-xs text-[#ffab40]">
        Low Stock
      </span>
    )
  }
  return (
    <span className="inline-flex items-center rounded-full border border-[#00e676]/30 bg-[#00e676]/15 px-2 py-0.5 text-xs text-[#00e676]">
      In Stock
    </span>
  )
}

/**
 * Builds the page-number array to display, with ellipsis, for any totalPages.
 * E.g. totalPages=10, current=5  →  [1, "…", 4, 5, 6, "…", 10]
 */
function buildPageRange(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const pages: (number | "…")[] = []
  const addPage = (p: number) => {
    if (!pages.includes(p)) pages.push(p)
  }

  addPage(1)
  if (current > 3) pages.push("…")
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) addPage(p)
  if (current < total - 2) pages.push("…")
  addPage(total)

  return pages
}

export function MedicineTable({
  medicines,
  selectedMedicine,
  onSelectMedicine,
  onViewDetails,
  onEdit,
  onRestock,
  onDelete,
  currentPage,
  totalPages,
  onPageChange,
  totalCount,
}: MedicineTableProps) {
  const itemsPerPage = 8
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalCount)

  const pageRange = buildPageRange(currentPage, totalPages)

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
        <h3 className="text-base font-bold text-white">Medicine Inventory</h3>
        <span className="text-sm text-[#c8cce0]">{totalCount} medicines</span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-white/10">
              {[
                "Medicine ID",
                "Medicine Name",
                "Formula / Type",
                "Unit Price",
                "Current Stock",
                "Sales",
                "Stock Value",
                "Actions",
              ].map((h) => (
                <th
                  key={h}
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[#00ffdd]"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {medicines.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-10 text-center text-sm text-[#c8cce0]">
                  No medicines found.
                </td>
              </tr>
            ) : (
              medicines.map((medicine) => {
                const isSelected = selectedMedicine?.id === medicine.id
                return (
                  <tr
                    key={medicine.id}
                    onClick={() => onSelectMedicine(medicine)}
                    className={`cursor-pointer border-b border-white/[0.05] transition-colors hover:bg-white/[0.04] ${
                      isSelected ? "border-l-[3px] border-l-[#9b6dff] bg-[rgba(155,109,255,0.10)]" : ""
                    }`}
                  >
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-[#c8cce0]">
                      {medicine.id}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-white">
                      {medicine.name}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-[#c8cce0]">
                      {medicine.formula}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-white">
                      Rs. {medicine.unitPrice}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-white">{medicine.currentStock} units</span>
                        <StockPill stock={medicine.currentStock} />
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-[#c8cce0]">
                      {medicine.sales} sold
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-white">
                      Rs. {medicine.stockValue.toLocaleString()}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-1">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={(e) => { e.stopPropagation(); onViewDetails(medicine) }}
                              className="rounded-lg p-2 text-[#00ffdd] transition-colors hover:bg-white/10"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>View Details</TooltipContent>
                        </Tooltip>

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={(e) => { e.stopPropagation(); onEdit(medicine) }}
                              className="rounded-lg p-2 text-[#ffab40] transition-colors hover:bg-white/10"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>Edit Medicine</TooltipContent>
                        </Tooltip>

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={(e) => { e.stopPropagation(); onRestock(medicine) }}
                              className="rounded-lg p-2 text-[#00e676] transition-colors hover:bg-white/10"
                            >
                              <PlusCircle className="h-4 w-4" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>Restock</TooltipContent>
                        </Tooltip>

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={(e) => { e.stopPropagation(); onDelete(medicine) }}
                              className="rounded-lg p-2 text-[#ff6b8a] transition-colors hover:bg-white/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>Delete</TooltipContent>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination — fully dynamic with smart ellipsis */}
      <div className="flex items-center justify-between border-t border-white/10 px-6 py-4">
        <span className="text-sm text-[#c8cce0]">
          {totalCount === 0
            ? "No medicines"
            : `Showing ${startIndex + 1}–${endIndex} of ${totalCount} medicines`}
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-white transition-colors hover:bg-white/10 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </button>

          {pageRange.map((p, idx) =>
            p === "…" ? (
              <span key={`ellipsis-${idx}`} className="px-2 text-[#c8cce0]">
                …
              </span>
            ) : (
              <button
                key={p}
                onClick={() => onPageChange(p)}
                className="rounded-lg px-3 py-1.5 text-sm transition-colors"
                style={{
                  background:
                    currentPage === p
                      ? "linear-gradient(135deg, #9b6dff, #00ffdd)"
                      : "transparent",
                  color: currentPage === p ? "#0f1e4a" : "white",
                  fontWeight: currentPage === p ? 700 : 400,
                  border: currentPage === p ? "none" : "1px solid rgba(255,255,255,0.15)",
                }}
              >
                {p}
              </button>
            )
          )}

          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages || totalPages === 0}
            className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-white transition-colors hover:bg-white/10 disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}