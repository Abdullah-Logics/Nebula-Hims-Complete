"use client"

import { useState } from "react"
import { useAuth } from "@/context/auth-context"
import { Search, Eye, Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export interface Consultation {
  id: string
  patientName: string
  doctorName: string
  disease: string
  date: string
  prescriptionId: string | null
}

interface ConsultationsTableProps {
  consultations: Consultation[]
  selectedId: string | null
  onSelect: (id: string) => void
  onView: (consultation: Consultation) => void
  onEdit: (consultation: Consultation) => void
  onDelete: (consultation: Consultation) => void
  searchQuery: string
  onSearchChange: (query: string) => void
  dateFilter: string
  onDateFilterChange: (filter: string) => void
}

export function ConsultationsTable({
  consultations,
  selectedId,
  onSelect,
  onView,
  onEdit,
  onDelete,
  searchQuery,
  onSearchChange,
  dateFilter,
  onDateFilterChange,
}: ConsultationsTableProps) {
  
  // ✅ ADDED DYNAMIC PAGINATION STATE
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 6

  // ─── RBAC Implementation ────────────────────────────────────────────────────────
  const { user } = useAuth()
  const role = (user?.Role || "Patient") as string
  const employeeName = user?.EmployeeName || ""
  
  const canEdit = ["Admin", "Doctor", "Nurse"].includes(role)
  const canDelete = ["Admin", "Doctor"].includes(role)

  const visibleConsultations = role === "Doctor" 
    ? consultations.filter((c) => c.doctorName === employeeName)
    : consultations

  // ✅ DYNAMIC MATH
  const totalPages = Math.max(1, Math.ceil(visibleConsultations.length / itemsPerPage))
  const paginatedConsultations = visibleConsultations.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.10)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <h3 className="text-white font-bold text-base">All Consultations</h3>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00ffdd]/60" />
            <input
              type="text"
              placeholder="Search by patient, doctor, disease..."
              value={searchQuery}
              onChange={(e) => { onSearchChange(e.target.value); setCurrentPage(1); }}
              className="pl-9 pr-4 py-2 rounded-lg text-sm text-white placeholder:text-white/40 outline-none w-72"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(255, 255, 255, 0.10)",
              }}
            />
          </div>
          <select
            value={dateFilter}
            onChange={(e) => { onDateFilterChange(e.target.value); setCurrentPage(1); }}
            className="px-4 py-2 rounded-lg text-sm text-white outline-none cursor-pointer"
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(255, 255, 255, 0.10)",
            }}
          >
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ backgroundColor: "rgba(255, 255, 255, 0.10)" }}>
              {[
                "Consultation ID",
                "Patient Name",
                "Doctor Name",
                "Disease/Diagnosis",
                "Consultation Date",
                "Linked Prescription",
                "Actions",
              ].map((header, i) => (
                <th
                  key={header}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#00ffdd]"
                  style={{
                    borderRight:
                      i < 6 ? "1px solid rgba(255, 255, 255, 0.05)" : "none",
                  }}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* ✅ ONLY RENDER THE PAGINATED ITEMS */}
            {paginatedConsultations.map((consultation) => {
              const isSelected = selectedId === consultation.id
              return (
                <tr
                  key={consultation.id}
                  onClick={() => onSelect(consultation.id)}
                  className="cursor-pointer transition-colors"
                  style={{
                    backgroundColor: isSelected
                      ? "rgba(155, 109, 255, 0.15)"
                      : "transparent",
                    borderLeft: isSelected ? "3px solid #9b6dff" : "3px solid transparent",
                    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.06)"
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = "transparent"
                    }
                  }}
                >
                  <td className={`px-4 py-3 text-sm ${isSelected ? "text-white" : "text-[#c8cce0]"}`}>
                    {consultation.id}
                  </td>
                  <td className={`px-4 py-3 text-sm font-medium ${isSelected ? "text-white" : "text-white/90"}`}>
                    {consultation.patientName}
                  </td>
                  <td className={`px-4 py-3 text-sm ${isSelected ? "text-white" : "text-[#c8cce0]"}`}>
                    {consultation.doctorName}
                  </td>
                  <td className={`px-4 py-3 text-sm ${isSelected ? "text-white" : "text-[#c8cce0]"}`}>
                    {consultation.disease}
                  </td>
                  <td className={`px-4 py-3 text-sm ${isSelected ? "text-white" : "text-[#c8cce0]"}`}>
                    {consultation.date}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {consultation.prescriptionId ? (
                      <span
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium cursor-pointer"
                        style={{
                          backgroundColor: "rgba(0, 255, 221, 0.15)",
                          color: "#00ffdd",
                        }}
                      >
                        Prescription #{consultation.prescriptionId}
                      </span>
                    ) : (
                      <span className="text-white/40">None</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              onView(consultation)
                            }}
                            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                          >
                            <Eye className="w-4 h-4 text-[#5ab4ff]" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>View Full Consultation</TooltipContent>
                      </Tooltip>
                      
                      {canEdit && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                onEdit(consultation)
                              }}
                              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                            >
                              <Pencil className="w-4 h-4 text-[#ffab40]" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>Edit Notes</TooltipContent>
                        </Tooltip>
                      )}

                      {canDelete && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                onDelete(consultation)
                              }}
                              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                            >
                              <Trash2 className="w-4 h-4 text-[#ff6b8a]" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>Delete</TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
            
            {visibleConsultations.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#c8cce0] text-sm">
                  No consultations found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ✅ FULLY DYNAMIC PAGINATION CONTROLS */}
      <div className="flex items-center justify-between p-4 border-t border-white/5">
        <p className="text-sm text-[#c8cce0]">
          Showing {paginatedConsultations.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}-{Math.min(currentPage * itemsPerPage, visibleConsultations.length)} of {visibleConsultations.length} consultations
        </p>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1.5 text-sm text-[#c8cce0] hover:text-white transition-colors flex items-center gap-1 disabled:opacity-50"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>
          
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                page === currentPage
                  ? "text-white"
                  : "text-[#c8cce0] hover:text-white hover:bg-white/10"
              }`}
              style={
                page === currentPage
                  ? { background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }
                  : {}
              }
            >
              {page}
            </button>
          ))}

          <button 
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1.5 text-sm text-[#c8cce0] hover:text-white transition-colors flex items-center gap-1 disabled:opacity-50"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}