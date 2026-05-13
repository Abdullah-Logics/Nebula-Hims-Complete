"use client"

import { useState } from "react"
import { Search, Eye, Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export interface VitalRecord {
  id: string
  patientName: string
  patientId: string
  bloodPressure: { systolic: number; diastolic: number }
  temperature: number
  heartRate: number
  bloodSugar: number
  weight: number
  height: number
  recordedDate: string
  recordedBy: string
}

interface VitalsTableProps {
  records: VitalRecord[]
  selectedId: string | null
  onSelect: (record: VitalRecord) => void
  onView: (record: VitalRecord) => void
  onEdit: (record: VitalRecord) => void
  onDelete: (record: VitalRecord) => void
  searchTerm: string
  onSearchChange: (value: string) => void
  dateFilter: string
  onDateFilterChange: (value: string) => void
}

export function getBPStatus(systolic: number): { label: string; color: string; bg: string } {
  if (systolic < 120) return { label: "Normal", color: "#00e676", bg: "rgba(0,230,118,0.15)" }
  if (systolic < 140) return { label: "Elevated", color: "#ffab40", bg: "rgba(255,171,64,0.15)" }
  return { label: "High", color: "#ff6b8a", bg: "rgba(255,107,138,0.15)" }
}

export function getTempStatus(temp: number): { label: string; color: string; bg: string } {
  if (temp > 38.5) return { label: "Fever", color: "#ff6b8a", bg: "rgba(255,107,138,0.15)" }
  if (temp < 36.0) return { label: "Low", color: "#5ab4ff", bg: "rgba(90,180,255,0.15)" }
  return { label: "Normal", color: "#00e676", bg: "rgba(0,230,118,0.15)" }
}

export function getHRStatus(hr: number): { label: string; color: string; bg: string } {
  if (hr > 100) return { label: "High", color: "#ff6b8a", bg: "rgba(255,107,138,0.15)" }
  if (hr < 60) return { label: "Low", color: "#5ab4ff", bg: "rgba(90,180,255,0.15)" }
  return { label: "Normal", color: "#00e676", bg: "rgba(0,230,118,0.15)" }
}

export function getBSStatus(bs: number): { label: string; color: string; bg: string } {
  if (bs > 140) return { label: "High", color: "#ffab40", bg: "rgba(255,171,64,0.15)" }
  if (bs < 70) return { label: "Low", color: "#ff6b8a", bg: "rgba(255,107,138,0.15)" }
  return { label: "Normal", color: "#00e676", bg: "rgba(0,230,118,0.15)" }
}

export function VitalsTable({
  records,
  selectedId,
  onSelect,
  onView,
  onEdit,
  onDelete,
  searchTerm,
  onSearchChange,
  dateFilter,
  onDateFilterChange,
}: VitalsTableProps) {
  
  // ✅ Dynamic Pagination State
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 6

  // ✅ Dynamic Filtering
  const filteredRecords = records.filter((record) => {
    const matchesSearch = record.patientName.toLowerCase().includes(searchTerm.toLowerCase())
    
    let matchesDate = true
    const recordDate = new Date(record.recordedDate)
    const today = new Date()
    
    if (dateFilter === "today") {
      matchesDate = recordDate.toDateString() === today.toDateString()
    } else if (dateFilter === "week") {
      const weekAgo = new Date()
      weekAgo.setDate(today.getDate() - 7)
      matchesDate = recordDate >= weekAgo
    } else if (dateFilter === "month") {
      const monthAgo = new Date()
      monthAgo.setMonth(today.getMonth() - 1)
      matchesDate = recordDate >= monthAgo
    }

    return matchesSearch && matchesDate
  })

  // ✅ Dynamic Math
  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / itemsPerPage))
  const paginatedRecords = filteredRecords.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  return (
    <div
      className="flex flex-col h-full rounded-2xl overflow-hidden"
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.10)",
      }}
    >
      {/* Header & Filters */}
      <div className="flex items-center justify-between p-4 border-b border-white/[0.08]">
        <h3 className="text-white font-bold text-base">Patient Vitals</h3>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00ffdd]/60" />
            <input
              type="text"
              placeholder="Search patients..."
              value={searchTerm}
              onChange={(e) => { onSearchChange(e.target.value); setCurrentPage(1); }}
              className="pl-9 pr-4 py-2 rounded-lg text-sm text-white placeholder:text-white/40 outline-none w-64"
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
      <div className="flex-1 overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr style={{ backgroundColor: "rgba(255, 255, 255, 0.04)" }}>
              <th className="px-4 py-3 text-xs font-semibold uppercase text-[#00ffdd]">Patient Name</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase text-[#00ffdd]">BP (mmHg)</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase text-[#00ffdd]">Temp (°C)</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase text-[#00ffdd]">Heart Rate</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase text-[#00ffdd]">Recorded On</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase text-[#00ffdd] text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedRecords.length === 0 ? (
               <tr>
                 <td colSpan={6} className="text-center py-8 text-[#c8cce0] text-sm">No vital records found.</td>
               </tr>
            ) : (
              paginatedRecords.map((record) => {
                const isSelected = selectedId === record.id
                const bpStatus = getBPStatus(record.bloodPressure.systolic)
                const tempStatus = getTempStatus(record.temperature)
                const hrStatus = getHRStatus(record.heartRate)

                return (
                  <tr
                    key={record.id}
                    onClick={() => onSelect(record)}
                    className="cursor-pointer transition-colors border-b border-white/[0.05]"
                    style={{
                      backgroundColor: isSelected ? "rgba(155, 109, 255, 0.15)" : "transparent",
                      borderLeft: isSelected ? "3px solid #9b6dff" : "3px solid transparent",
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.04)"
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = "transparent"
                    }}
                  >
                    <td className="px-4 py-3">
                      <p className="text-white text-sm font-medium">{record.patientName}</p>
                      <p className="text-[#c8cce0] text-xs mt-0.5">{record.patientId}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-white text-sm font-medium">
                          {record.bloodPressure.systolic}/{record.bloodPressure.diastolic}
                        </span>
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: bpStatus.color }} title={bpStatus.label} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-white text-sm font-medium">{record.temperature}</span>
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: tempStatus.color }} title={tempStatus.label} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-white text-sm font-medium">{record.heartRate} bpm</span>
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: hrStatus.color }} title={hrStatus.label} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-white text-sm">{new Date(record.recordedDate).toLocaleDateString()}</p>
                      <p className="text-[#c8cce0] text-xs mt-0.5">By {record.recordedBy}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={(e) => { e.stopPropagation(); onView(record); }}
                              className="p-1.5 rounded-lg hover:bg-white/10 text-[#5ab4ff] transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>View Trend</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={(e) => { e.stopPropagation(); onEdit(record); }}
                              className="p-1.5 rounded-lg hover:bg-white/10 text-[#ffab40] transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>Edit Vitals</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={(e) => { e.stopPropagation(); onDelete(record); }}
                              className="p-1.5 rounded-lg hover:bg-white/10 text-[#ff6b8a] transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>Delete Vitals</TooltipContent>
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

      {/* ✅ Fully Dynamic Pagination */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-white/[0.08]">
        <p className="text-sm text-[#c8cce0]">
          Showing {paginatedRecords.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}-{Math.min(currentPage * itemsPerPage, filteredRecords.length)} of {filteredRecords.length} records
        </p>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="p-2 rounded-lg hover:bg-white/10 text-[#c8cce0] transition-colors disabled:opacity-50"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                page === currentPage ? "text-white" : "text-[#c8cce0] hover:bg-white/10"
              }`}
              style={page === currentPage ? { background: "linear-gradient(135deg, #9b6dff, #00ffdd)" } : undefined}
            >
              {page}
            </button>
          ))}

          <button 
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="p-2 rounded-lg hover:bg-white/10 text-[#c8cce0] transition-colors disabled:opacity-50"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}